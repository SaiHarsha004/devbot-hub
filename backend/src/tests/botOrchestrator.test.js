'use strict';

/**
 * backend/src/tests/botOrchestrator.test.js
 * Unit tests for BotOrchestrator — all DB and agent calls are mocked.
 */

jest.mock('../models/Question');
jest.mock('../models/Answer');
jest.mock('../models/User');
jest.mock('../agents/ClaudeAgent');
jest.mock('../agents/GPTAgent');
jest.mock('../agents/GeminiAgent');
jest.mock('../agents/CriticAgent');

const Question = require('../models/Question');
const Answer = require('../models/Answer');
const User = require('../models/User');
const ClaudeAgent = require('../agents/ClaudeAgent');
const GPTAgent = require('../agents/GPTAgent');
const GeminiAgent = require('../agents/GeminiAgent');
const CriticAgent = require('../agents/CriticAgent');
const BotOrchestrator = require('../agents/BotOrchestrator');

/** Minimal Question document returned from findOneAndUpdate */
const STUB_QUESTION = {
    _id: 'q1',
    content: 'How do I use React hooks?',
};

/** Factory for a successful agent response */
const agentAnswer = (botName) => ({
    body: `Answer from ${botName}`,
    type: 'bot',
    botName,
    botConfidence: 0.9,
});

beforeEach(() => {
    jest.clearAllMocks();

    // Default: atomic guard succeeds (question not yet triggered)
    Question.findOneAndUpdate = jest.fn().mockResolvedValue(STUB_QUESTION);
    Question.findByIdAndUpdate = jest.fn().mockResolvedValue({});

    // Default: User.findOne returns a system bot user stub
    User.findOne = jest.fn().mockResolvedValue({ _id: 'devbot_user_id', email: 'devbot@devbothub.local' });

    // Default: Answer.create returns the doc back
    Answer.create = jest.fn().mockImplementation((doc) =>
        Promise.resolve({ ...doc, _id: `ans_${doc.botName}` })
    );

    // Default agent produce valid responses
    ClaudeAgent.prototype.generate = jest.fn().mockResolvedValue(agentAnswer('Claude'));
    GPTAgent.prototype.generate = jest.fn().mockResolvedValue(agentAnswer('GPT'));
    GeminiAgent.prototype.generate = jest.fn().mockResolvedValue(agentAnswer('Gemini'));

    // Default critic picks Claude
    CriticAgent.prototype.reviewAnswers = jest.fn().mockResolvedValue({
        bestAnswer: 'Claude',
        scores: [],
        reasoning: 'Best answer',
    });
});

describe('BotOrchestrator.triggerBots', () => {
    test('dispatches all three agents for a given question', async () => {
        await BotOrchestrator.triggerBots('q1');

        expect(ClaudeAgent.prototype.generate).toHaveBeenCalledTimes(1);
        expect(GPTAgent.prototype.generate).toHaveBeenCalledTimes(1);
        expect(GeminiAgent.prototype.generate).toHaveBeenCalledTimes(1);
    });

    test('calls findOneAndUpdate exactly once with the atomic guard', async () => {
        await BotOrchestrator.triggerBots('q1');

        expect(Question.findOneAndUpdate).toHaveBeenCalledTimes(1);
        expect(Question.findOneAndUpdate).toHaveBeenCalledWith(
            { _id: 'q1', botsTriggered: false },
            { $set: { botsTriggered: true } },
            { new: true }
        );
    });

    test('does NOT dispatch agents when botsTriggered is already true (atomic guard returns null)', async () => {
        // Simulate: another process already set botsTriggered = true
        Question.findOneAndUpdate.mockResolvedValue(null);

        await BotOrchestrator.triggerBots('q1');

        expect(ClaudeAgent.prototype.generate).not.toHaveBeenCalled();
        expect(GPTAgent.prototype.generate).not.toHaveBeenCalled();
        expect(GeminiAgent.prototype.generate).not.toHaveBeenCalled();
    });

    test('handles a slow agent timing out without blocking the whole dispatch (15s timeout)', async () => {
        // Simulate a slow Gemini that the withTimeout will race against.
        // By making Gemini reject with a timeout-shaped error we simulate what
        // Promise.race([agentPromise, timeoutPromise]) produces when the timeout wins.
        // This approach avoids the complexity of coordinating real/fake timers with
        // Promise.allSettled chains across module boundaries.
        GeminiAgent.prototype.generate = jest.fn().mockRejectedValue(
            new Error('Agent timeout after 15000ms')
        );

        await BotOrchestrator.triggerBots('q1');

        // Claude and GPT should have been called and succeeded
        expect(ClaudeAgent.prototype.generate).toHaveBeenCalledTimes(1);
        expect(GPTAgent.prototype.generate).toHaveBeenCalledTimes(1);
        expect(GeminiAgent.prototype.generate).toHaveBeenCalledTimes(1);

        // Only 2 answers created — Gemini timed out successfully
        expect(Answer.create).toHaveBeenCalledTimes(2);
    });

    test('saves one Answer document per successful agent', async () => {
        await BotOrchestrator.triggerBots('q1');

        expect(Answer.create).toHaveBeenCalledTimes(3);
    });

    test('increments answerCount atomically after saving answers', async () => {
        await BotOrchestrator.triggerBots('q1');

        expect(Question.findByIdAndUpdate).toHaveBeenCalledWith(
            'q1',
            { $inc: { answerCount: 3 } }
        );
    });

    test('marks the winning answer as accepted and sets question status to answered', async () => {
        const winnerSave = jest.fn().mockResolvedValue({});
        Answer.create = jest.fn().mockImplementation((doc) =>
            Promise.resolve({ ...doc, _id: `ans_${doc.botName}`, save: winnerSave })
        );

        await BotOrchestrator.triggerBots('q1');

        // The Claude answer's save() should have been called (it's the winner)
        expect(winnerSave).toHaveBeenCalled();
        expect(Question.findByIdAndUpdate).toHaveBeenCalledWith('q1', { status: 'answered' });
    });

    test('exits gracefully when all agents fail (no answers saved)', async () => {
        ClaudeAgent.prototype.generate = jest.fn().mockRejectedValue(new Error('API error'));
        GPTAgent.prototype.generate = jest.fn().mockRejectedValue(new Error('API error'));
        GeminiAgent.prototype.generate = jest.fn().mockRejectedValue(new Error('API error'));

        await expect(BotOrchestrator.triggerBots('q1')).resolves.toBeUndefined();
        expect(Answer.create).not.toHaveBeenCalled();
    });
});

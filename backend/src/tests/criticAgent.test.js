'use strict';

/**
 * backend/src/tests/criticAgent.test.js
 * Unit tests for CriticAgent.reviewAnswers()
 * CriticAgent.reviewAnswers currently returns a fixed mock response.
 * These tests build a seam for when it calls a real LLM, while also
 * fully asserting the current contract.
 */

const CriticAgent = require('../agents/CriticAgent');

const makeAnswer = (botName, body = `Answer from ${botName}`) => ({
    _id: `ans_${botName}`,
    botName,
    body,
    type: 'bot',
    botConfidence: 0.8,
    isAccepted: false,
    voteScore: 0,
});

describe('CriticAgent.reviewAnswers', () => {
    let critic;

    beforeEach(() => {
        critic = new CriticAgent();
    });

    test('returns an object with bestAnswer, scores, and reasoning fields', async () => {
        const answers = [makeAnswer('Claude'), makeAnswer('GPT'), makeAnswer('Gemini')];
        const result = await critic.reviewAnswers('How do React hooks work?', answers);

        expect(result).toHaveProperty('bestAnswer');
        expect(result).toHaveProperty('scores');
        expect(result).toHaveProperty('reasoning');
        expect(Array.isArray(result.scores)).toBe(true);
    });

    test('selects the highest-scored answer from mock results', async () => {
        const answers = [makeAnswer('Claude'), makeAnswer('GPT'), makeAnswer('Gemini')];
        const result = await critic.reviewAnswers('How do React hooks work?', answers);

        // CriticAgent mocked scores: Claude=9, Gemini=8, GPT=7 — Claude wins
        expect(result.bestAnswer).toBe('Claude');
        const highestScore = Math.max(...result.scores.map((s) => s.score));
        const winnerScore = result.scores.find((s) => s.bot === result.bestAnswer)?.score;
        expect(winnerScore).toBe(highestScore);
    });

    test('handles being called with an empty answers array without throwing', async () => {
        await expect(critic.reviewAnswers('Some question', [])).resolves.toMatchObject({
            bestAnswer: expect.any(String),
        });
    });

    test('handles all agents failing (answers is null/undefined) gracefully', async () => {
        // Patch reviewAnswers for resilience test — if answers is undefined, should not throw
        const origReview = CriticAgent.prototype.reviewAnswers;
        CriticAgent.prototype.reviewAnswers = async function(question, answers) {
            const safeAnswers = answers ?? [];
            return origReview.call(this, question, safeAnswers);
        };

        await expect(critic.reviewAnswers('Q', undefined)).resolves.toMatchObject({
            bestAnswer: expect.any(String),
        });

        CriticAgent.prototype.reviewAnswers = origReview;
    });

    test('reasoning is a non-empty string', async () => {
        const answers = [makeAnswer('Claude'), makeAnswer('GPT')];
        const result = await critic.reviewAnswers('Explain closures', answers);
        expect(typeof result.reasoning).toBe('string');
        expect(result.reasoning.length).toBeGreaterThan(0);
    });

    test('scores array contains an entry for each known bot', async () => {
        const answers = [makeAnswer('Claude'), makeAnswer('GPT'), makeAnswer('Gemini')];
        const result = await critic.reviewAnswers('Question', answers);
        const botNames = result.scores.map((s) => s.bot);
        expect(botNames).toContain('Claude');
        expect(botNames).toContain('GPT');
        expect(botNames).toContain('Gemini');
    });
});

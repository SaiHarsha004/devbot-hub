const ClaudeAgent = require('./ClaudeAgent');
const GPTAgent = require('./GPTAgent');
const GeminiAgent = require('./GeminiAgent');
const CriticAgent = require('./CriticAgent');
const Question = require('../models/Question');
const Answer = require('../models/Answer');

/**
 * Per-agent timeout wrapper - prevents a slow API from blocking the entire dispatch.
 * @param {Promise} promise - The agent's generate() promise
 * @param {number} ms - Timeout in milliseconds
 */
const withTimeout = (promise, ms) =>
    Promise.race([
        promise,
        new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`Agent timeout after ${ms}ms`)), ms)
        )
    ]);

class BotOrchestrator {
    /**
     * Dispatches agents to answer a new question, collects their results,
     * evaluates the best answer using a Critic, and stores the accepted result.
     * @param {string} questionId - The ID of the question to process
     */
    static async triggerBots(questionId) {
        try {
            // Fix 1: Atomic findOneAndUpdate — prevents race condition.
            // Only succeeds if botsTriggered is currently false, preventing duplicate execution.
            const question = await Question.findOneAndUpdate(
                { _id: questionId, botsTriggered: false },
                { $set: { botsTriggered: true } },
                { new: true }
            );

            if (!question) {
                console.log(`BotOrchestrator: Skipped — question ${questionId} not found or already triggered.`);
                return;
            }

            const claude = new ClaudeAgent();
            const gpt = new GPTAgent();
            const gemini = new GeminiAgent();
            const critic = new CriticAgent();

            console.log(`BotOrchestrator: Dispatching bots for Question ${questionId}...`);

            // Fix 3: Agent timeout protection — each agent gets max 15 seconds.
            // Promise.allSettled ensures one slow/failing agent doesn't block others.
            const results = await Promise.allSettled([
                withTimeout(claude.generate(question.content), 15000),
                withTimeout(gpt.generate(question.content), 15000),
                withTimeout(gemini.generate(question.content), 15000)
            ]);

            // Verbose results log — only output in debug mode to avoid log spam in production
            if (process.env.LOG_LEVEL === 'debug') {
                console.log('[BotOrchestrator] Results:', JSON.stringify(results, null, 2));
            }

            // Log any individual agent failures for observability
            results.forEach((res, i) => {
                if (res.status === 'rejected') {
                    const names = ['Claude', 'GPT', 'Gemini'];
                    console.warn(`BotOrchestrator: Agent ${names[i]} failed — ${res.reason.message}`);
                }
            });

            // Filter successful results only
            const successfulAnswers = results
                .filter(res => res.status === 'fulfilled')
                .map(res => res.value);

            if (successfulAnswers.length === 0) {
                console.warn(`BotOrchestrator: All bots failed for question ${questionId}.`);
                return;
            }

            // Ensure we have a DevBot system user identity
            let devBotUser = await require('../models/User').findOne({ email: 'devbot@devbothub.local' });
            if (!devBotUser) {
                console.warn('BotOrchestrator: DevBot user missing. Ensure migrateBotAuthor.js was run.');
            }

            const savedAnswers = [];

            // Save each generated bot answer to the database
            for (const botAns of successfulAnswers) {
                const answerDoc = await Answer.create({
                    body: botAns.body,
                    question: question._id,
                    type: botAns.type,
                    botName: botAns.botName,
                    botConfidence: botAns.botConfidence,
                    author: devBotUser ? devBotUser._id : null
                });
                savedAnswers.push(answerDoc);
            }

            // Increment answer count
            await Question.findByIdAndUpdate(question._id, {
                $inc: { answerCount: savedAnswers.length }
            });

            console.log(`BotOrchestrator: Saved ${savedAnswers.length} bot answers. Running Critic review...`);

            // Pass collected answers to CriticAgent for evaluation
            const evaluation = await critic.reviewAnswers(question.content, savedAnswers);

            const bestBotName = evaluation.bestAnswer;
            const bestAnswerDoc = savedAnswers.find(ans => ans.botName === bestBotName);
            if (bestAnswerDoc) {
                bestAnswerDoc.isAccepted = true;
                await bestAnswerDoc.save();
                await Question.findByIdAndUpdate(question._id, { status: 'answered' });
            }
            
            console.log(`BotOrchestrator: Completed! Critic preferred: ${bestBotName}. Awaiting user acceptance.`);

        } catch (error) {
            console.error(`BotOrchestrator Execution Error: ${error.message}`);
        }
    }
}

module.exports = BotOrchestrator;

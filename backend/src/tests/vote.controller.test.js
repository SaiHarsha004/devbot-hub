'use strict';

/**
 * backend/src/tests/vote.controller.test.js
 * Integration tests using Supertest + mongodb-memory-server.
 */

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

jest.mock('../agents/BotOrchestrator', () => ({
    triggerBots: jest.fn().mockResolvedValue(undefined),
}));

let app;
let mongoServer;

let authorToken;
let otherToken;
let questionId;
let answerId;

async function registerAndLogin(agent, username, email) {
    await agent.post('/api/auth/register').send({ username, email, password: 'password123' });
    const res = await agent.post('/api/auth/login').send({ email, password: 'password123' });
    return res.body.token;
}

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongoServer.getUri();
    process.env.JWT_SECRET = 'test-secret';
    process.env.JWT_EXPIRES_IN = '1d';
    app = require('../../server');
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

beforeEach(async () => {
    // Clean between tests
    const collections = mongoose.connection.collections;
    for (const key in collections) {
        await collections[key].deleteMany({});
    }

    const agent = request(app);
    authorToken = await registerAndLogin(agent, 'author', 'author@test.com');
    otherToken = await registerAndLogin(agent, 'voter', 'voter@test.com');

    // Create a question and an answer for voting targets
    const qRes = await agent
        .post('/api/questions')
        .set('Authorization', `Bearer ${authorToken}`)
        .send({ title: 'Voting test question', content: 'Content long enough for votes test.', tags: ['test'] });
    questionId = qRes.body.data._id;

    const aRes = await agent
        .post('/api/answers')
        .set('Authorization', `Bearer ${authorToken}`)
        .send({ body: 'An answer good enough to vote on here.', question: questionId });
    answerId = aRes.body.data._id;
});

describe('POST /api/votes — upvote then upvote again (toggle off)', () => {
    test('upvoting twice removes the vote (toggle)', async () => {
        const agent = request(app);

        const firstVote = await agent
            .post('/api/votes')
            .set('Authorization', `Bearer ${otherToken}`)
            .send({ targetType: 'answer', targetId: answerId, value: 1 });
        expect(firstVote.body.data.voteScore).toBe(1);

        const secondVote = await agent
            .post('/api/votes')
            .set('Authorization', `Bearer ${otherToken}`)
            .send({ targetType: 'answer', targetId: answerId, value: 1 });
        expect(secondVote.body.data.voteScore).toBe(0);
    });
});

describe('POST /api/votes — upvote then downvote (polarity switch)', () => {
    test('switching from upvote to downvote results in voteScore = -1', async () => {
        const agent = request(app);

        await agent
            .post('/api/votes')
            .set('Authorization', `Bearer ${otherToken}`)
            .send({ targetType: 'answer', targetId: answerId, value: 1 });

        const switchRes = await agent
            .post('/api/votes')
            .set('Authorization', `Bearer ${otherToken}`)
            .send({ targetType: 'answer', targetId: answerId, value: -1 });
        // Started at 0, +1 upvote = 1, then switch to -1: delta = -2, total = -1
        expect(switchRes.body.data.voteScore).toBe(-1);
    });
});

describe('POST /api/votes — invalid inputs', () => {
    test('invalid targetType returns 400', async () => {
        const res = await request(app)
            .post('/api/votes')
            .set('Authorization', `Bearer ${otherToken}`)
            .send({ targetType: 'comment', targetId: answerId, value: 1 });
        expect(res.status).toBe(400);
    });

    test('invalid vote value returns 400', async () => {
        const res = await request(app)
            .post('/api/votes')
            .set('Authorization', `Bearer ${otherToken}`)
            .send({ targetType: 'answer', targetId: answerId, value: 5 });
        expect(res.status).toBe(400);
    });

    test('unauthenticated request returns 401', async () => {
        const res = await request(app)
            .post('/api/votes')
            .send({ targetType: 'answer', targetId: answerId, value: 1 });
        expect(res.status).toBe(401);
    });
});

describe('POST /api/votes — question voting', () => {
    test('user can upvote a question', async () => {
        const res = await request(app)
            .post('/api/votes')
            .set('Authorization', `Bearer ${otherToken}`)
            .send({ targetType: 'question', targetId: questionId, value: 1 });

        expect(res.status).toBe(200);
        expect(res.body.data.voteScore).toBe(1);
    });
});

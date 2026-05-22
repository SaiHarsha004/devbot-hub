'use strict';

/**
 * backend/src/tests/answer.controller.test.js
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

async function loginUser(agent, { username, email, password } = {}) {
    username = username || `user_${Date.now()}`;
    email = email || `${username}@test.com`;
    password = password || 'password123';
    await agent.post('/api/auth/register').send({ username, email, password });
    const res = await agent.post('/api/auth/login').send({ email, password });
    return res.body.token;
}

async function createQuestion(agent, token, overrides = {}) {
    const res = await agent
        .post('/api/questions')
        .set('Authorization', `Bearer ${token}`)
        .send({
            title: 'Test question title here',
            content: 'Content is long enough to pass validation.',
            tags: ['test'],
            ...overrides,
        });
    return res.body.data;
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

afterEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
        await collections[key].deleteMany({});
    }
});

describe('POST /api/answers', () => {
    test('creates an answer and atomically increments parent question answerCount', async () => {
        const agent = request(app);
        const token = await loginUser(agent);
        const question = await createQuestion(agent, token);

        const res = await agent
            .post('/api/answers')
            .set('Authorization', `Bearer ${token}`)
            .send({
                body: 'This is a detailed answer covering all the points.',
                question: question._id,
            });

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.question).toBe(question._id);

        // Verify answerCount was incremented in the DB
        const qRes = await agent.get(`/api/questions/${question._id}`);
        expect(qRes.body.data.answerCount).toBe(1);
    });

    test('returns 400 when body is too short (< 10 chars)', async () => {
        const agent = request(app);
        const token = await loginUser(agent);
        const question = await createQuestion(agent, token);

        const res = await agent
            .post('/api/answers')
            .set('Authorization', `Bearer ${token}`)
            .send({ body: 'Short', question: question._id });

        expect(res.status).toBe(400);
        const fields = res.body.errors.map((e) => e.field);
        expect(fields).toContain('body');
    });

    test('returns 400 for an invalid MongoDB ObjectId as questionId', async () => {
        const agent = request(app);
        const token = await loginUser(agent);

        const res = await agent
            .post('/api/answers')
            .set('Authorization', `Bearer ${token}`)
            .send({ body: 'This is a valid answer body text.', question: 'not-an-objectid' });

        expect(res.status).toBe(400);
    });

    test('returns 401 when unauthenticated', async () => {
        const fakeId = new mongoose.Types.ObjectId();
        const res = await request(app)
            .post('/api/answers')
            .send({ body: 'Some answer text here.', question: fakeId });

        expect(res.status).toBe(401);
    });
});

describe('PATCH /api/answers/:id/accept', () => {
    test('question author can accept an answer', async () => {
        const agent = request(app);
        const token = await loginUser(agent);
        const question = await createQuestion(agent, token);

        const ansRes = await agent
            .post('/api/answers')
            .set('Authorization', `Bearer ${token}`)
            .send({
                body: 'Detailed answer that is worth accepting here.',
                question: question._id,
            });
        const answerId = ansRes.body.data._id;

        const res = await agent
            .patch(`/api/answers/${answerId}/accept`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.data.isAccepted).toBe(true);
    });

    test('rejects non-author with 401', async () => {
        const agent = request(app);
        const authorToken = await loginUser(agent, {
            username: 'author', email: 'author@test.com', password: 'pass123'
        });
        const otherToken = await loginUser(agent, {
            username: 'other', email: 'other@test.com', password: 'pass123'
        });

        const question = await createQuestion(agent, authorToken);
        const ansRes = await agent
            .post('/api/answers')
            .set('Authorization', `Bearer ${authorToken}`)
            .send({ body: 'A valid and detailed answer body here.', question: question._id });

        const res = await agent
            .patch(`/api/answers/${ansRes.body.data._id}/accept`)
            .set('Authorization', `Bearer ${otherToken}`);

        expect(res.status).toBe(401);
    });
});

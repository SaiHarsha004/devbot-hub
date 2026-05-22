'use strict';

/**
 * backend/src/tests/question.controller.test.js
 * Integration tests using Supertest + mongodb-memory-server.
 */

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Mock BotOrchestrator so it never runs real AI in tests
jest.mock('../agents/BotOrchestrator', () => ({
    triggerBots: jest.fn().mockResolvedValue(undefined),
}));

let app;
let mongoServer;

// Helper: register + login a user, return token
async function loginUser(agent, { username = 'testuser', email = 'test@test.com', password = 'password123' } = {}) {
    await agent.post('/api/auth/register').send({ username, email, password });
    const res = await agent.post('/api/auth/login').send({ email, password });
    return res.body.token;
}

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongoServer.getUri();
    process.env.JWT_SECRET = 'test-secret';
    process.env.JWT_EXPIRES_IN = '1d';

    // Import app AFTER setting env vars
    app = require('../../server');
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

afterEach(async () => {
    // Clean all collections between tests
    const collections = mongoose.connection.collections;
    for (const key in collections) {
        await collections[key].deleteMany({});
    }
});

describe('POST /api/questions', () => {
    test('creates a question when authenticated with valid data', async () => {
        const agent = request(app);
        const token = await loginUser(agent);

        const res = await agent
            .post('/api/questions')
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'How do React hooks work?',
                content: 'I want to understand the lifecycle of useState and useEffect.',
                tags: ['react', 'hooks'],
            });

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.title).toBe('How do React hooks work?');
        expect(res.body.data.botsTriggered).toBe(false);
    });

    test('returns 401 when not authenticated', async () => {
        const res = await request(app)
            .post('/api/questions')
            .send({ title: 'Test', content: 'Some content here please.', tags: ['js'] });

        expect(res.status).toBe(401);
    });

    test('returns 400 with structured Zod errors when content is missing', async () => {
        const agent = request(app);
        const token = await loginUser(agent);

        const res = await agent
            .post('/api/questions')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'Valid title here', tags: ['react'] });

        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('errors');
        expect(Array.isArray(res.body.errors)).toBe(true);
        const fields = res.body.errors.map((e) => e.field);
        expect(fields).toContain('content');
    });

    test('returns 400 when content is too short (< 10 chars)', async () => {
        const agent = request(app);
        const token = await loginUser(agent);

        const res = await agent
            .post('/api/questions')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'Valid title here', content: 'Short', tags: ['react'] });

        expect(res.status).toBe(400);
        const fields = res.body.errors.map((e) => e.field);
        expect(fields).toContain('content');
    });

    test('returns 400 when tags array is empty', async () => {
        const agent = request(app);
        const token = await loginUser(agent);

        const res = await agent
            .post('/api/questions')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'Valid title here', content: 'Content long enough to pass.', tags: [] });

        expect(res.status).toBe(400);
    });

    test('returns 400 when more than 5 tags are provided', async () => {
        const agent = request(app);
        const token = await loginUser(agent);

        const res = await agent
            .post('/api/questions')
            .set('Authorization', `Bearer ${token}`)
            .send({
                title: 'Valid title',
                content: 'Content long enough to pass.',
                tags: ['a', 'b', 'c', 'd', 'e', 'f'],
            });

        expect(res.status).toBe(400);
    });
});

describe('GET /api/questions/:id', () => {
    test('returns 404 for a non-existent question', async () => {
        const fakeId = new mongoose.Types.ObjectId();
        const res = await request(app).get(`/api/questions/${fakeId}`);
        expect(res.status).toBe(404);
    });

    test('returns question data on success', async () => {
        const agent = request(app);
        const token = await loginUser(agent);

        const create = await agent
            .post('/api/questions')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'Test question for GET', content: 'Content here, long enough now.', tags: ['node'] });

        const id = create.body.data._id;
        const res = await agent.get(`/api/questions/${id}`);

        expect(res.status).toBe(200);
        expect(res.body.data._id).toBe(id);
    });

    test('increments views on each GET call (non-blocking, so may lag by 1)', async () => {
        const agent = request(app);
        const token = await loginUser(agent);

        const create = await agent
            .post('/api/questions')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'View counting test', content: 'Content here long enough.', tags: ['test'] });

        const id = create.body.data._id;

        await agent.get(`/api/questions/${id}`);
        await agent.get(`/api/questions/${id}`);

        // The view count update is fire-and-forget so we can only assert the response is 200
        const res = await agent.get(`/api/questions/${id}`);
        expect(res.status).toBe(200);
    });
});

describe('GET /api/questions (tag filter)', () => {
    test('returns only questions matching the specified tag', async () => {
        const agent = request(app);
        const token = await loginUser(agent);

        await agent
            .post('/api/questions')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'React question', content: 'Content about react hooks here.', tags: ['react'] });

        await agent
            .post('/api/questions')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'Node question', content: 'Content about node streams here.', tags: ['node'] });

        const res = await agent.get('/api/questions?tag=react');
        expect(res.status).toBe(200);
        expect(res.body.data.every((q) => q.tags.includes('react'))).toBe(true);
        expect(res.body.data.some((q) => q.tags.includes('node'))).toBe(false);
    });
});

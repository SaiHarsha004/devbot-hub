const { z } = require('zod');
const { validate } = require('./question.validator');

const MONGO_ID_REGEX = /^[a-f\d]{24}$/i;

const answerSchema = z.object({
    body: z
        .string({ required_error: 'Body is required' })
        .min(10, 'Answer body must be at least 10 characters')
        .max(20000, 'Answer body must be at most 20,000 characters'),
    question: z
        .string({ required_error: 'Question ID is required' })
        .regex(MONGO_ID_REGEX, 'Question ID must be a valid 24-character MongoDB ObjectId'),
});

module.exports = { validate, answerSchema };

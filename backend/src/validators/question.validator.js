const { z } = require('zod');

/**
 * Reusable middleware factory that validates req.body against a Zod schema.
 * Returns structured 400 errors: { errors: [{ field, message }] }
 */
const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
            field: issue.path.join('.') || 'unknown',
            message: issue.message,
        }));
        return res.status(400).json({ success: false, errors });
    }
    // Attach parsed (safe) data back to body
    req.body = result.data;
    next();
};

const questionSchema = z.object({
    title: z
        .string({ required_error: 'Title is required' })
        .min(5, 'Title must be at least 5 characters')
        .max(300, 'Title must be at most 300 characters')
        .trim(),
    content: z
        .string({ required_error: 'Content is required' })
        .min(10, 'Content must be at least 10 characters')
        .max(10000, 'Content must be at most 10,000 characters'),
    tags: z
        .array(z.string().trim().min(1))
        .min(1, 'At least one tag is required')
        .max(5, 'At most 5 tags are allowed'),
});

module.exports = { validate, questionSchema };

const Question = require('../models/Question');
const BotOrchestrator = require('../agents/BotOrchestrator');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all questions
// @route   GET /api/questions
// @access  Public
exports.getQuestions = asyncHandler(async (req, res, next) => {
    const { page = 1, limit = 10, q, tag, sort } = req.query;

    let query = {};
    let conditions = [];

    // Text search via regex
    if (q) {
        conditions.push({ title: { $regex: q, $options: 'i' } });
    }

    // Tag filtering
    if (tag) {
        conditions.push({ tags: tag });
    }

    if (conditions.length > 0) {
        query = { $and: conditions };
    }

    let mongooseQuery = Question.find(query).populate('author', 'username avatar');

    // Sorting
    if (sort === 'trending') {
        mongooseQuery = mongooseQuery.sort({ views: -1, createdAt: -1 });
    } else if (sort === 'unanswered') {
        mongooseQuery = mongooseQuery.sort({ createdAt: 1 });
    } else {
        // Default to newest
        mongooseQuery = mongooseQuery.sort({ createdAt: -1 });
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const total = await Question.countDocuments(query);
    mongooseQuery = mongooseQuery.skip(startIndex).limit(parseInt(limit, 10));

    const questions = await mongooseQuery;

    res.status(200).json({
        success: true,
        count: questions.length,
        total,
        page: parseInt(page, 10),
        pages: Math.ceil(total / limit),
        data: questions
    });
});

// @desc    Create question
// @route   POST /api/questions
// @access  Private
exports.createQuestion = asyncHandler(async (req, res, next) => {
    req.body.author = req.user.id;

    const question = await Question.create(req.body);

    // Fire-and-forget background job to orchestrate AI Agents
    BotOrchestrator.triggerBots(question._id)
        .catch(err => console.error('Bot orchestration failed:', err));

    res.status(201).json({
        success: true,
        data: question
    });
});

// @desc    Get single question
// @route   GET /api/questions/:id
// @access  Public (Optional Auth)
exports.getQuestion = asyncHandler(async (req, res, next) => {
    const question = await Question.findById(req.params.id).populate('author', 'username avatar');

    if (!question) {
        return res.status(404).json({ success: false, message: 'Question not found' });
    }

    // Fire-and-forget atomic view increment — does NOT block the response
    // and does NOT risk a race condition from read-then-write.
    Question.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }).exec();

    res.status(200).json({
        success: true,
        data: question
    });
});

// @desc    Delete question
// @route   DELETE /api/questions/:id
// @access  Private
exports.deleteQuestion = asyncHandler(async (req, res, next) => {
    const question = await Question.findById(req.params.id);

    if (!question) {
        return res.status(404).json({ success: false, message: 'Question not found' });
    }

    // Validate author
    if (question.author.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(401).json({ success: false, message: 'Not authorized to delete this question' });
    }

    await question.deleteOne();

    res.status(200).json({
        success: true,
        data: {}
    });
});

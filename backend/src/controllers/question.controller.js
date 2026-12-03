const Question = require('../models/Question');
const Answer = require('../models/Answer');
const Vote = require('../models/Vote');
const BotOrchestrator = require('../agents/BotOrchestrator');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get all questions
// @route   GET /api/questions
// @access  Public (Optional Auth)
exports.getQuestions = asyncHandler(async (req, res, next) => {
    const { page = 1, limit = 10, q, tag, sort, status, author } = req.query;

    let query = {};
    const conditions = [];

    // Safe text search across title, content, and tags
    if (q && q.trim()) {
        const safeRegex = { $regex: escapeRegex(q.trim()), $options: 'i' };
        conditions.push({
            $or: [
                { title: safeRegex },
                { content: safeRegex },
                { tags: safeRegex }
            ]
        });
    }

    // Tag filtering (case-insensitive exact match)
    if (tag && tag.trim()) {
        conditions.push({ tags: tag.trim().toLowerCase() });
    }

    // Status filtering
    if (status === 'open' || status === 'answered') {
        conditions.push({ status });
    } else if (status === 'unanswered') {
        conditions.push({ answerCount: 0 });
    }

    // Author filtering
    if (author && /^[a-f\d]{24}$/i.test(author)) {
        conditions.push({ author });
    }

    if (conditions.length > 0) {
        query = { $and: conditions };
    }

    let mongooseQuery = Question.find(query).populate('author', 'username avatar reputation');

    // Sorting
    if (sort === 'trending') {
        mongooseQuery = mongooseQuery.sort({ views: -1, voteScore: -1, createdAt: -1 });
    } else if (sort === 'votes') {
        mongooseQuery = mongooseQuery.sort({ voteScore: -1, createdAt: -1 });
    } else if (sort === 'unanswered') {
        mongooseQuery = mongooseQuery.sort({ answerCount: 1, createdAt: 1 });
    } else {
        // Default to newest / recent
        mongooseQuery = mongooseQuery.sort({ createdAt: -1 });
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

    // Pagination
    const startIndex = (pageNum - 1) * limitNum;
    const total = await Question.countDocuments(query);
    mongooseQuery = mongooseQuery.skip(startIndex).limit(limitNum);

    const questions = await mongooseQuery;

    // Attach current user's vote for each question when authenticated
    let voteMap = new Map();
    if (req.user && questions.length > 0) {
        const questionIds = questions.map((item) => item._id);
        const userVotes = await Vote.find({
            user: req.user._id,
            targetType: 'question',
            targetId: { $in: questionIds }
        }).lean();
        voteMap = new Map(userVotes.map((v) => [v.targetId.toString(), v.value]));
    }

    const data = questions.map((item) => {
        const obj = item.toObject();
        obj.userVote = voteMap.get(item._id.toString()) || 0;
        return obj;
    });

    res.status(200).json({
        success: true,
        count: data.length,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        data
    });
});

// @desc    Get aggregated tags with question counts
// @route   GET /api/questions/tags
// @access  Public
exports.getTags = asyncHandler(async (req, res, next) => {
    const tags = await Question.aggregate([
        { $unwind: '$tags' },
        {
            $group: {
                _id: { $toLower: '$tags' },
                count: { $sum: 1 },
                answeredCount: {
                    $sum: { $cond: [{ $eq: ['$status', 'answered'] }, 1, 0] }
                }
            }
        },
        { $sort: { count: -1, _id: 1 } },
        { $project: { _id: 0, name: '$_id', count: 1, answeredCount: 1 } }
    ]);

    res.status(200).json({
        success: true,
        count: tags.length,
        data: tags
    });
});

// @desc    Create question
// @route   POST /api/questions
// @access  Private
exports.createQuestion = asyncHandler(async (req, res, next) => {
    req.body.author = req.user.id;
    req.body.tags = req.body.tags.map((t) => t.trim().toLowerCase());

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
    const question = await Question.findById(req.params.id).populate('author', 'username avatar reputation');

    if (!question) {
        return res.status(404).json({ success: false, message: 'Question not found' });
    }

    // Fire-and-forget atomic view increment — does NOT block the response
    // and does NOT risk a race condition from read-then-write.
    Question.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }).exec();

    const obj = question.toObject();
    if (req.user) {
        const existingVote = await Vote.findOne({
            user: req.user._id,
            targetType: 'question',
            targetId: question._id
        }).lean();
        obj.userVote = existingVote ? existingVote.value : 0;
    } else {
        obj.userVote = 0;
    }

    res.status(200).json({
        success: true,
        data: obj
    });
});

// @desc    Update question
// @route   PATCH /api/questions/:id
// @access  Private
exports.updateQuestion = asyncHandler(async (req, res, next) => {
    const question = await Question.findById(req.params.id);

    if (!question) {
        return res.status(404).json({ success: false, message: 'Question not found' });
    }

    if (question.author.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(401).json({ success: false, message: 'Not authorized to update this question' });
    }

    question.title = req.body.title;
    question.content = req.body.content;
    question.tags = req.body.tags.map((t) => t.trim().toLowerCase());
    await question.save();

    const populated = await Question.findById(question._id).populate('author', 'username avatar reputation');

    res.status(200).json({
        success: true,
        data: populated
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

    const answerIds = await Answer.find({ question: question._id }).distinct('_id');
    await Promise.all([
        Answer.deleteMany({ question: question._id }),
        Vote.deleteMany({
            $or: [
                { targetType: 'question', targetId: question._id },
                { targetType: 'answer', targetId: { $in: answerIds } }
            ]
        }),
        question.deleteOne()
    ]);

    res.status(200).json({
        success: true,
        data: {}
    });
});

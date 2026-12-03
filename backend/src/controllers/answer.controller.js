const Answer = require('../models/Answer');
const Question = require('../models/Question');
const Vote = require('../models/Vote');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create answer
// @route   POST /api/answers
// @access  Private
exports.createAnswer = asyncHandler(async (req, res, next) => {
    req.body.author = req.user.id;
    req.body.type = 'human';

    const question = await Question.findById(req.body.question);
    if (!question) {
        return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const answer = await Answer.create(req.body);

    // Atomic increment — prevents race conditions from concurrent answer submissions
    await Question.findByIdAndUpdate(req.body.question, { $inc: { answerCount: 1 } });

    const populatedAnswer = await Answer.findById(answer._id).populate('author', 'username avatar reputation');

    res.status(201).json({
        success: true,
        data: populatedAnswer
    });
});

// @desc    Get answers by question
// @route   GET /api/answers/question/:id
// @access  Public (Optional Auth)
exports.getAnswersByQuestion = asyncHandler(async (req, res, next) => {
    const answers = await Answer.find({ question: req.params.id })
        .sort({ isAccepted: -1, voteScore: -1, createdAt: 1 })
        .populate('author', 'username avatar reputation');

    let voteMap = new Map();
    if (req.user && answers.length > 0) {
        const answerIds = answers.map((a) => a._id);
        const userVotes = await Vote.find({
            user: req.user._id,
            targetType: 'answer',
            targetId: { $in: answerIds }
        }).lean();
        voteMap = new Map(userVotes.map((v) => [v.targetId.toString(), v.value]));
    }

    const data = answers.map((ans) => {
        const obj = ans.toObject();
        obj.userVote = voteMap.get(ans._id.toString()) || 0;
        return obj;
    });

    res.status(200).json({
        success: true,
        count: data.length,
        data
    });
});

// @desc    Update answer
// @route   PATCH /api/answers/:id
// @access  Private
exports.updateAnswer = asyncHandler(async (req, res, next) => {
    const answer = await Answer.findById(req.params.id);

    if (!answer) {
        return res.status(404).json({ success: false, message: 'Answer not found' });
    }

    if ((!answer.author || answer.author.toString() !== req.user.id) && req.user.role !== 'admin') {
        return res.status(401).json({ success: false, message: 'Not authorized to update this answer' });
    }

    const body = typeof req.body.body === 'string' ? req.body.body.trim() : '';
    if (body.length < 10 || body.length > 20000) {
        return res.status(400).json({ success: false, message: 'Answer body must be between 10 and 20,000 characters' });
    }

    answer.body = body;
    await answer.save();

    const populated = await Answer.findById(answer._id).populate('author', 'username avatar reputation');

    res.status(200).json({
        success: true,
        data: populated
    });
});

// @desc    Accept or unaccept answer
// @route   PATCH /api/answers/:id/accept
// @access  Private
exports.acceptAnswer = asyncHandler(async (req, res, next) => {
    const answer = await Answer.findById(req.params.id);

    if (!answer) {
        return res.status(404).json({ success: false, message: 'Answer not found' });
    }

    const question = await Question.findById(answer.question);

    if (!question) {
        return res.status(404).json({ success: false, message: 'Question not found' });
    }

    if (question.author.toString() !== req.user.id) {
        return res.status(401).json({ success: false, message: 'Not authorized to accept an answer for this question' });
    }

    if (answer.isAccepted) {
        answer.isAccepted = false;
        await answer.save();
        const remainingAccepted = await Answer.exists({ question: question._id, isAccepted: true });
        question.status = remainingAccepted ? 'answered' : 'open';
        await question.save();
    } else {
        // Remove previous accepted answer
        await Answer.updateMany(
            { question: question._id, isAccepted: true },
            { isAccepted: false }
        );

        answer.isAccepted = true;
        await answer.save();

        question.status = 'answered';
        await question.save();
    }

    res.status(200).json({
        success: true,
        data: answer
    });
});

// @desc    Delete answer
// @route   DELETE /api/answers/:id
// @access  Private
exports.deleteAnswer = asyncHandler(async (req, res, next) => {
    const answer = await Answer.findById(req.params.id);

    if (!answer) {
        return res.status(404).json({ success: false, message: 'Answer not found' });
    }

    if ((!answer.author || answer.author.toString() !== req.user.id) && req.user.role !== 'admin') {
        return res.status(401).json({ success: false, message: 'Not authorized to delete this answer' });
    }

    const questionId = answer.question;
    const wasAccepted = answer.isAccepted;
    await Promise.all([
        answer.deleteOne(),
        Vote.deleteMany({ targetType: 'answer', targetId: answer._id })
    ]);

    const questionUpdate = { $inc: { answerCount: -1 } };
    if (wasAccepted) {
        const anotherAccepted = await Answer.exists({ question: questionId, isAccepted: true });
        if (!anotherAccepted) {
            questionUpdate.$set = { status: 'open' };
        }
    }

    await Question.findByIdAndUpdate(questionId, questionUpdate);

    res.status(200).json({
        success: true,
        data: {}
    });
});

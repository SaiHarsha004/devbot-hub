const Answer = require('../models/Answer');
const Question = require('../models/Question');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create answer
// @route   POST /api/answers
// @access  Private
exports.createAnswer = asyncHandler(async (req, res, next) => {
    req.body.author = req.user.id;

    const question = await Question.findById(req.body.question);
    if (!question) {
        return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const answer = await Answer.create(req.body);

    // Atomic increment — prevents race conditions from concurrent answer submissions
    await Question.findByIdAndUpdate(req.body.question, { $inc: { answerCount: 1 } });

    res.status(201).json({
        success: true,
        data: answer
    });
});

// @desc    Get answers by question
// @route   GET /api/answers/question/:id
// @access  Public
exports.getAnswersByQuestion = asyncHandler(async (req, res, next) => {
    const answers = await Answer.find({ question: req.params.id })
        .sort({ voteScore: -1 })
        .populate('author', 'username avatar reputation');

    res.status(200).json({
        success: true,
        count: answers.length,
        data: answers
    });
});

// @desc    Accept answer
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

    // Remove previous accepted answer
    await Answer.updateMany(
        { question: question._id, isAccepted: true },
        { isAccepted: false }
    );

    answer.isAccepted = true;
    await answer.save();

    question.status = 'answered';
    await question.save();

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

    if (answer.author.toString() !== req.user.id && req.user.role !== 'admin') {
        return res.status(401).json({ success: false, message: 'Not authorized to delete this answer' });
    }

    const questionId = answer.question;
    await answer.deleteOne();

    // Atomic decrement — safe and non-blocking
    await Question.findByIdAndUpdate(questionId, {
        $inc: { answerCount: -1 }
    });

    res.status(200).json({
        success: true,
        data: {}
    });
});

const Vote = require('../models/Vote');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const asyncHandler = require('../utils/asyncHandler');

const VALID_TARGET_TYPES = ['question', 'answer'];
const VALID_VOTE_VALUES = [-1, 0, 1];

// @desc    Vote on question or answer
// @route   POST /api/votes
// @access  Private
exports.vote = asyncHandler(async (req, res, next) => {
    const { targetType, targetId, value } = req.body;

    // Explicit whitelist validation (defence-in-depth)
    if (!VALID_TARGET_TYPES.includes(targetType)) {
        return res.status(400).json({ success: false, error: 'Invalid targetType' });
    }
    if (!VALID_VOTE_VALUES.includes(Number(value))) {
        return res.status(400).json({ success: false, error: 'Invalid vote value' });
    }

    // Dynamic model selection based on targetType
    const Model = targetType === 'question' ? Question : Answer;
    const targetDoc = await Model.findById(targetId);

    if (!targetDoc) {
        return res.status(404).json({ success: false, message: `${targetType} not found` });
    }

    // NEW PRECAUTION: Self-vote blocking
    if (targetDoc.author && targetDoc.author.toString() === req.user.id) {
        return res.status(403).json({ success: false, message: 'Cannot vote on your own post' });
    }

    // Check for an existing vote
    const existingVote = await Vote.findOne({
        user: req.user.id,
        targetId,
        targetType
    });

    let voteDelta = 0;

    if (value === 0) {
        if (existingVote) {
            voteDelta = -existingVote.value;
            await existingVote.deleteOne();
        }
    } else if (!existingVote) {
        // 1. Create new vote
        await Vote.create({
            user: req.user.id,
            targetId,
            targetType,
            value
        });
        voteDelta = value;
    } else if (existingVote.value === value) {
        // 2. Same vote clicked again → Remove vote (toggle off)
        voteDelta = -value;
        await existingVote.deleteOne();
    } else {
        // 3. Vote switched direction (+1 → -1 or -1 → +1)
        voteDelta = value * 2;
        existingVote.value = value;
        await existingVote.save();
    }

    // Atomic increment — prevents read-write race conditions
    let finalScore = targetDoc.voteScore;
    if (voteDelta !== 0) {
        const updatedDoc = await Model.findByIdAndUpdate(
            targetId,
            { $inc: { voteScore: voteDelta } },
            { new: true }
        );
        if (updatedDoc) finalScore = updatedDoc.voteScore;
    }

    res.status(200).json({
        success: true,
        data: {
            voteScore: finalScore
        }
    });
});

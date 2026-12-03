const Vote = require('../models/Vote');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const VALID_TARGET_TYPES = ['question', 'answer'];
const VALID_VOTE_VALUES = [-1, 0, 1];

// @desc    Vote on question or answer
// @route   POST /api/votes
// @access  Private
exports.vote = asyncHandler(async (req, res, next) => {
    const { targetType, targetId, value } = req.body;
    const numericValue = Number(value);

    // Explicit whitelist validation (defence-in-depth)
    if (!VALID_TARGET_TYPES.includes(targetType)) {
        return res.status(400).json({ success: false, error: 'Invalid targetType' });
    }
    if (!VALID_VOTE_VALUES.includes(numericValue)) {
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

    const prevVoteVal = existingVote ? existingVote.value : 0;
    let nextVoteVal = 0;

    if (numericValue === 0) {
        if (existingVote) {
            await existingVote.deleteOne();
        }
        nextVoteVal = 0;
    } else if (!existingVote) {
        await Vote.create({
            user: req.user.id,
            targetId,
            targetType,
            value: numericValue
        });
        nextVoteVal = numericValue;
    } else if (existingVote.value === numericValue) {
        // Same vote clicked again -> toggle off
        await existingVote.deleteOne();
        nextVoteVal = 0;
    } else {
        // Vote switched direction (+1 -> -1 or -1 -> +1)
        existingVote.value = numericValue;
        await existingVote.save();
        nextVoteVal = numericValue;
    }

    const voteDelta = nextVoteVal - prevVoteVal;

    // Atomic increment — prevents read-write race conditions
    let finalScore = targetDoc.voteScore;
    if (voteDelta !== 0) {
        const updatedDoc = await Model.findByIdAndUpdate(
            targetId,
            { $inc: { voteScore: voteDelta } },
            { returnDocument: 'after' }
        );
        if (updatedDoc) finalScore = updatedDoc.voteScore;

        if (targetDoc.author) {
            const repPoints = (v) => (v === 1 ? 5 : v === -1 ? -2 : 0);
            const repDelta = repPoints(nextVoteVal) - repPoints(prevVoteVal);
            if (repDelta !== 0) {
                await User.findByIdAndUpdate(targetDoc.author, { $inc: { reputation: repDelta } });
            }
        }
    }

    res.status(200).json({
        success: true,
        data: {
            voteScore: finalScore,
            userVote: nextVoteVal
        }
    });
});

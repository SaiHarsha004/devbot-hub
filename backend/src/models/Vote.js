const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    targetType: {
        type: String,
        enum: ['question', 'answer'],
        required: true
    },
    targetId: {
        type: mongoose.Schema.ObjectId,
        required: true
    },
    value: {
        type: Number,
        enum: [-1, 1],
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index to ensure a user can only vote once per target
voteSchema.index({ user: 1, targetId: 1, targetType: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);

const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
    body: {
        type: String,
        required: true,
        minlength: 20
    },
    author: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: function() { return this.type === 'human'; }
    },
    question: {
        type: mongoose.Schema.ObjectId,
        ref: 'Question',
        required: true
    },
    type: {
        type: String,
        enum: ['human', 'bot'],
        default: 'human'
    },
    botName: {
        type: String
    },
    botConfidence: {
        type: Number
    },
    voteScore: {
        type: Number,
        default: 0
    },
    isAccepted: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Indexes
answerSchema.index({ question: 1 });
answerSchema.index({ voteScore: -1 });
answerSchema.index({ author: 1 });

module.exports = mongoose.model('Answer', answerSchema);

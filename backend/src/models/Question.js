const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 300
    },
    content: {
        type: String,
        required: true,
        maxlength: [50000, 'Content cannot exceed 50000 characters']
    },
    tags: {
        type: [{
            type: String,
            trim: true
        }],
        validate: [val => val.length <= 5, 'Maximum 5 tags allowed']
    },
    author: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    views: {
        type: Number,
        default: 0
    },
    answerCount: {
        type: Number,
        default: 0
    },
    voteScore: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['open', 'answered'],
        default: 'open'
    },
    botsTriggered: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Index for text search
questionSchema.index({ title: 'text', content: 'text', tags: 'text' });
// Index for sorting
questionSchema.index({ createdAt: -1 });
questionSchema.index({ views: -1 });

module.exports = mongoose.model('Question', questionSchema);

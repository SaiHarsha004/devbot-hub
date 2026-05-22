const express = require('express');
const router = express.Router();

const {
    createAnswer,
    getAnswersByQuestion,
    acceptAnswer,
    deleteAnswer
} = require('../controllers/answer.controller');

const { protect } = require('../middleware/auth.middleware');
const { validate, answerSchema } = require('../validators/answer.validator');

router.get('/question/:id', getAnswersByQuestion);
router.post('/', protect, validate(answerSchema), createAnswer);
router.patch('/:id/accept', protect, acceptAnswer);
router.delete('/:id', protect, deleteAnswer);

module.exports = router;

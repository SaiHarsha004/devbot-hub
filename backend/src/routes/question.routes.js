const express = require('express');
const router = express.Router();
const {
    getQuestions,
    getTags,
    createQuestion,
    getQuestion,
    updateQuestion,
    deleteQuestion
} = require('../controllers/question.controller');

const { protect, optionalAuth } = require('../middleware/auth.middleware');
const { validate, questionSchema } = require('../validators/question.validator');

router.get('/tags', getTags);

router.route('/')
    .get(optionalAuth, getQuestions)
    .post(protect, validate(questionSchema), createQuestion);

router.route('/:id')
    .get(optionalAuth, getQuestion)
    .patch(protect, validate(questionSchema), updateQuestion)
    .delete(protect, deleteQuestion);

module.exports = router;

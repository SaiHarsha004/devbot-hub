const express = require('express');
const router = express.Router();
const {
    getQuestions,
    createQuestion,
    getQuestion,
    deleteQuestion
} = require('../controllers/question.controller');

const { protect, optionalAuth } = require('../middleware/auth.middleware');
const { validate, questionSchema } = require('../validators/question.validator');

router.route('/')
    .get(getQuestions)
    .post(protect, validate(questionSchema), createQuestion);

router.route('/:id')
    .get(optionalAuth, getQuestion)
    .delete(protect, deleteQuestion);

module.exports = router;

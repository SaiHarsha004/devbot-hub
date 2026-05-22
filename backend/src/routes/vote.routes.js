const express = require('express');
const router = express.Router();

const { vote } = require('../controllers/vote.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/', protect, vote);

module.exports = router;

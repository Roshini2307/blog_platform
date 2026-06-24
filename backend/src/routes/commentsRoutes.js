const express = require('express');
const { updateComment, deleteComment } = require('../controllers/commentsController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.put('/:id', requireAuth, updateComment);
router.delete('/:id', requireAuth, deleteComment);

module.exports = router;

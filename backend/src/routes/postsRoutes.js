const express = require('express');
const {
  listPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  listMyPosts,
} = require('../controllers/postsController');
const { listComments, createComment } = require('../controllers/commentsController');
const { requireAuth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Posts
router.get('/', optionalAuth, listPosts);
router.get('/mine/all', requireAuth, listMyPosts);
router.get('/:id', optionalAuth, getPost);
router.post('/', requireAuth, createPost);
router.put('/:id', requireAuth, updatePost);
router.delete('/:id', requireAuth, deletePost);

// Nested comments under a post
router.get('/:postId/comments', listComments);
router.post('/:postId/comments', requireAuth, createComment);

module.exports = router;

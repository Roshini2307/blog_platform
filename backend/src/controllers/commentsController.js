const db = require('../db/connection');

const COMMENT_SELECT = `
  SELECT
    comments.id, comments.content, comments.post_id, comments.parent_id,
    comments.created_at, comments.updated_at,
    users.id AS author_id, users.username AS author_username
  FROM comments
  JOIN users ON users.id = comments.author_id
`;

function shapeComment(row) {
  return {
    id: row.id,
    content: row.content,
    post_id: row.post_id,
    parent_id: row.parent_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    author: { id: row.author_id, username: row.author_username },
  };
}

// GET /api/posts/:postId/comments
function listComments(req, res, next) {
  try {
    const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found.' });

    const rows = db
      .prepare(`${COMMENT_SELECT} WHERE comments.post_id = ? ORDER BY comments.created_at ASC`)
      .all(req.params.postId);

    res.json({ comments: rows.map(shapeComment) });
  } catch (err) {
    next(err);
  }
}

// POST /api/posts/:postId/comments
function createComment(req, res, next) {
  try {
    const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found.' });

    const { content, parent_id = null } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Comment content is required.' });
    }

    if (parent_id) {
      const parent = db
        .prepare('SELECT id FROM comments WHERE id = ? AND post_id = ?')
        .get(parent_id, req.params.postId);
      if (!parent) {
        return res.status(400).json({ error: 'Parent comment not found on this post.' });
      }
    }

    const result = db
      .prepare(
        'INSERT INTO comments (content, post_id, author_id, parent_id) VALUES (?, ?, ?, ?)'
      )
      .run(content.trim(), req.params.postId, req.user.id, parent_id || null);

    const row = db
      .prepare(`${COMMENT_SELECT} WHERE comments.id = ?`)
      .get(result.lastInsertRowid);

    res.status(201).json({ comment: shapeComment(row) });
  } catch (err) {
    next(err);
  }
}

// PUT /api/comments/:id
function updateComment(req, res, next) {
  try {
    const existing = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Comment not found.' });
    if (existing.author_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only edit your own comments.' });
    }

    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Comment content is required.' });
    }

    db.prepare(
      `UPDATE comments SET content = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(content.trim(), req.params.id);

    const row = db.prepare(`${COMMENT_SELECT} WHERE comments.id = ?`).get(req.params.id);
    res.json({ comment: shapeComment(row) });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/comments/:id
function deleteComment(req, res, next) {
  try {
    const existing = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Comment not found.' });
    if (existing.author_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own comments.' });
    }

    db.prepare('DELETE FROM comments WHERE id = ?').run(req.params.id);
    res.json({ message: 'Comment deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listComments, createComment, updateComment, deleteComment };

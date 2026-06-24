const db = require('../db/connection');

function makeExcerpt(content, len = 160) {
  const clean = content.replace(/\s+/g, ' ').trim();
  return clean.length > len ? clean.slice(0, len).trim() + '…' : clean;
}

const POST_SELECT = `
  SELECT
    posts.id, posts.title, posts.content, posts.excerpt,
    posts.published, posts.created_at, posts.updated_at,
    users.id AS author_id, users.username AS author_username,
    (SELECT COUNT(*) FROM comments WHERE comments.post_id = posts.id) AS comment_count
  FROM posts
  JOIN users ON users.id = posts.author_id
`;

function shapePost(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    excerpt: row.excerpt,
    published: !!row.published,
    created_at: row.created_at,
    updated_at: row.updated_at,
    comment_count: row.comment_count,
    author: { id: row.author_id, username: row.author_username },
  };
}

// GET /api/posts?page=1&limit=10&author=username&search=term
function listPosts(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const offset = (page - 1) * limit;

    const filters = ['posts.published = 1'];
    const params = [];

    if (req.query.author) {
      filters.push('users.username = ?');
      params.push(req.query.author);
    }
    if (req.query.search) {
      filters.push('(posts.title LIKE ? OR posts.content LIKE ?)');
      const term = `%${req.query.search}%`;
      params.push(term, term);
    }

    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

    const totalRow = db
      .prepare(
        `SELECT COUNT(*) AS count FROM posts JOIN users ON users.id = posts.author_id ${whereClause}`
      )
      .get(...params);

    const rows = db
      .prepare(
        `${POST_SELECT} ${whereClause} ORDER BY posts.created_at DESC LIMIT ? OFFSET ?`
      )
      .all(...params, limit, offset);

    res.json({
      posts: rows.map(shapePost),
      pagination: {
        page,
        limit,
        total: totalRow.count,
        totalPages: Math.ceil(totalRow.count / limit),
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/posts/:id
function getPost(req, res, next) {
  try {
    const row = db.prepare(`${POST_SELECT} WHERE posts.id = ?`).get(req.params.id);
    if (!row) return res.status(404).json({ error: 'Post not found.' });

    // Drafts (unpublished posts) are only visible to their author.
    const isOwner = req.user && req.user.id === row.author_id;
    if (!row.published && !isOwner) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    res.json({ post: shapePost(row) });
  } catch (err) {
    next(err);
  }
}

// POST /api/posts
function createPost(req, res, next) {
  try {
    const { title, content, published = true } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Title is required.' });
    }
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Content is required.' });
    }

    const excerpt = makeExcerpt(content);
    const result = db
      .prepare(
        'INSERT INTO posts (title, content, excerpt, author_id, published) VALUES (?, ?, ?, ?, ?)'
      )
      .run(title.trim(), content, excerpt, req.user.id, published ? 1 : 0);

    const row = db.prepare(`${POST_SELECT} WHERE posts.id = ?`).get(result.lastInsertRowid);
    res.status(201).json({ post: shapePost(row) });
  } catch (err) {
    next(err);
  }
}

// PUT /api/posts/:id
function updatePost(req, res, next) {
  try {
    const existing = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Post not found.' });
    if (existing.author_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only edit your own posts.' });
    }

    const title = req.body.title !== undefined ? req.body.title.trim() : existing.title;
    const content = req.body.content !== undefined ? req.body.content : existing.content;
    const published =
      req.body.published !== undefined ? (req.body.published ? 1 : 0) : existing.published;

    if (!title) return res.status(400).json({ error: 'Title cannot be empty.' });
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Content cannot be empty.' });
    }

    const excerpt = makeExcerpt(content);

    db.prepare(
      `UPDATE posts
       SET title = ?, content = ?, excerpt = ?, published = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(title, content, excerpt, published, req.params.id);

    const row = db.prepare(`${POST_SELECT} WHERE posts.id = ?`).get(req.params.id);
    res.json({ post: shapePost(row) });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/posts/:id
function deletePost(req, res, next) {
  try {
    const existing = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Post not found.' });
    if (existing.author_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own posts.' });
    }

    db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
    res.json({ message: 'Post deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

// GET /api/posts/mine/all  (current user's posts, including unpublished)
function listMyPosts(req, res, next) {
  try {
    const rows = db
      .prepare(`${POST_SELECT} WHERE posts.author_id = ? ORDER BY posts.created_at DESC`)
      .all(req.user.id);
    res.json({ posts: rows.map(shapePost) });
  } catch (err) {
    next(err);
  }
}

module.exports = { listPosts, getPost, createPost, updatePost, deletePost, listMyPosts };

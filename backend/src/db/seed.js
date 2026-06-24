/**
 * Seed script — populates the database with a demo user and a couple of
 * sample posts/comments so the app isn't empty on first run.
 *
 * Run with: npm run seed
 */
const bcrypt = require('bcryptjs');
const db = require('./connection');

function run() {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (existing.count > 0) {
    console.log('Database already has data — skipping seed.');
    return;
  }

  const passwordHash = bcrypt.hashSync('Password123', 10);

  const insertUser = db.prepare(
    `INSERT INTO users (username, email, password_hash, bio) VALUES (?, ?, ?, ?)`
  );
  const demoUserId = insertUser.run(
    'demo_writer',
    'demo@example.com',
    passwordHash,
    'I write about code and coffee.'
  ).lastInsertRowid;

  const insertPost = db.prepare(
    `INSERT INTO posts (title, content, excerpt, author_id) VALUES (?, ?, ?, ?)`
  );
  const post1Id = insertPost.run(
    'Welcome to the Blog Platform',
    'This is the very first post on this platform. You can create your own account, write posts, edit them, and discuss them in the comments below. Markdown-free for now, plain text keeps things simple!',
    'This is the very first post on this platform.',
    demoUserId
  ).lastInsertRowid;

  const post2Id = insertPost.run(
    'Getting Started with REST APIs',
    'REST APIs are a foundational pattern for web development. They use HTTP verbs (GET, POST, PUT, DELETE) mapped to resources. This project exposes /api/posts and /api/comments endpoints that follow exactly this pattern.',
    'REST APIs are a foundational pattern for web development.',
    demoUserId
  ).lastInsertRowid;

  const insertComment = db.prepare(
    `INSERT INTO comments (content, post_id, author_id, parent_id) VALUES (?, ?, ?, ?)`
  );
  insertComment.run('Great first post! Excited to use this platform.', post1Id, demoUserId, null);
  insertComment.run('Looking forward to more content like this.', post2Id, demoUserId, null);

  console.log('Seed complete.');
  console.log('Demo login -> email: demo@example.com | password: Password123');
}

run();

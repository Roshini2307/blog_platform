# InkWell — Full-Stack Blog Platform with Comments

A complete blogging platform: users can register, log in, write/edit/delete posts,
and comment on each other's posts. Built as a learning project for full-stack
development with content management and user interaction.

```
blog-platform/
├── backend/     Express REST API + SQLite database
└── frontend/    React (Vite) single-page app
```

## Tech stack

**Backend**
- Node.js + Express — REST API
- better-sqlite3 — zero-config SQL database (single file, no server to install)
- bcryptjs — password hashing
- jsonwebtoken — stateless auth via JWT
- express-validator / manual validation — input checks
- express-rate-limit — basic brute-force protection on auth routes

**Frontend**
- React 18 + Vite
- React Router v6 — client-side routing, protected routes
- Axios — HTTP client with auth-token interceptor
- Plain CSS (no framework) — custom "InkWell" design system

## Quick start

You'll need **Node.js 18+** installed.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env       # edit JWT_SECRET if you like
npm run seed                # optional: creates a demo user + sample posts
npm run dev                  # starts on http://localhost:5000
```

Demo login after seeding: `demo@example.com` / `Password123`

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev                  # starts on http://localhost:5173
```

Open **http://localhost:5173** in your browser. The Vite dev server proxies
`/api/*` requests to the backend on port 5000 (see `frontend/vite.config.js`),
so both must be running.

### 3. Production build (frontend)

```bash
cd frontend
npm run build      # outputs static files to frontend/dist
npm run preview    # serve the production build locally
```

Deploy `frontend/dist` to any static host (Netlify, Vercel, S3+CloudFront,
nginx, etc.) and point `VITE_API_URL` (in a `.env` file, set **before**
building) at your deployed backend's `/api` URL.

## API Overview

All endpoints are prefixed with `/api`.

| Method | Endpoint                  | Auth required | Description                          |
|--------|----------------------------|---------------|---------------------------------------|
| POST   | `/auth/register`           | No            | Create an account                     |
| POST   | `/auth/login`               | No            | Log in, returns JWT                   |
| GET    | `/auth/me`                  | Yes           | Get the logged-in user's profile      |
| GET    | `/posts`                    | No            | List published posts (paginated, searchable) |
| GET    | `/posts/mine/all`           | Yes           | List the current user's posts (incl. drafts) |
| GET    | `/posts/:id`                 | Optional      | Get a single post                     |
| POST   | `/posts`                    | Yes           | Create a post                         |
| PUT    | `/posts/:id`                 | Yes (owner)   | Edit a post                           |
| DELETE | `/posts/:id`                 | Yes (owner)   | Delete a post                         |
| GET    | `/posts/:postId/comments`   | No            | List comments on a post               |
| POST   | `/posts/:postId/comments`   | Yes           | Add a comment                         |
| PUT    | `/comments/:id`              | Yes (owner)   | Edit a comment                        |
| DELETE | `/comments/:id`              | Yes (owner)   | Delete a comment                      |

Authenticated requests send `Authorization: Bearer <token>`.

Query params on `GET /posts`: `page`, `limit` (max 50), `search`, `author`.

## Database schema

Three tables (see `backend/src/db/connection.js`):

- **users**: `id, username (unique), email (unique), password_hash, bio, created_at`
- **posts**: `id, title, content, excerpt, author_id, published, created_at, updated_at`
- **comments**: `id, content, post_id, author_id, parent_id, created_at, updated_at`

Foreign keys cascade on delete — deleting a post removes its comments;
deleting a user removes their posts and comments. The SQLite file is created
automatically at `backend/data/blog.sqlite` on first run.

## Notable design/implementation choices

- **JWT auth, not sessions** — simpler to scale horizontally, no server-side
  session store needed. Tokens are verified on every protected request via
  middleware (`backend/src/middleware/auth.js`).
- **Drafts** — posts can be saved unpublished. Only the author can see or
  edit their own drafts (`published` flag, enforced server-side in
  `getPost`).
- **Ownership checks live in the controller**, not just the UI — even if
  someone calls the API directly, they can't edit/delete another user's
  post or comment.
- **SQLite via better-sqlite3** — synchronous API keeps controller code
  simple (no async/await needed for queries) and requires zero database
  server setup, which keeps the project approachable for learning purposes.
  Swapping to PostgreSQL/MySQL later would mean changing `db/connection.js`
  and adding `async/await` in the controllers — the route/controller
  structure stays the same.

## Extending this project

Ideas if you want to keep building:
- Rich text / Markdown rendering for post content
- Tags/categories and a tag-filter view
- Likes or reactions on posts and comments
- Threaded comment replies (the schema already has `comments.parent_id`
  ready for this — the UI just doesn't nest replies visually yet)
- Image uploads for posts (e.g. via multer + local disk or S3)
- Email verification on signup
- Server-side pagination for comments on posts with very large discussions

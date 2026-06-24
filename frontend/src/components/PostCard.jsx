import { Link } from 'react-router-dom';
import { formatDate } from '../utils/date.js';

export default function PostCard({ post }) {
  return (
    <article className="post-card">
      <div className="post-card__meta">
        <span>{formatDate(post.created_at)}</span>
        <span className="dot" />
        <span>@{post.author.username}</span>
        {!post.published && <span className="draft-badge">Draft</span>}
      </div>

      <h2>
        <Link to={`/posts/${post.id}`}>{post.title}</Link>
      </h2>

      {post.excerpt && <p className="post-card__excerpt">{post.excerpt}</p>}

      <div className="post-card__footer">
        <Link to={`/posts/${post.id}`} className="btn-link">
          Read post →
        </Link>
        <span className="comment-count">
          💬 {post.comment_count} {post.comment_count === 1 ? 'comment' : 'comments'}
        </span>
      </div>
    </article>
  );
}

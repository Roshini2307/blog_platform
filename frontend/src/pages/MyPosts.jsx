import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyPosts, deletePost } from '../api/posts.js';
import { formatDate } from '../utils/date.js';

export default function MyPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyPosts()
      .then((data) => setPosts(data.posts))
      .catch(() => setError('Could not load your posts.'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (postId) => {
    if (!window.confirm('Delete this post permanently? This cannot be undone.')) return;
    try {
      await deletePost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      setError(err.response?.data?.error || 'Could not delete the post.');
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <span className="eyebrow">Your desk</span>
          <h1>My posts</h1>
        </div>
        <Link to="/posts/new" className="btn btn--primary">
          + New post
        </Link>
      </div>

      {error && <div className="alert alert--error">{error}</div>}

      {loading ? (
        <div className="loading-state">Loading your posts…</div>
      ) : posts.length === 0 ? (
        <div className="empty-state">
          <h3>You haven't written anything yet</h3>
          <p>Your published posts and drafts will show up here.</p>
          <Link to="/posts/new" className="btn btn--primary" style={{ marginTop: 16 }}>
            Write your first post
          </Link>
        </div>
      ) : (
        <div className="post-list">
          {posts.map((post) => (
            <article className="post-card" key={post.id}>
              <div className="post-card__meta">
                <span>{formatDate(post.created_at)}</span>
                <span className="dot" />
                <span>{post.comment_count} comments</span>
                {!post.published && <span className="draft-badge">Draft</span>}
              </div>
              <h2>
                <Link to={`/posts/${post.id}`}>{post.title}</Link>
              </h2>
              <p className="post-card__excerpt">{post.excerpt}</p>
              <div className="post-card__footer">
                <div style={{ display: 'flex', gap: 10 }}>
                  <Link to={`/posts/${post.id}/edit`} className="btn btn--secondary btn--sm">
                    Edit
                  </Link>
                  <button
                    className="btn btn--danger btn--sm"
                    onClick={() => handleDelete(post.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

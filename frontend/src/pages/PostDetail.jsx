import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchPost, deletePost } from '../api/posts.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDateTime } from '../utils/date.js';
import CommentSection from '../components/CommentSection.jsx';

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPost(id)
      .then((data) => {
        if (active) setPost(data.post);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.status === 404
              ? 'This post does not exist or has been removed.'
              : 'Could not load this post.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this post permanently? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await deletePost(id);
      navigate('/my-posts', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Could not delete the post.');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-state">Loading post…</div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="container">
        <div className="empty-state">
          <h3>Post not found</h3>
          <p>{error}</p>
          <Link to="/" className="btn btn--secondary" style={{ marginTop: 16 }}>
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user && user.id === post.author.id;

  return (
    <div className="container post-detail">
      <div className="post-detail__meta">
        <span>{formatDateTime(post.created_at)}</span>
        <span className="dot" />
        <span>by @{post.author.username}</span>
        {!post.published && <span className="draft-badge">Draft</span>}
      </div>

      <h1>{post.title}</h1>

      {isOwner && (
        <div className="post-detail__actions">
          <Link to={`/posts/${post.id}/edit`} className="btn btn--secondary btn--sm">
            Edit post
          </Link>
          <button className="btn btn--danger btn--sm" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete post'}
          </button>
        </div>
      )}

      <div className="post-detail__body">{post.content}</div>

      <hr className="divider" />

      <CommentSection postId={post.id} />
    </div>
  );
}

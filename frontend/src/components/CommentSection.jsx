import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { fetchComments, createComment, updateComment, deleteComment } from '../api/comments.js';
import Comment from './Comment.jsx';

export default function CommentSection({ postId }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchComments(postId)
      .then((data) => {
        if (active) setComments(data.comments);
      })
      .catch(() => {
        if (active) setError('Could not load comments.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) {
      setError('Write something before posting.');
      return;
    }
    setPosting(true);
    setError('');
    try {
      const { comment } = await createComment(postId, { content: newComment.trim() });
      setComments((prev) => [...prev, comment]);
      setNewComment('');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not post comment.');
    } finally {
      setPosting(false);
    }
  };

  const handleUpdate = async (commentId, content) => {
    const { comment } = await updateComment(commentId, { content });
    setComments((prev) => prev.map((c) => (c.id === commentId ? comment : c)));
  };

  const handleDelete = async (commentId) => {
    await deleteComment(commentId);
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  return (
    <section className="comments-section">
      <h3>
        {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
      </h3>

      {user ? (
        <form className="comment-form" onSubmit={handleSubmit}>
          {error && <div className="alert alert--error">{error}</div>}
          <div className="field">
            <textarea
              placeholder="Add to the discussion…"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={3}
              maxLength={2000}
            />
          </div>
          <button className="btn btn--primary btn--sm" type="submit" disabled={posting}>
            {posting ? 'Posting…' : 'Post comment'}
          </button>
        </form>
      ) : (
        <p className="sign-in-prompt">
          <Link to="/login">Log in</Link> to join the discussion.
        </p>
      )}

      {loading ? (
        <div className="loading-state">Loading comments…</div>
      ) : (
        <div className="comment-list">
          {comments.map((comment) => (
            <Comment
              key={comment.id}
              comment={comment}
              currentUser={user}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}

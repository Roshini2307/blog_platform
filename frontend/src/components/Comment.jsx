import { useState } from 'react';
import { formatDateTime } from '../utils/date.js';

export default function Comment({ comment, currentUser, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(comment.content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isOwner = currentUser && currentUser.id === comment.author.id;

  const handleSave = async () => {
    if (!draft.trim()) {
      setError('Comment cannot be empty.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onUpdate(comment.id, draft.trim());
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save the comment.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this comment? This cannot be undone.')) return;
    await onDelete(comment.id);
  };

  return (
    <div className="comment">
      <div className="comment__header">
        <span className="comment__author">@{comment.author.username}</span>
        <span className="comment__time">
          {formatDateTime(comment.created_at)}
          {comment.updated_at !== comment.created_at ? ' (edited)' : ''}
        </span>
      </div>

      {isEditing ? (
        <div>
          {error && <div className="alert alert--error">{error}</div>}
          <div className="field">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
            />
          </div>
          <div className="comment__actions">
            <button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setDraft(comment.content);
                setError('');
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="comment__body">{comment.content}</p>
          {isOwner && (
            <div className="comment__actions">
              <button onClick={() => setIsEditing(true)}>Edit</button>
              <button onClick={handleDelete}>Delete</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

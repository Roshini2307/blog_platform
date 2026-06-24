import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createPost, updatePost, fetchPost } from '../api/posts.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function PostEditor() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({ title: '', content: '', published: true });
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditMode) return;
    let active = true;
    fetchPost(id)
      .then(({ post }) => {
        if (!active) return;
        if (post.author.id !== user.id) {
          setError('You can only edit your own posts.');
          return;
        }
        setForm({ title: post.title, content: post.content, published: post.published });
      })
      .catch(() => {
        if (active) setError('Could not load this post for editing.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEditMode, user.id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim()) {
      setError('Give your post a title.');
      return;
    }
    if (!form.content.trim()) {
      setError('Your post needs some content.');
      return;
    }

    setSubmitting(true);
    try {
      if (isEditMode) {
        const { post } = await updatePost(id, form);
        navigate(`/posts/${post.id}`);
      } else {
        const { post } = await createPost(form);
        navigate(`/posts/${post.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save the post.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-state">Loading…</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="form-card form-card--wide">
        <h1>{isEditMode ? 'Edit post' : 'Write a new post'}</h1>
        <p className="form-card__subtitle">
          {isEditMode ? 'Update your story below.' : 'Share something with the InkWell community.'}
        </p>

        {error && <div className="alert alert--error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              maxLength={200}
              placeholder="A clear, compelling title"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              name="content"
              value={form.content}
              onChange={handleChange}
              rows={14}
              placeholder="Write your post here…"
              required
            />
          </div>

          <div className="field" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              id="published"
              name="published"
              type="checkbox"
              checked={form.published}
              onChange={handleChange}
              style={{ width: 'auto' }}
            />
            <label htmlFor="published" style={{ margin: 0 }}>
              Publish immediately (uncheck to save as a draft)
            </label>
          </div>

          <button className="btn btn--primary" type="submit" disabled={submitting}>
            {submitting ? 'Saving…' : isEditMode ? 'Save changes' : 'Publish post'}
          </button>
        </form>
      </div>
    </div>
  );
}

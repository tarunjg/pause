import { useEffect, useState } from 'react';

export default function CommentsPage() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    fetch('/api/admin/comments')
      .then((response) => response.json())
      .then((data) => { setComments(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => { setError('Comments could not be loaded.'); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    const response = await fetch(`/api/admin/comments?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!response.ok) {
      setError('That comment could not be deleted.');
      return;
    }
    setComments((current) => current.filter((comment) => comment.id !== id));
  };

  if (loading) return <p style={{ color: '#a89d91' }}>Loading...</p>;

  return (
    <div>
      <h1 style={{ fontFamily: 'Instrument Serif, Georgia, serif', fontWeight: 400 }}>Comments</h1>
      <p style={{ color: '#a89d91' }}>Delete a comment to remove it from the story.</p>
      {error ? <p role="status">{error}</p> : null}
      {comments.length === 0 ? <p>No comments yet.</p> : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {comments.map((comment) => (
            <li key={comment.id} style={{ padding: '16px 0', borderTop: '1px solid #3a342c' }}>
              <p style={{ margin: 0 }}><strong>{comment.first_name}</strong> · {comment.post_slug}</p>
              <p style={{ margin: '8px 0' }}>{comment.body}</p>
              <button type="button" onClick={() => remove(comment.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

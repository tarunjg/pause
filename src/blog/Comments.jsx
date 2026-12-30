import { useEffect, useId, useState } from "react";
import { track } from "@vercel/analytics";

function formatCommentDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default function Comments({ slug }) {
  const id = useId();
  const [comments, setComments] = useState([]);
  const [firstName, setFirstName] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/comments?slug=${encodeURIComponent(slug)}`)
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok || data.available === false) {
          setAvailable(false);
          return;
        }
        setComments(Array.isArray(data.comments) ? data.comments : []);
      })
      .catch(() => { if (!cancelled) setAvailable(false); });
    return () => { cancelled = true; };
  }, [slug]);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setStatus("");
    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, firstName, body, website }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus(data.message || "That comment could not be saved.");
        return;
      }
      if (data.comment) setComments((current) => [...current, data.comment]);
      track("comment_submit");
      setFirstName("");
      setBody("");
      setStatus("Comment posted.");
    } catch {
      setStatus("We couldn’t reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="comments" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>Leave a comment</h2>
      {!available ? <p className="comments__empty">Comments are coming soon.</p> : comments.length ? (
        <ol className="comments__list">
          {comments.map((comment) => (
            <li key={comment.id}>
              <p className="comments__meta">
                <span>{comment.firstName}</span>
                <span aria-hidden="true"> · </span>
                <time dateTime={comment.createdAt}>{formatCommentDate(comment.createdAt)}</time>
              </p>
              <p className="comments__body">{comment.body}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="comments__empty">No comments yet.</p>
      )}
      {available ? <form className="comments__form" onSubmit={onSubmit}>
        <label htmlFor={`${id}-name`}>First name
          <input
            id={`${id}-name`}
            name="firstName"
            autoComplete="given-name"
            required
            maxLength={40}
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
          />
        </label>
        <label className="comments__trap" htmlFor={`${id}-website`}>Company
          <input
            id={`${id}-website`}
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
          />
        </label>
        <label htmlFor={`${id}-body`}>Comment
          <textarea
            id={`${id}-body`}
            name="body"
            required
            maxLength={2000}
            rows={4}
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
        </label>
        <button className="btn btn--fill" type="submit" disabled={loading}>{loading ? "Posting…" : "Post comment"}</button>
        <p className="comments__status" role="status">{status}</p>
      </form> : null}
    </section>
  );
}

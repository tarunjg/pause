import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import { likesHeaders, visitorId } from "./visitor";

function ThumbIcon({ filled }) {
  return (
    <svg className="like-btn__icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M7 11v9H4.8A1.8 1.8 0 0 1 3 18.2V12.8A1.8 1.8 0 0 1 4.8 11H7Zm0 0 3.1-6.4A2 2 0 0 1 12 3.5h.2A2.3 2.3 0 0 1 14.5 6v3H19a2 2 0 0 1 2 2.3l-1 6.2A2.5 2.5 0 0 1 17.5 20H7"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function LikeButton({ slug }) {
  const [count, setCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [available, setAvailable] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/likes?slug=${encodeURIComponent(slug)}`, { headers: likesHeaders() })
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok || data.available === false) {
          setAvailable(false);
          return;
        }
        setCount(Number(data.count) || 0);
        setLiked(Boolean(data.liked));
        setAvailable(true);
      })
      .catch(() => { if (!cancelled) setAvailable(false); });
    return () => { cancelled = true; };
  }, [slug]);

  const onClick = async () => {
    if (busy || !available) return;
    setBusy(true);
    const nextLiked = !liked;
    setLiked(nextLiked);
    setCount((current) => Math.max(0, current + (nextLiked ? 1 : -1)));
    try {
      const response = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...likesHeaders() },
        body: JSON.stringify({ slug, visitorId: visitorId() }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setLiked(!nextLiked);
        setCount((current) => Math.max(0, current + (nextLiked ? -1 : 1)));
        return;
      }
      setCount(Number(data.count) || 0);
      setLiked(Boolean(data.liked));
      track(data.liked ? "like" : "unlike");
    } catch {
      setLiked(!nextLiked);
      setCount((current) => Math.max(0, current + (nextLiked ? -1 : 1)));
    } finally {
      setBusy(false);
    }
  };

  if (!available) return null;

  const label = liked ? "Remove like" : "Like this story";
  return (
    <p className="like-row">
      <button
        className={`like-btn${liked ? " like-btn--on" : ""}`}
        type="button"
        aria-pressed={liked}
        aria-label={`${label}. ${count} ${count === 1 ? "like" : "likes"}`}
        disabled={busy}
        onClick={onClick}
      >
        <ThumbIcon filled={liked} />
        <span>Like</span>
        <span className="like-btn__count">{count}</span>
      </button>
    </p>
  );
}

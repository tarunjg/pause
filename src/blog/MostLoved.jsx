import { useEffect, useState } from "react";
import { NOTES } from "../newsletter/notes";
import { likesHeaders, slugFromHref } from "./visitor";

export default function MostLoved({ slug }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/likes", { headers: likesHeaders() })
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled || !ok || data.available === false) return;
        const counts = data.counts && typeof data.counts === "object" ? data.counts : {};
        const others = NOTES
          .map((note) => {
            const noteSlug = slugFromHref(note.href);
            return {
              href: note.href,
              title: note.title,
              slug: noteSlug,
              count: Number(counts[noteSlug]) || 0,
            };
          })
          .filter((note) => note.slug && note.slug !== slug)
          .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
          .slice(0, 3);
        setItems(others);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [slug]);

  if (!items.length) return null;

  return (
    <section className="most-loved" aria-labelledby="most-loved-title">
      <h2 id="most-loved-title">Most loved</h2>
      <ol className="most-loved__list">
        {items.map((item) => (
          <li key={item.href}>
            <a href={item.href}>{item.title}</a>
            <span className="most-loved__count">{item.count} {item.count === 1 ? "like" : "likes"}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

import { useEffect, useMemo, useState } from "react";
import { likesHeaders, slugFromHref } from "../blog/visitor";
import { NOTES } from "./notes";

export default function NotesList({ notes = NOTES, sortable = false }) {
  const [counts, setCounts] = useState({});
  const [sort, setSort] = useState("latest");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/likes", { headers: likesHeaders() })
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled || !ok || data.available === false) return;
        setCounts(data.counts && typeof data.counts === "object" ? data.counts : {});
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const ordered = useMemo(() => {
    if (!sortable || sort !== "loved") return notes;
    return [...notes].sort((a, b) => {
      const liked = (Number(counts[slugFromHref(b.href)]) || 0) - (Number(counts[slugFromHref(a.href)]) || 0);
      return liked || 0;
    });
  }, [counts, notes, sort, sortable]);

  const showSort = sortable && notes.length > 1;

  return (
    <>
      {showSort ? (
        <div className="notes-sort" role="group" aria-label="Sort stories">
          <button type="button" className={sort === "latest" ? "notes-sort__btn notes-sort__btn--on" : "notes-sort__btn"} aria-pressed={sort === "latest"} onClick={() => setSort("latest")}>Latest</button>
          <button type="button" className={sort === "loved" ? "notes-sort__btn notes-sort__btn--on" : "notes-sort__btn"} aria-pressed={sort === "loved"} onClick={() => setSort("loved")}>Most loved</button>
        </div>
      ) : null}
      <ul className="notes">
        {ordered.map((note) => {
          const slug = slugFromHref(note.href);
          const count = slug ? Number(counts[slug]) || 0 : 0;
          return (
            <li key={note.href}>
              <article className="note-card">
                {note.image ? <img className="note-card__image" src={note.image} alt={note.imageAlt || ""} width="800" height="600" /> : null}
                {note.label ? <p className="label">{note.label}</p> : null}
                <h3>{note.title}</h3>
                <p>{note.preview}</p>
                <div className="note-card__foot">
                  <a
                    className="note-card__read"
                    href={note.href}
                    {...(note.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    Read
                  </a>
                  {slug ? <span className="note-card__likes">{count} {count === 1 ? "like" : "likes"}</span> : null}
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </>
  );
}

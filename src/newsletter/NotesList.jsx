import { NOTES } from "./notes";

export default function NotesList({ notes = NOTES }) {
  return (
    <ul className="notes">
      {notes.map((note) => (
        <li key={note.href}>
          <article className="note-card">
            {note.image ? <img className="note-card__image" src={note.image} alt={note.imageAlt || ""} width="800" height="600" /> : null}
            {note.label ? <p className="label">{note.label}</p> : null}
            <h3>{note.title}</h3>
            <p>{note.preview}</p>
            <a
              className="note-card__read"
              href={note.href}
              {...(note.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              Read
            </a>
          </article>
        </li>
      ))}
    </ul>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Node } from "@tiptap/core";
import "../../site.css";
import "./editor.css";
import AuthGate from "../AuthGate";
import PostBody from "../../blog/PostBody";
import { blocksFromBody, storySlug } from "../../blog/parsePost";
import { bodyToDoc, docToBody } from "../../blog/storyDoc";
import { formatDate } from "../../../api/_lib/text";

const StoryImage = Node.create({
  name: "storyImage",
  group: "block",
  atom: true,
  addAttributes() {
    return { src: { default: "" }, alt: { default: "" }, caption: { default: "" } };
  },
  parseHTML() { return [{ tag: "figure[data-story-image]" }]; },
  renderHTML({ node }) {
    return ["figure", { "data-story-image": "true", class: "story-image" },
      ["img", { src: node.attrs.src, alt: node.attrs.alt }],
      ["figcaption", node.attrs.caption || "Caption"],
    ];
  },
});

const Youtube = Node.create({
  name: "youtube",
  group: "block",
  atom: true,
  addAttributes() { return { url: { default: "" } }; },
  parseHTML() { return [{ tag: "div[data-youtube]" }]; },
  renderHTML({ node }) {
    return ["div", { "data-youtube": "true", class: "story-embed" }, node.attrs.url ? `YouTube · ${node.attrs.url}` : "YouTube"];
  },
});

const Takeaways = Node.create({
  name: "takeaways",
  group: "block",
  atom: true,
  addAttributes() { return { items: { default: ["", "", "", ""] } }; },
  parseHTML() { return [{ tag: "aside[data-takeaways]" }]; },
  renderHTML({ node }) {
    return ["aside", { "data-takeaways": "true", class: "story-takeaways" },
      ["strong", "My key takeaways"],
      ["ol", ...(node.attrs.items || []).filter(Boolean).map((item) => ["li", item])],
    ];
  },
});

const Brain = Node.create({
  name: "brain",
  group: "block",
  atom: true,
  parseHTML() { return [{ tag: "div[data-brain]" }]; },
  renderHTML() { return ["div", { "data-brain": "true", class: "story-embed" }, "Brain diagram"]; },
});

function SignIn({ children }) {
  return <div className="story-editor-gate"><AuthGate tone="site">{children}</AuthGate></div>;
}

function StoryList() {
  const navigate = useNavigate();
  const [stories, setStories] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    await fetch("/api/admin/ensure-stories", { method: "POST" });
    const response = await fetch("/api/admin/stories");
    const data = await response.json().catch(() => ({}));
    if (!response.ok) setError(data.message || "Stories could not be loaded.");
    else { setStories(Array.isArray(data) ? data : []); setError(""); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    const response = await fetch("/api/admin/stories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Untitled story" }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { setError(data.message || "Story could not be created."); return; }
    navigate(`/admin/editor/${data.id}`);
  };

  return (
    <div className="story-shell">
      <header className="story-top">
        <a className="story-brand" href="/">Pause Lab</a>
        <p>Stories</p>
        <button type="button" className="story-btn" onClick={create}>New story</button>
      </header>
      <main className="story-list">
        <h1>Stories</h1>
        <p className="story-help">Drafts stay private. Published stories appear on the site.</p>
        {error ? <p className="story-error" role="status">{error}</p> : null}
        {loading ? <p>Loading…</p> : null}
        <ul>
          {stories.map((story) => (
            <li key={story.id}>
              <Link to={`/admin/editor/${story.id}`}>
                <strong>{story.title || "Untitled story"}</strong>
                <span className={`story-status story-status--${story.status}`}>{story.status === "published" ? "Published" : "Draft"}</span>
                <span className="story-edited">Edited {formatDate(story.updated_at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

function Toolbar({ editor, onImage }) {
  if (!editor) return null;
  const setLink = () => {
    const href = window.prompt("Link URL");
    if (!href) return;
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
  };
  return (
    <div className="story-toolbar" role="toolbar" aria-label="Story formatting">
      <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
      <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</button>
      <button type="button" onClick={() => editor.chain().focus().toggleBold().run()}>Bold</button>
      <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()}>Italic</button>
      <button type="button" onClick={setLink}>Link</button>
      <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()}>Bullets</button>
      <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()}>Numbers</button>
      <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()}>Quote</button>
      <button type="button" onClick={onImage}>Image</button>
      <button type="button" onClick={() => {
        const url = window.prompt("YouTube URL");
        if (url) editor.chain().focus().insertContent({ type: "youtube", attrs: { url } }).run();
      }}>YouTube</button>
      <button type="button" onClick={() => {
        const items = [1, 2, 3, 4].map((n) => window.prompt(`Takeaway ${n}`) || "");
        if (items.some(Boolean)) editor.chain().focus().insertContent({ type: "takeaways", attrs: { items } }).run();
      }}>Takeaways</button>
    </div>
  );
}

function StoryCanvas({ story, onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] } }),
      LinkExtension.configure({ openOnClick: false, autolink: false }),
      Placeholder.configure({ placeholder: "Start with a section header. Keep links to one key word." }),
      StoryImage, Youtube, Takeaways, Brain,
    ],
    content: bodyToDoc(story.body_markdown || ""),
    onUpdate: ({ editor: current }) => onChange(docToBody(current.getJSON())),
  });

  const upload = async (file, apply) => {
    const form = new FormData();
    form.append("image", file);
    const response = await fetch("/api/admin/story-image", { method: "POST", body: form });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { window.alert(data.message || "Image could not be uploaded."); return; }
    apply(data.url);
  };

  const addImage = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file || !editor) return;
      upload(file, (url) => {
        const alt = window.prompt("Alt text") || "";
        const caption = window.prompt("Caption") || "";
        editor.chain().focus().insertContent({ type: "storyImage", attrs: { src: url, alt, caption } }).run();
      });
    };
    input.click();
  };

  return (
    <div className="story-canvas">
      <Toolbar editor={editor} onImage={addImage} />
      <EditorContent editor={editor} />
    </div>
  );
}

function Preview({ story, onClose }) {
  const blocks = useMemo(() => blocksFromBody(story.body_markdown || ""), [story.body_markdown]);
  return (
    <div className="story-preview site">
      <div className="story-preview__bar">
        <button type="button" onClick={onClose}>Close preview</button>
      </div>
      <main className="post">
        <article className="wrap post__article">
          {story.label ? <p className="label">{story.label}</p> : null}
          <h1 className="h1">{story.title}</h1>
          <p className="post__meta">{story.author}</p>
          <PostBody blocks={blocks} />
        </article>
      </main>
    </div>
  );
}

function Editor({ id }) {
  const [story, setStory] = useState(null);
  const [status, setStatus] = useState("Loading…");
  const [preview, setPreview] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [cardTouched, setCardTouched] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`/api/admin/stories/${id}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Story could not be loaded.");
        setStory(data);
        setSlugTouched(data.status === "published" || data.slug !== storySlug(data.title));
        setCardTouched(Boolean(data.card_title) && data.card_title !== data.title);
        setStatus(data.status === "published" ? "Published" : "Draft");
      })
      .catch((error) => setStatus(error.message));
  }, [id]);

  useEffect(() => {
    if (!story) return undefined;
    const timer = setTimeout(() => { save("draft-quiet"); }, 1200);
    return () => clearTimeout(timer);
    // Autosave the latest story fields after typing pauses.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [story]);

  const update = (patch) => setStory((current) => ({ ...current, ...patch }));

  const save = async (mode = "draft") => {
    if (!story) return;
    setStatus("Saving…");
    const response = await fetch(`/api/admin/stories/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: story.title,
        dek: story.dek,
        label: story.label,
        author: story.author,
        slug: story.slug,
        card_title: story.card_title,
        body_markdown: story.body_markdown,
        cover_image_url: story.cover_image_url,
        cover_image_alt: story.cover_image_alt,
        share_image_url: story.share_image_url,
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { setStatus(data.message || "Could not save."); return; }
    if (mode === "publish" || mode === "unpublish") {
      const next = await fetch(`/api/admin/stories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode, published_on: story.published_on }),
      });
      const published = await next.json().catch(() => ({}));
      if (!next.ok) { setStatus(published.message || "Could not update."); return; }
      setStory(published);
      setStatus(published.status === "published" ? "Published" : "Draft");
      return;
    }
    setStatus(mode === "draft-quiet" ? "Saved" : "Draft saved");
  };

  const uploadCover = (field) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const form = new FormData();
      form.append("image", file);
      const response = await fetch("/api/admin/story-image", { method: "POST", body: form });
      const data = await response.json().catch(() => ({}));
      if (response.ok) update({ [field]: data.url });
    };
    input.click();
  };

  const remove = async () => {
    if (!window.confirm("Delete this story?")) return;
    const response = await fetch(`/api/admin/stories/${id}`, { method: "DELETE" });
    if (response.ok) navigate("/admin/editor");
  };

  if (!story) return <div className="story-shell"><p className="story-list">{status}</p></div>;

  return (
    <div className="story-shell">
      <header className="story-top">
        <Link to="/admin/editor">Stories</Link>
        <p>{status}</p>
        <div className="story-actions">
          <button type="button" onClick={() => setPreview(true)}>Preview</button>
          <button type="button" onClick={() => save("draft")}>Save draft</button>
          {story.status === "published"
            ? <button type="button" onClick={() => save("unpublish")}>Unpublish</button>
            : <button type="button" className="story-btn" onClick={() => save("publish")}>Publish</button>}
        </div>
      </header>
      <main className="story-edit">
        <input className="story-headline" value={story.title} placeholder="Headline" onChange={(event) => {
          const title = event.target.value;
          update({
            title,
            slug: slugTouched ? story.slug : storySlug(title),
            card_title: cardTouched ? story.card_title : title,
          });
        }} />
        <input className="story-dek" value={story.dek || ""} placeholder="Dek" onChange={(event) => update({ dek: event.target.value })} />
        <div className="story-meta">
          <label>Byline <input value={story.author || ""} onChange={(event) => update({ author: event.target.value })} /></label>
          <label>Slug <input value={story.slug || ""} onChange={(event) => { setSlugTouched(true); update({ slug: event.target.value }); }} /></label>
          <label>Label <input value={story.label || ""} onChange={(event) => update({ label: event.target.value })} /></label>
          <label>Card title <input value={story.card_title || ""} onChange={(event) => { setCardTouched(true); update({ card_title: event.target.value }); }} /></label>
        </div>
        <p className="story-help">Use section headers. Put each link on one key word.</p>
        <StoryCanvas story={story} onChange={(body_markdown) => update({ body_markdown })} />
        <section className="story-cover">
          <label>Card image alt <input value={story.cover_image_alt || ""} onChange={(event) => update({ cover_image_alt: event.target.value })} /></label>
          <button type="button" onClick={() => uploadCover("cover_image_url")}>Upload card image</button>
          {story.cover_image_url ? <img src={story.cover_image_url} alt={story.cover_image_alt || ""} /> : null}
          <button type="button" onClick={() => uploadCover("share_image_url")}>Upload share image</button>
          {story.share_image_url ? <img src={story.share_image_url} alt="" /> : null}
          <button type="button" className="story-delete" onClick={remove}>Delete story</button>
        </section>
      </main>
      {preview ? <Preview story={story} onClose={() => setPreview(false)} /> : null}
    </div>
  );
}

export default function StoryEditorApp() {
  const { id } = useParams();
  return <SignIn>{id ? <Editor id={id} /> : <StoryList />}</SignIn>;
}

import { useEffect, useState } from "react";
import "../site.css";
import { REPOSITORY_NAME, REPOSITORY_TAGLINE } from "../repository";
import { Footer, Header } from "../SiteChrome";
import { SubscribeButton } from "../newsletter/SubscribeDialog";
import NotesList from "../newsletter/NotesList";
import { NOTES, NOTES_HEADING } from "../newsletter/notes";

function notesFromStories(stories) {
  return stories.map((story) => ({
    title: story.cardTitle || story.title,
    preview: story.dek,
    href: `/blog/${story.slug}`,
    image: story.coverImage,
    imageAlt: story.coverAlt,
  }));
}

export default function BlogIndexPage() {
  const [notes, setNotes] = useState(NOTES);

  useEffect(() => {
    fetch("/api/blog/stories")
      .then(async (response) => {
        if (!response.ok) return;
        const stories = await response.json();
        if (Array.isArray(stories) && stories.length) setNotes(notesFromStories(stories));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="connect">
        <div className="wrap">
          <p className="label">{REPOSITORY_NAME}</p>
          <h1 className="h1">{NOTES_HEADING}</h1>
          <p className="lede">{REPOSITORY_TAGLINE} <SubscribeButton className="text-btn">Subscribe</SubscribeButton></p>
          <NotesList notes={notes} sortable />
        </div>
      </main>
      <Footer />
    </div>
  );
}

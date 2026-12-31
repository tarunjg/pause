import "../site.css";
import { REPOSITORY_NAME, REPOSITORY_TAGLINE } from "../repository";
import { Footer, Header } from "../SiteChrome";
import { SubscribeButton } from "../newsletter/SubscribeDialog";
import NotesList from "../newsletter/NotesList";
import { NOTES_HEADING } from "../newsletter/notes";

export default function BlogIndexPage() {
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="connect">
        <div className="wrap">
          <p className="label">{REPOSITORY_NAME}</p>
          <h1 className="h1">{NOTES_HEADING}</h1>
          <p className="lede">{REPOSITORY_TAGLINE} <SubscribeButton className="text-btn">Subscribe</SubscribeButton></p>
          <NotesList sortable />
        </div>
      </main>
      <Footer />
    </div>
  );
}

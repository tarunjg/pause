import { useEffect } from "react";
import "../site.css";
import { Footer, Header } from "../SiteChrome";
import IssueList from "../newsletter/IssueList";

export default function BlogIndexPage() {
  useEffect(() => { document.title = "Notes — Pause Lab"; }, []);
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="connect">
        <div className="wrap">
          <p className="label">Notes</p>
          <h1 className="h1">From the practice.</h1>
          <p className="lede">Each one also goes out by email. <a href="/newsletter">Subscribe to the newsletter</a></p>
          <IssueList empty="No notes yet. The first one is on its way." />
        </div>
      </main>
      <Footer />
    </div>
  );
}

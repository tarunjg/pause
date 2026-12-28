import { useEffect } from "react";
import "../site.css";
import { Footer, Header } from "../SiteChrome";
import IssueList from "./IssueList";
import SubscribeForm from "./SubscribeForm";

export default function NewsletterPage() {
  useEffect(() => { document.title = "The Pause newsletter — Pause Lab"; }, []);
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <section className="wrap letter">
          <div className="letter__copy">
            <img className="letter__crest" src="/brand/pause-lab-stacked-light-480.png" alt="Pause Lab" width="480" height="497" />
            <h1 className="h1">The Pause newsletter.</h1>
            <p className="lede">Neuroscience, stories from the leaders we train, and news of the book. Written by Tarun Galagali.</p>
            <SubscribeForm />
          </div>
          <img className="letter__art" src="/art/ink/pause-breath.jpg" alt="Pen drawing of a person breathing out, eyes closed." width="724" height="760" />
        </section>
        <section className="wrap archive" aria-labelledby="archive-title">
          <h2 className="h2" id="archive-title">Past issues</h2>
          <IssueList empty="The first issue is on its way. Subscribe and it will come to your inbox." />
        </section>
      </main>
      <Footer />
    </div>
  );
}

import { useEffect } from "react";
import "./site.css";
import { Footer, Header } from "./SiteChrome";
import InquireForm from "./InquireForm";

export default function ConnectPage() {
  useEffect(() => { document.title = "Inquire — Pause Lab leadership workshops"; }, []);
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="connect">
        <div className="wrap">
          <p className="label">Let’s connect</p>
          <h1 className="h1">We’d love to hear from you.</h1>
          <p className="lede">Whether you’re curious about The Wisdom Repository or want to bring a Pause Lab leadership workshop to your leaders, we’ll follow up.</p>
          <InquireForm tone="light" />
          <p className="note">Or write to <a href="mailto:hello@pauselab.org">hello@pauselab.org</a></p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

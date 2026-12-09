import { useEffect } from "react";
import "./site.css";
import { Footer, Header } from "./SiteChrome";
import InquireForm from "./InquireForm";

export default function ConnectPage() {
  useEffect(() => {
    document.title = "Inquire — Pause Lab";
  }, []);

  return (
    <div className="site">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" className="connect-main">
        <div className="wrap">
          <p className="label">Inquire</p>
          <h1 className="h1">Bring this to your leaders.</h1>
          <p className="lede">One hour, a half day, or a full day.</p>
          <div style={{ marginTop: 36 }}>
            <InquireForm tone="light" />
          </div>
          <p className="quiet" style={{ marginTop: 28 }}>
            Or write to <a href="mailto:hello@pauselab.org">hello@pauselab.org</a>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

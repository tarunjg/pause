import { useEffect } from "react";
import "./site.css";
import { Footer, Header } from "./SiteChrome";

// Prospects hold links to this path, so replace the file in place and keep its name.
const PDF = "/pause-lab-one-hour-session.pdf";
// Page one of the PDF as an image. Re-export it whenever the PDF changes.
const PREVIEW = "/art/one-hour-session.png";

// Phones and tablets show a framed PDF blank or stuck on its first screen, even
// where pdfViewerEnabled is true, so only desktop browsers get the viewer.
function canEmbedPdf() {
  return navigator.pdfViewerEnabled !== false
    && window.matchMedia("(min-width: 800px) and (hover: hover) and (pointer: fine)").matches;
}

export default function OverviewPage() {
  useEffect(() => { document.title = "Pause Lab — The One-Hour Session"; }, []);
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="wrap overview">
        <h1 className="h1">Pause Lab — The One-Hour Session</h1>
        <div className="btn-row">
          <a className="btn btn--blue" href={PDF} download>Download PDF</a>
          <a className="btn btn--blue-line" href={PDF} target="_blank" rel="noopener">Open PDF directly</a>
        </div>
        {canEmbedPdf() ? (
          <iframe className="overview__doc" src={`${PDF}#toolbar=0&navpanes=0&view=Fit`} title="The One-Hour Session (PDF)" />
        ) : (
          <a className="overview__doc" href={PDF} target="_blank" rel="noopener">
            <img src={PREVIEW} alt="Open The One-Hour Session PDF" width="1224" height="1584" />
          </a>
        )}
      </main>
      <Footer />
    </div>
  );
}

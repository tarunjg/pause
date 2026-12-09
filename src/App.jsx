import { useEffect } from "react";
import "./site.css";
import { Footer, Header, useReveal } from "./SiteChrome";
import InquireForm from "./InquireForm";
import Testimonials from "./Testimonials";

const LOGOS = [
  ["/logos/google.svg", "Google"],
  ["/logos/microsoft.svg", "Microsoft"],
  ["/logos/pendo.svg", "Pendo"],
  ["/logos/grow-therapy.svg", "Grow Therapy"],
];

const BEAM = [
  ["Breathe", "Your body", "breathe"],
  ["Engage", "Other people", "engage"],
  ["Accept", "What is here", "accept"],
  ["Metta", "The practice", "metta"],
];

function Mark({ kind }) {
  const common = { className: "beam__icon", viewBox: "0 0 40 40", fill: "none", stroke: "currentColor", strokeWidth: "1.25", "aria-hidden": true };
  if (kind === "breathe") return <svg {...common}><ellipse cx="20" cy="22" rx="8" ry="6" /><ellipse cx="20" cy="18" rx="13" ry="9" /></svg>;
  if (kind === "engage") return <svg {...common}><circle cx="12" cy="22" r="3.5" /><circle cx="28" cy="16" r="3.5" /><path d="M15 21 C20 14 22 24 25 17" /></svg>;
  if (kind === "accept") return <svg {...common}><path d="M6 26 C14 22 26 22 34 26" /><circle cx="20" cy="15" r="4" /></svg>;
  return <svg {...common}><circle cx="20" cy="20" r="3" /><path d="M20 8c2 4 2 6 0 8M20 32c-2-4-2-6 0-8M8 20c4-2 6-2 8 0M32 20c-4 2-6 2-8 0" /></svg>;
}

function Logos() {
  return (
    <div className="marquee">
      <p className="label">Trusted by teams at</p>
      <div className="marquee__viewport">
        <div className="marquee__track">
          <div className="marquee__group">
            {LOGOS.map(([src, alt]) => <img key={alt} src={src} alt={alt} />)}
          </div>
          <div className="marquee__group" aria-hidden="true">
            {LOGOS.map(([src, alt]) => <img key={`${alt}-2`} src={src} alt="" />)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PauseLab() {
  useReveal();
  useEffect(() => { document.title = "Pause Lab — Better leaders start with a pause"; }, []);

  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <section className="hero">
          <div className="wrap hero__grid">
            <div>
              <p className="label">Leadership, grounded in neuroscience</p>
              <h1 className="h1">Better leaders start with a pause.</h1>
              <p className="lede">Pause Lab helps every leader build the self-awareness, emotional regulation, and interpersonal skills they need to lead.</p>
              <div className="btn-row">
                <a className="btn btn--fill" href="#inquire">Inquire</a>
                <a className="btn btn--line" href="#practice">The practice</a>
              </div>
            </div>
            <img className="hero__photo" src="/michael.jpg" alt="Dr. Michael Platt" width="900" height="612" />
          </div>
        </section>

        <Logos />

        <section className="section" id="practice">
          <div className="wrap reveal">
            <p className="label">The practice</p>
            <h2 className="h2">BEAM</h2>
            <ol className="beam__list">
              {BEAM.map(([word, line, kind]) => (
                <li key={word} className="beam__item">
                  <Mark kind={kind} />
                  <div>
                    <h3 className="beam__word">{word}</h3>
                    <p className="beam__line">{line}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section section--sand">
          <div className="wrap reveal">
            <p className="label">How it builds</p>
            <h2 className="h2">From the self, outward.</h2>
            <p className="lede">Self-regulation, then interpersonal skill, team dynamics, and the organization. Each layer builds on the last.</p>
          </div>
        </section>

        <section className="section" id="trainings">
          <div className="wrap reveal">
            <p className="label">Trainings</p>
            <h2 className="h2">One hour. A half day. A full day.</h2>
            <ol className="offer">
              <li><span className="offer__time">1 hour</span><span className="offer__name">A session</span></li>
              <li><span className="offer__time">3 hours</span><span className="offer__name">Half a day</span></li>
              <li><span className="offer__time">6 hours</span><span className="offer__name">A full day</span></li>
            </ol>
            <p className="note">Virtual or in person.</p>
          </div>
        </section>

        <section className="section section--sand">
          <div className="wrap reveal">
            <p className="label">A Boston College study</p>
            <div className="proof">
              <div>
                <p className="proof__num">54%</p>
                <p>more likely to recommend their manager</p>
              </div>
              <div>
                <p className="proof__num">19%</p>
                <p>lower attrition</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap reveal">
            <p className="label">From leaders</p>
            <Testimonials />
          </div>
        </section>

        <section className="section section--sand">
          <div className="wrap reveal">
            <p className="label">In the classroom</p>
            <div className="class">
              <article>
                <a href="https://newsroom.haas.berkeley.edu/new-program-gives-undergrads-space-to-develop-resilience/" target="_blank" rel="noopener noreferrer">
                  Berkeley Haas<span className="sr-only"> (opens in a new tab)</span>
                </a>
                <blockquote>
                  <p>It is our role as a business school to help shape and inform inclusive, resilient, effective leaders.</p>
                  <footer><cite>Emma Daftary, assistant dean</cite></footer>
                </blockquote>
              </article>
              <article>
                <a href="https://fisher.osu.edu/news/honors-program-building-resilient-leaders" target="_blank" rel="noopener noreferrer">
                  Fisher College of Business<span className="sr-only"> (opens in a new tab)</span>
                </a>
                <blockquote>
                  <p>Before, I was a little more reactive to my emotions, and now I’m more proactive about how I’m handling things that arise.</p>
                  <footer><cite>Lucy Scott, third-year student</cite></footer>
                </blockquote>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="book">
          <div className="wrap book reveal">
            <div className="cover" aria-hidden="true">
              <div>
                <svg className="cover__mark" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.4">
                  <circle cx="18" cy="18" r="12" /><circle cx="18" cy="18" r="2.5" fill="currentColor" stroke="none" />
                </svg>
                <p className="cover__title">PAUSE</p>
                <div className="cover__rule" />
                <p>Parasympathetic intelligence<br />for the modern leader</p>
              </div>
              <div>
                <p>Tarun Galagali<br />Michael Platt, PhD</p>
                <p className="cover__year">2027</p>
              </div>
            </div>
            <div>
              <p className="label">The book</p>
              <h2 className="h2">Coming 2027.</h2>
              <p className="lede">PAUSE, from Basic Books and Hachette. Co-written with Dr. Michael Platt, who directs the Wharton Neuroscience Initiative at Penn.</p>
              <p className="discovery">When leaders regulate their own nervous systems, their teams’ physiology literally synchronizes with theirs. Heart rates align. Brain activity coordinates. Trust deepens.</p>
              <ul className="people">
                <li>
                  <img src="/tarun.jpg" alt="Tarun Galagali" width="300" height="300" />
                  <div><strong>Tarun Galagali</strong><span>Founder</span></div>
                </li>
                <li>
                  <img src="/michael.jpg" alt="" width="900" height="612" />
                  <div><strong>Dr. Michael Platt</strong><span>Wharton Neuroscience Initiative</span></div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section section--sand">
          <div className="wrap reveal">
            <blockquote className="pull">
              The more AI can do, the more important it becomes for humans to develop the one capacity AI does not have: the ability to pause, regulate, and lead from wisdom rather than reactivity.
            </blockquote>
            <p>From <em>Pause</em></p>
          </div>
        </section>

        <section className="section inquire-band" id="inquire">
          <div className="wrap">
            <p className="label">Let’s connect</p>
            <h2 className="h2">We’d love to hear from you.</h2>
            <p className="lede">Whether you’re curious about the newsletter or want to bring the Power of Pause workshop to your leaders, we’ll follow up.</p>
            <InquireForm />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

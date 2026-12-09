import { useEffect } from "react";
import "./site.css";
import { Footer, Header } from "./SiteChrome";
import InquireForm from "./InquireForm";
import Testimonials from "./Testimonials";

const BEAM = [
  {
    word: "Breathe",
    line: "The body",
    icon: (
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="6" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="18" cy="18" r="13" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    word: "Engage",
    line: "Other people",
    icon: (
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="9" cy="18" r="4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="27" cy="18" r="4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M13 18 H23" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    word: "Accept",
    line: "What is here",
    icon: (
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <path d="M6 24 H30" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="18" cy="14" r="5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    word: "Metta",
    line: "The practice",
    icon: (
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M18 6 V10 M18 26 V30 M6 18 H10 M26 18 H30" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
];

const LAYERS = ["Self-regulation", "Interpersonal skill", "Team dynamics", "The organization"];

const OFFERINGS = [
  { time: "1 hour", name: "Session", step: 1 },
  { time: "3 hours", name: "Half day", step: 2 },
  { time: "6 hours", name: "Full day", step: 3 },
];

export default function PauseLab() {
  useEffect(() => {
    document.title = "Pause Lab — When leaders steady themselves";
  }, []);

  return (
    <div className="site">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <section className="hero">
          <div className="wrap hero__grid">
            <div>
              <p className="label">For leaders at every level</p>
              <hr className="rule" />
              <h1 className="h1">When leaders steady themselves, their teams steady with them.</h1>
              <p className="lede">The practice behind the book PAUSE.</p>
              <div className="btn-row">
                <a className="btn btn--sage" href="#inquire">
                  Inquire
                </a>
                <a className="btn btn--ghost" href="#practice">
                  The practice
                </a>
              </div>
            </div>
            <div className="hero__mark" aria-hidden="true">
              <svg viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="78" fill="none" stroke="currentColor" strokeWidth="1.25" />
                <circle cx="100" cy="100" r="46" fill="none" stroke="currentColor" strokeWidth="1.25" />
                <circle cx="100" cy="100" r="6" fill="currentColor" />
                <path d="M100 22 A78 78 0 0 1 171 71" fill="none" stroke="#7A6230" strokeWidth="1.75" />
              </svg>
            </div>
          </div>
        </section>

        <section className="trusted" aria-labelledby="trusted-label">
          <div className="wrap">
            <h2 id="trusted-label" className="label">
              Trusted by teams at
            </h2>
            <ul className="trusted__list">
              <li>
                <img src="/logos/google.svg" alt="Google" width="272" height="92" />
              </li>
              <li>
                <img src="/logos/microsoft.svg" alt="Microsoft" width="338" height="72" />
              </li>
              <li>
                <img src="/logos/pendo.svg" alt="Pendo" width="216" height="50" />
              </li>
              <li>
                <img src="/logos/grow-therapy.svg" alt="Grow Therapy" width="152" height="24" />
              </li>
            </ul>
          </div>
        </section>

        <section className="section" id="practice" aria-labelledby="practice-title">
          <div className="wrap">
            <p className="label">The practice</p>
            <h2 id="practice-title" className="h2">
              BEAM
            </h2>
            <ol className="beam__grid">
              {BEAM.map((item) => (
                <li key={item.word} className="beam__item">
                  <div className="beam__icon">{item.icon}</div>
                  <h3 className="beam__word">{item.word}</h3>
                  <p className="beam__line">{item.line}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section layers" aria-labelledby="layers-title">
          <div className="wrap">
            <p className="label">How it builds</p>
            <h2 id="layers-title" className="h2">
              From the self, outward.
            </h2>
            <ol className="layers__row">
              {LAYERS.map((name, index) => (
                <li key={name}>
                  <span className="layers__n">0{index + 1}</span>
                  <span className="layers__name">{name}</span>
                </li>
              ))}
            </ol>
            <p className="layers__note">Each layer builds on the last.</p>
          </div>
        </section>

        <section className="section" id="trainings" aria-labelledby="trainings-title">
          <div className="wrap">
            <p className="label">Trainings</p>
            <h2 id="trainings-title" className="h2">
              One hour. Half a day. A full day.
            </h2>
            <ol className="ladder">
              {OFFERINGS.map((item) => (
                <li key={item.time}>
                  <span className="ladder__bar" style={{ "--step": item.step }} />
                  <p className="ladder__time">{item.time}</p>
                  <p className="ladder__name">{item.name}</p>
                </li>
              ))}
            </ol>
            <p className="trainings__note">Virtual or in person.</p>
          </div>
        </section>

        <section className="section" aria-labelledby="study-title">
          <div className="wrap">
            <h2 id="study-title" className="label">
              Boston College study
            </h2>
            <div className="study__grid">
              <div>
                <p className="study__num">54%</p>
                <p className="study__cap">more likely to recommend their manager</p>
              </div>
              <div>
                <p className="study__num">19%</p>
                <p className="study__cap">lower attrition</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }} aria-labelledby="leaders-title">
          <div className="wrap">
            <h2 id="leaders-title" className="label">
              From leaders
            </h2>
            <figure className="shift">
              <p className="shift__nums" aria-hidden="true">
                <span>10</span>
                <span className="shift__arrow">→</span>
                <span>4</span>
              </p>
              <blockquote>
                <p>Every session I attend with Pause Lab moves me from a stress level of 10 to a stress level of 4.</p>
                <footer>
                  <cite>Cat Miller, Chief Technical Officer</cite>
                </footer>
              </blockquote>
            </figure>
            <Testimonials />
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }} aria-labelledby="classroom-title">
          <div className="wrap">
            <h2 id="classroom-title" className="label">
              In the classroom
            </h2>
            <div className="classroom__grid">
              <article>
                <a
                  className="classroom__school"
                  href="https://newsroom.haas.berkeley.edu/new-program-gives-undergrads-space-to-develop-resilience/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Berkeley Haas
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <blockquote>
                  <p>It is our role as a business school to help shape and inform inclusive, resilient, effective leaders.</p>
                  <footer>
                    <cite>Emma Daftary, assistant dean</cite>
                  </footer>
                </blockquote>
              </article>
              <article>
                <a
                  className="classroom__school"
                  href="https://fisher.osu.edu/news/honors-program-building-resilient-leaders"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Fisher College of Business
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <blockquote>
                  <p>Before, I was a little more reactive to my emotions, and now I’m more proactive about how I’m handling things that arise.</p>
                  <footer>
                    <cite>Lucy Scott, third-year student</cite>
                  </footer>
                </blockquote>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="book" style={{ paddingTop: 0 }} aria-labelledby="book-title">
          <div className="wrap book__grid">
            <div className="cover" aria-hidden="true">
              <div>
                <svg className="cover__mark" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="18" cy="18" r="3" fill="currentColor" />
                </svg>
                <p className="cover__title">PAUSE</p>
                <div className="cover__rule" />
                <p className="cover__people">
                  Tarun Galagali
                  <br />
                  Michael Platt, PhD
                </p>
              </div>
              <div>
                <p className="cover__pub">Basic Books · Hachette</p>
                <p className="cover__year">2027</p>
              </div>
            </div>
            <div>
              <p className="label">The book</p>
              <h2 id="book-title" className="h2">
                PAUSE
              </h2>
              <p className="book__line">Basic Books and Hachette, 2027.</p>
              <p className="book__line">
                Co-written with Dr. Michael Platt, who directs the Wharton Neuroscience Initiative at Penn.
              </p>
              <ul className="authors">
                <li>
                  <img src="/tarun.jpg" alt="Tarun Galagali" width="300" height="300" />
                  <div>
                    <strong>Tarun Galagali</strong>
                    <span>Co-author</span>
                  </div>
                </li>
                <li>
                  <img src="/michael.jpg" alt="Dr. Michael Platt" width="900" height="612" />
                  <div>
                    <strong>Dr. Michael Platt</strong>
                    <span>Wharton Neuroscience Initiative</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="section inquire-band" id="inquire" aria-labelledby="inquire-title">
          <div className="wrap">
            <p className="label">Inquire</p>
            <h2 id="inquire-title" className="h2">
              Bring this to your leaders.
            </h2>
            <p className="inquire-band__intro">One hour, a half day, or a full day.</p>
            <InquireForm tone="dark" />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

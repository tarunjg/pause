import { useEffect, useRef, useState } from "react";
import "./site.css";
import { Footer, Header, useReveal } from "./SiteChrome";
import InquireForm from "./InquireForm";
import Testimonials from "./Testimonials";
import SubscribeForm from "./newsletter/SubscribeForm";

const LOGOS = [
  ["/logos/google.svg", "Google", "google"],
  ["/logos/microsoft.svg", "Microsoft", "microsoft"],
  ["/logos/pendo.svg", "Pendo", "pendo"],
  ["/logos/grow-therapy.svg", "Grow Therapy", "grow"],
  ["/logos/un.svg", "United Nations", "un"],
  ["/logos/pwc.svg", "PwC", "pwc"],
  ["/logos/hawks.svg", "Atlanta Hawks", "hawks"],
  ["/logos/wharton.svg", "Wharton", "wharton"],
  ["/logos/hbs.png", "Harvard Business School", "hbs"],
  ["/logos/nasa.svg", "NASA", "nasa"],
  ["/logos/deloitte.svg", "Deloitte", "deloitte"],
  ["/logos/kpmg.svg", "KPMG", "kpmg"],
  ["/logos/starbucks.svg", "Starbucks", "starbucks"],
  ["/logos/wef.svg", "World Economic Forum", "wef"],
  ["/logos/berkeley.svg", "UC Berkeley", "berkeley"],
  ["/logos/ohio-state.svg", "Ohio State", "ohio"],
  ["/logos/flatiron.svg", "Flatiron Health", "flatiron"],
];

const LEVELS = [
  {
    id: "self",
    beam: "Breathe · Metta",
    name: "Lead yourself",
    promise: "Steady the one you can control.",
    art: "/art/ink/lead-yourself.jpg",
    tools: [
      ["Box breathing", "4 seconds in, hold, out, hold."],
      ["Cyclic sigh", "Two quick inhales, one long exhale."],
      ["Name it", "Put a precise word on the feeling."],
      ["Inner coach", "Answer your inner critic the way a wise friend would."],
    ],
    research: [
      ["Five minutes of structured breathing a day was enough to slow breathing, reduce anxiety and improve mood.", "Balban et al., Cell Reports Medicine, 2023."],
      ["Naming an emotion quiets the brain’s threat alarm.", "Lieberman et al., Psychological Science, 2007."],
      ["Self-kindness doesn’t make you soft; it makes you try again.", "Breines & Chen, Personality and Social Psychology Bulletin, 2012."],
    ],
  },
  {
    id: "others",
    beam: "Engage",
    name: "Lead others",
    promise: "Let them borrow your calm.",
    art: "/art/ink/lead-others.jpg",
    tools: [
      ["Listen, play it back, ask", "Reflect what you heard before you respond."],
      ["Affirm more than you correct", "Make appreciation specific, credible and frequent."],
      ["Check the story", "Notice the story your brain made about someone."],
      ["Don’t lead alone", "Bring a real challenge to a peer-coaching circle."],
    ],
    research: [
      ["When people’s heartbeats fall into step in conversation, the group thinks better.", "Sharika, Thaikkandi, Nivedita & Platt, PNAS, 2024."],
      ["We feel criticism more than praise.", "Baumeister, Bratslavsky, Finkenauer & Vohs, Review of General Psychology, 2001."],
    ],
  },
  {
    id: "change",
    beam: "Accept",
    name: "Lead through change",
    promise: "Meet what is, then choose.",
    art: "/art/ink/lead-change.jpg",
    tools: [
      ["Second arrow", "Separate what happened from the story you add."],
      ["Circle of influence", "Sort what you can change from what you can’t."],
      ["Reality audit", "Ask the team what’s working and what isn’t."],
      ["Pre-mortem", "Imagine the plan failed. Name why before it launches."],
    ],
    research: [
      ["Learning to allow a feeling lowers the body’s stress response.", "Lindsay, Young, Smyth, Brown & Creswell, Psychoneuroendocrinology, 2018."],
      ["Under stress, people stay with a failing option for far too long.", "Lenow, Constantino, Daw & Phelps, Journal of Neuroscience, 2017."],
      ["Replaying a bad outcome doesn’t help; it makes solving the problem harder.", "Nolen-Hoeksema, Wisco & Lyubomirsky, Perspectives on Psychological Science, 2008."],
    ],
  },
];

const WORKSHOPS = [
  {
    time: "1 hour",
    name: "Managing Ourselves",
    includes: "Lead yourself.",
    walk: "Two breathing resets, a way to name emotions, the inner coach, and a “When I pause” commitment.",
    outcome: "A shared language for stress, and a reset leaders can use before the next meeting. Balban et al., 2023; Lieberman et al., 2007.",
  },
  {
    time: "3 hours",
    name: "Managing Ourselves & Others",
    includes: "The hour, and Lead others.",
    walk: "Everything above, plus listen, play it back, ask, and a hard conversation practiced in pairs.",
    outcome: "Better conversations, practiced, not just discussed. Sharika et al., PNAS, 2024; Baumeister et al., 2001.",
  },
  {
    time: "Full day",
    name: "Managing Ourselves, Others & the World Around Us",
    includes: "The half day, and Lead through change.",
    walk: "Everything above, plus the second arrow, the circle of influence, a reality audit, and a 30-day practice plan.",
    outcome: "Leaders who can steady themselves, their people and their team through change. Lindsay et al., 2018; Lenow et al., 2017.",
  },
];

function canHover() {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function Level({ level }) {
  const [pinned, setPinned] = useState(false);
  const [hot, setHot] = useState(false);
  const open = pinned || hot;
  const ref = useRef(null);
  const fromPointer = useRef(false);
  const panelId = `level-${level.id}`;
  return (
    <article
      ref={ref}
      className={open ? "level is-open" : "level"}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHot(true); }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        const current = document.activeElement;
        if (current?.matches(":focus-visible") && ref.current?.contains(current)) return;
        setHot(false);
      }}
    >
      <h3>
        <button
          type="button"
          className="level__btn"
          aria-expanded={open}
          aria-controls={panelId}
          onPointerDown={() => { fromPointer.current = true; }}
          onFocus={(event) => {
            if (fromPointer.current) { fromPointer.current = false; return; }
            if (event.currentTarget.matches(":focus-visible")) setHot(true);
          }}
          onBlur={() => setHot(false)}
          onClick={() => { if (!canHover()) setPinned((value) => !value); }}
        >
          <span className="level__mark">
            <img src={level.art} alt="" width="760" height="760" loading="lazy" decoding="async" />
          </span>
          <span className="level__text">
            <span className="beam-letters">{level.beam}</span>
            <span className="level__name">{level.name}</span>
            <span className="level__promise">{level.promise}</span>
          </span>
          <span className="level__plus" aria-hidden="true">{open ? "–" : "+"}</span>
        </button>
      </h3>
      <div className="level__panel" id={panelId} role="region" aria-label={level.name} aria-hidden={!open}>
        <div>
          <div className="level__copy">
            <div>
              <span className="kicker">Tools</span>
              <ul className="tools">
                {level.tools.map(([name, line]) => (
                  <li key={name}><strong>{name}.</strong> {line}</li>
                ))}
              </ul>
            </div>
            <div>
              <span className="kicker">Research</span>
              <div className="research">
                {level.research.map(([claim, cite]) => (
                  <p key={cite}>{claim} <cite>{cite}</cite></p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function Logos() {
  return (
    <div className="marquee">
      <p className="label">Where our work and research have shown up</p>
      <div className="marquee__viewport">
        <div className="marquee__track">
          <div className="marquee__group">
            {LOGOS.map(([src, alt, name]) => <img key={name} src={src} alt={alt} data-logo={name} />)}
          </div>
          <div className="marquee__group" aria-hidden="true">
            {LOGOS.map(([src, , name]) => <img key={`${name}-2`} src={src} alt="" data-logo={name} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PauseLab() {
  useReveal();
  useEffect(() => {
    document.title = "Pause Lab — Better leaders start with a pause";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) document.querySelector(".hero")?.classList.add("is-live");
  }, []);

  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <section className="hero">
          <div className="hero__inner">
            <div className="hero__copy">
              <p className="label">The neuroscience of leadership</p>
              <h1 className="h1"><span className="hero__line">Better leaders start</span><br />with a <em>pause.</em></h1>
              <p className="lede">Pause Lab brings neuroscience to leadership, helping leaders build the calm, judgment and presence that great teams follow.</p>
              <div className="btn-row">
                <a className="btn btn--fill" href="#inquire">Inquire</a>
                <a className="btn btn--line" href="#work">See the work</a>
              </div>
            </div>
            <img className="hero__art" src="/art/pause-figures.png" alt="Ink drawings of Dr. Michael Platt and Tarun Galagali" />
          </div>
        </section>

        <section className="section" id="science">
          <div className="wrap reveal">
            <h2 className="h2">The neuroscience of leadership.</h2>
            <div className="neuro">
              <article>
                <p className="neuro__n">01</p>
                <h3>Our nervous systems are wired for fear.</h3>
                <p>Under pressure, the brain’s threat response takes over before our thinking does. It narrows attention, shortens patience, and makes us react.</p>
                <img className="neuro__art" src="/art/ink/fear-brain.jpg" alt="Pen drawing of a brain in section." width="760" height="695" loading="lazy" decoding="async" />
              </article>
              <article>
                <p className="neuro__n">02</p>
                <h3>But we can learn to pause.</h3>
                <p>A deliberate pause switches on the parasympathetic system, the body’s calming side, so we can listen, choose and respond instead of react.</p>
                <img className="neuro__art" src="/art/ink/pause-breath.jpg" alt="Pen drawing of a person breathing out, eyes closed." width="724" height="760" loading="lazy" decoding="async" />
              </article>
              <article>
                <p className="neuro__n">03</p>
                <h3>Then we rebuild the capacity to lead.</h3>
                <p>Practiced over time, the pause becomes a capability. Clearer judgment, steadier presence, and teams that take their cues from a calm leader.</p>
                <img className="neuro__art" src="/art/ink/rebuild-oak.jpg" alt="Pen drawing of an oak sprig." width="537" height="760" loading="lazy" decoding="async" />
              </article>
            </div>
            <p className="neuro__note">The alarm is faster than the decision. A slow exhale is one way back.<br />Balban et al., Cell Reports Medicine, 2023.</p>
          </div>
        </section>

        <section className="section" id="work">
          <div className="wrap reveal">
            <p className="label">What we do</p>
            <h2 className="h2">Each one starts with you.</h2>
            <p className="lede">From you, to your team, to the institution.</p>
            <div className="levels">
              {LEVELS.map((level) => <Level key={level.id} level={level} />)}
            </div>
          </div>
        </section>

        <section className="section section--sand" id="workshops">
          <div className="wrap reveal">
            <p className="label">Workshops</p>
            <h2 className="h2">One hour. Three hours. A full day.</h2>
            <p className="lede">Each length includes the one before it. Virtual or in person.</p>
            <div className="workshops">
              {WORKSHOPS.map((item) => (
                <article key={item.time} className="workshop">
                  <h3>{item.time}</h3>
                  <p className="span">{item.name}</p>
                  <dl>
                    <div>
                      <dt>Includes</dt>
                      <dd>{item.includes}</dd>
                    </div>
                    <div>
                      <dt>Walk away with</dt>
                      <dd>{item.walk}</dd>
                    </div>
                    <div>
                      <dt>Outcome</dt>
                      <dd>{item.outcome}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--sand" id="proof">
          <div className="wrap reveal">
            <p className="label">From the programs</p>
            <Testimonials />
          </div>
          <Logos />
          <div className="wrap">
            <div className="proof">
              <div>
                <p className="proof__num">54%</p>
                <p>more likely to recommend their manager</p>
              </div>
              <div>
                <p className="proof__num">19%</p>
                <p>less likely to leave</p>
              </div>
            </div>
            <p className="study-line">After managers went through our program, their team members were 54% more likely to recommend their manager, and 19% less likely to leave. An evaluation by researchers at Boston College.</p>
          </div>
        </section>

        <section className="section" id="who">
          <div className="wrap reveal">
            <p className="label">Who we are</p>
            <div className="founders">
              <article className="founder">
                <div className="founder__frame">
                  <img className="founder__photo" src="/art/tarun-portrait.jpg" alt="Tarun Galagali" width="200" height="316" />
                </div>
                <h2 className="h2">Tarun Galagali</h2>
                <p className="cred__role">Founder, entrepreneur and product leader</p>
                <p>Tarun is a founder, entrepreneur and product leader who spent years powering through before learning to pause. He and Dr. Michael Platt are writing <em>PAUSE</em> together, forthcoming from Basic Books (Hachette). Coming 2028.</p>
              </article>
              <article className="founder">
                <div className="founder__frame">
                  <img className="founder__photo" src="/art/michael-portrait.jpg" alt="Dr. Michael Platt" width="640" height="569" />
                </div>
                <h2 className="h2">Dr. Michael Platt</h2>
                <p className="cred__role">Chief Science Officer</p>
                <p>Michael is a neuroscientist who directs the Wharton Neuroscience Initiative. He and Tarun are writing <em>PAUSE</em> together.</p>
              </article>
              <article className="founder">
                <div className="founder__frame">
                  <img className="founder__photo" src="/art/angeli-portrait.jpg" alt="Angeli Patel" width="660" height="960" />
                </div>
                <h2 className="h2">Angeli Patel, J.D.</h2>
                <p className="cred__role">Chief Strategy Officer</p>
                <p>Angeli is a lawyer who heads the Berkeley Center for Law and Business at UC Berkeley. She advises Pause Lab on strategy, institutional partnerships, and executive leadership programs across business and law.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="book-spread" id="book">
          <p className="book-spread__ghost" aria-hidden="true">PAUSE</p>
          <div className="wrap book-spread__layout reveal">
            <img className="book-spread__cover" src="/art/pause-announcement.jpg" alt="PAUSE, the book Tarun Galagali and Dr. Michael Platt are writing. Founder and CEO of Pause Lab, Tarun Galagali. Basic Books and Hachette. Coming 2028." />
            <div>
              <p className="label">We’re writing a book</p>
              <h2 className="h2">Coming 2028.</h2>
              <div className="book-spread__rule" />
              <blockquote className="pull">A pause can give the present more of a say.</blockquote>
              <p className="book-spread__credit">A book by Tarun Galagali &amp; Dr. Michael Platt · Basic Books (Hachette) · Coming 2028</p>
            </div>
          </div>
        </section>

        <section className="section section--sand" id="newsletter">
          <div className="wrap signup reveal">
            <div>
              <h2 className="h2">The Pause newsletter.</h2>
              <p className="lede">Neuroscience, stories from the leaders we train, and news of the book.</p>
              <p className="signup__archive"><a href="/newsletter">See the newsletter page</a></p>
            </div>
            <SubscribeForm />
          </div>
        </section>

        <section className="statement" id="statement">
          <p>The one job AI can’t do for you is regulating your nervous system.</p>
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

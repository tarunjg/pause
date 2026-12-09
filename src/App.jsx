import { useEffect, useRef, useState } from "react";
import "./site.css";
import { Footer, Header, useReveal } from "./SiteChrome";
import InquireForm from "./InquireForm";
import Testimonials from "./Testimonials";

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

function Ink({ children, box }) {
  return (
    <svg viewBox={box} fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

function FearInk() {
  return (
    <Ink box="0 0 200 150">
      <path d="M96 28C62 24 40 48 46 76 28 82 30 112 54 118 58 134 86 140 100 124 118 140 156 132 162 108 184 100 186 68 162 52 156 32 128 22 96 28Z" />
      <path d="M70 58C82 70 76 90 64 102" />
      <path d="M96 50C110 68 100 92 86 108" />
      <path d="M122 54C134 70 126 92 114 106" />
      <path d="M108 86C122 80 138 90 132 104 126 116 108 114 104 102 102 92 102 88 108 86" />
      <path d="M112 98h16M114 104h10" strokeWidth="0.6" />
      <path d="M52 96C40 100 40 118 56 122 68 124 72 110 62 104" />
      <path d="M46 108h18M48 114h14" strokeWidth="0.55" />
      <path d="M166 58l18-12-10 4 18-14" />
      <path d="M170 76l20-4-12 12 18 6" />
    </Ink>
  );
}

function PauseInk() {
  return (
    <Ink box="0 0 200 178">
      <path d="M18 30Q55 8 90 26T168 22" />
      <path d="M36 42Q60 28 84 40" strokeWidth="0.8" />
      <path d="M58 128 54 78Q54 58 70 58 86 58 84 80L78 128" />
      <path d="M84 132 82 70Q82 44 100 44 118 44 114 72L108 132" />
      <path d="M114 132 114 78Q116 54 132 54 148 54 146 80L138 132" />
      <path d="M144 128 150 92Q156 74 170 74 182 78 176 98L166 128" />
      <path d="M48 118Q22 124 20 146 24 162 50 154 62 146 54 128" />
      <path d="M52 118Q48 146 78 158 130 168 162 142 172 128 160 114" />
      <path d="M72 136h68M68 146h78M78 154h52" strokeWidth="0.6" />
    </Ink>
  );
}

function BranchInk() {
  return (
    <Ink box="0 0 200 180">
      <path d="M100 172C98 140 106 108 92 78 82 52 90 28 74 8" />
      <path d="M96 130 58 112" />
      <path d="M58 112C40 104 34 82 54 70 74 58 80 90 58 112" />
      <path d="M58 106 52 78" strokeWidth="0.7" />
      <path d="M48 96 64 90" strokeWidth="0.5" />
      <path d="M98 152 146 136" />
      <path d="M146 136C168 124 180 144 158 158 140 170 128 148 146 136" />
      <path d="M146 142 162 150" strokeWidth="0.7" />
      <path d="M90 72 132 48" />
      <path d="M132 48C154 32 170 46 152 64 136 78 120 60 132 48" />
      <path d="M134 54 152 58" strokeWidth="0.65" />
      <path d="M78 26 108 12" />
      <path d="M108 12C126 0 140 12 124 26 112 36 96 22 108 12" />
      <path d="M108 16 122 22" strokeWidth="0.6" />
    </Ink>
  );
}

function Mark({ id }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.25, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" };
  if (id === "self") {
    return (
      <svg viewBox="0 0 80 80" {...common}>
        <path d="M22 58 20 36Q20 26 28 26 36 26 34 38L32 58" />
        <path d="M34 60 34 30Q34 16 42 16 50 16 48 32L46 60" />
        <path d="M48 58 50 34Q52 24 58 24 64 26 62 38L58 58" />
        <path d="M16 52Q8 56 10 66 14 72 22 66" />
        <path d="M18 54Q16 66 30 70 52 74 58 62" />
        <path d="M26 62h22" strokeWidth="0.55" />
      </svg>
    );
  }
  if (id === "others") {
    return (
      <svg viewBox="0 0 120 78" {...common}>
        <g transform="translate(2 2) scale(0.62)">
          <path d="M40 10c8 1 13 8 12 16-1 9-8 13-13 13s-12-5-11-14c1-8 6-16 12-15z" />
          <path d="M33 24c4 2 7 2 10-1" />
          <path d="M34 40c-10 8-14 18-10 30h32c3-16-2-26-14-32" />
          <path d="M30 58h18" />
        </g>
        <g transform="translate(58 2) scale(0.62)">
          <path d="M40 10c8 1 13 8 12 16-1 9-8 13-13 13s-12-5-11-14c1-8 6-16 12-15z" />
          <path d="M33 24c4 2 7 2 10-1" />
          <path d="M34 40c-10 8-14 18-10 30h32c3-16-2-26-14-32" />
          <path d="M30 58h18" />
        </g>
        <path d="M48 36q12-6 24 0" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 140 70" {...common}>
      <path d="M6 46C28 46 40 22 64 20 88 18 100 36 134 30" />
      <path d="M6 58C30 58 44 34 66 32 90 30 102 46 134 40" />
      <ellipse cx="86" cy="16" rx="9" ry="5" />
      <path d="M80 16h12" strokeWidth="0.55" />
    </svg>
  );
}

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
          <span className="level__mark"><Mark id={level.id} /></span>
          <span>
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
                <div className="neuro__art"><FearInk /></div>
              </article>
              <article>
                <p className="neuro__n">02</p>
                <h3>But we can learn to pause.</h3>
                <p>A deliberate pause switches on the parasympathetic system, the body’s calming side, so we can listen, choose and respond instead of react.</p>
                <div className="neuro__art"><PauseInk /></div>
              </article>
              <article>
                <p className="neuro__n">03</p>
                <h3>Then we rebuild the capacity to lead.</h3>
                <p>Practiced over time, the pause becomes a capability. Clearer judgment, steadier presence, and teams that take their cues from a calm leader.</p>
                <div className="neuro__art"><BranchInk /></div>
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
              <article>
                <img className="founder__photo" src="/art/tarun-portrait.jpg" alt="Tarun Galagali" width="200" height="316" />
                <h2 className="h2">Tarun Galagali</h2>
                <p className="cred__role">Founder, entrepreneur and product leader</p>
                <p>Tarun is a founder, entrepreneur and product leader who spent years powering through before learning to pause. He and Dr. Michael Platt are writing <em>PAUSE</em> together, forthcoming from Basic Books (Hachette) in 2027.</p>
              </article>
              <article>
                <img className="founder__photo" src="/art/michael-portrait.jpg" alt="Dr. Michael Platt" width="640" height="569" />
                <h2 className="h2">Dr. Michael Platt</h2>
                <p className="cred__role">Chief Science Officer</p>
                <p>A neuroscientist who directs the Wharton Neuroscience Initiative. He and Tarun are writing <em>PAUSE</em> together.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="book-spread" id="book">
          <p className="book-spread__ghost" aria-hidden="true">PAUSE</p>
          <div className="wrap book-spread__layout reveal">
            <img className="book-spread__cover" src="/art/pause-announcement.jpg" alt="PAUSE, the book Tarun Galagali and Dr. Michael Platt are writing. Basic Books and Hachette, 2027." />
            <div>
              <p className="label">We’re writing a book</p>
              <h2 className="h2">Coming 2027.</h2>
              <div className="book-spread__rule" />
              <blockquote className="pull">A pause can give the present more of a say.</blockquote>
              <p className="book-spread__credit">A book by Tarun Galagali &amp; Dr. Michael Platt · Basic Books (Hachette) · 2027</p>
            </div>
          </div>
        </section>

        <section className="statement" id="statement">
          <p>The one job AI can’t replace is your nervous system.</p>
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

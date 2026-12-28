import { useEffect } from "react";
import "./site.css";
import { Footer, Header, useReveal } from "./SiteChrome";
import InquireForm from "./InquireForm";
import Testimonials from "./Testimonials";
import SubscribeForm from "./newsletter/SubscribeForm";
import { PyramidModel, SpotConflict, SpotNervous, SpotReorg } from "./WorkshopArt";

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

const WORKSHOPS = [
  {
    id: "lead-yourself",
    name: "Lead yourself",
    time: "1 hour",
    includes: "Regulate yourself first. The foundation.",
    from: "Reactive under pressure",
    to: "Steady and clear-headed",
    copy: [
      "This is the foundation. Under pressure the brain’s threat response fires first, narrowing attention and shortening patience. Leaders learn to stay steady and clear-headed.",
      "A slow exhale brings the body out of alarm. Naming the feeling quiets the threat response. Answering the inner critic as a wise friend would restores judgment. Practice uses the moments your leaders actually face.",
    ],
    cite: "Balban et al., Cell Reports Medicine, 2023; Lieberman et al., Psychological Science, 2007; Breines & Chen, 2012.",
    Spot: SpotNervous,
  },
  {
    id: "lead-others",
    name: "Lead others",
    time: "3 hours",
    includes: "Builds on Lead yourself.",
    from: "Tense or guarded conversations",
    to: "Listening, adapting, and feedback people can use",
    copy: [
      "Leaders keep regulating their own nervous system, then listen, adapt, and give feedback. Guarded conversations become ones where people feel heard.",
      "In conversation, physiology falls into step, so a calm listener steadies the other person. They play back what they heard, check the story the brain wrote, and make appreciation specific. The talks are the ones your teams are actually having.",
    ],
    cite: "Sharika, Thaikkandi, Nivedita & Platt, PNAS, 2024; Baumeister, Bratslavsky, Finkenauer & Vohs, 2001.",
    Spot: SpotConflict,
  },
  {
    id: "lead-through-change",
    alias: "accept",
    name: "Lead through change",
    time: "6 hours",
    includes: "Builds on Lead yourself and Lead others.",
    from: "Unsteady amid uncertainty and ambiguity",
    to: "Steady and clear when the ground keeps moving",
    copy: [
      "Uncertainty hijacks attention and pulls leaders off course. They learn to stay grounded enough to choose when the ground keeps moving.",
      "Allowing a hard feeling lowers the body’s stress response. They separate what happened from the story they add, sort what they can influence, and ask what is working. Scenarios follow the changes your organization is living through.",
    ],
    cite: "Lindsay, Young, Smyth, Brown & Creswell, 2018; Lenow, Constantino, Daw & Phelps, 2017; Nolen-Hoeksema, Wisco & Lyubomirsky, 2008.",
    Spot: SpotReorg,
  },
];

function Logos() {
  return (
    <div className="marquee">
      <p className="label">Where our work and research have shown up</p>
      <div className="marquee__viewport">
        <div className="marquee__track">
          <div className="marquee__group">
            {LOGOS.map(([src, alt, name]) => <img key={name} src={src} alt={alt} data-logo={name} loading="lazy" decoding="async" />)}
          </div>
          <div className="marquee__group" aria-hidden="true">
            {LOGOS.map(([src, , name]) => <img key={`${name}-2`} src={src} alt="" data-logo={name} loading="lazy" decoding="async" />)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PauseLab() {
  useReveal();
  useEffect(() => {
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
                <a className="btn btn--line" href="#workshops">See the work</a>
              </div>
            </div>
            <img className="hero__art" src="/art/pause-figures.png" alt="Ink drawings of Dr. Michael Platt and Tarun Galagali" width="620" height="360" fetchPriority="high" decoding="async" />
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

        <section className="section section--sand" id="workshops">
          <div className="wrap reveal">
            <p className="label">Workshops</p>
            <h2 className="h2">Lead yourself. Lead others. Lead through change.</h2>
            <p className="lede">Neuroscience powers the curriculum. Under pressure the threat response fires first; leaders learn to pause, regulate, and choose. Virtual or in person.</p>
            <p className="workshop-custom">The differentiator is customization of the content itself: your company’s real challenges, decisions, and culture.</p>
            <aside className="workshop-when" aria-labelledby="workshop-when-label">
              <p className="label" id="workshop-when-label">When teams bring us in</p>
              <p className="workshop-when__line">Most useful in moments of transition.</p>
              <ul className="workshop-when__list">
                <li>Reorgs &amp; AI shifts</li>
                <li>Post-M&amp;A integration</li>
                <li>Scaling the manager bench</li>
                <li>Strategy pivots</li>
              </ul>
            </aside>
            <PyramidModel />
            <div className="workshops">
              {WORKSHOPS.map((item) => (
                <article key={item.id} className="workshop" id={item.id}>
                  {item.alias ? <span id={item.alias} className="sr-only">{item.name}</span> : null}
                  <div className="workshop__head">
                    <h3>{item.name}</h3>
                    <p className="span">{item.time}</p>
                    <p className="workshop__includes">{item.includes}</p>
                    <item.Spot />
                  </div>
                  <div className="workshop__body">
                    <p className="workshop__shift">
                      <span><span className="workshop__shift-k">From</span> {item.from}</span>
                      <span className="workshop__arrow" aria-hidden="true">→</span>
                      <span><span className="workshop__shift-k">To</span> {item.to}</span>
                    </p>
                    {item.copy.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    <p className="workshop__cite">{item.cite}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--sand" id="proof">
          <div className="wrap reveal">
            <h2 className="label">From the programs</h2>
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
            <h2 className="label">Who we are</h2>
            <div className="founders">
              <article className="founder">
                <div className="founder__frame">
                  <img className="founder__photo" src="/art/tarun-portrait.jpg" alt="Tarun Galagali, CEO of Pause Lab" width="200" height="316" loading="lazy" decoding="async" />
                </div>
                <h3 className="founder__name">Tarun Galagali</h3>
                <p className="cred__role">CEO</p>
                <p>Tarun is an exited founder and commercial product leader who helped scale Google Workspace from zero to 5 million paying businesses and built Talkspace’s B2B enterprise engine through its 2021 IPO. He founded Mandala, bootstrapped it to $900K in revenue, and sold its AI product to Lattice in 2026. A Forbes contributor, he is co-authoring <em>PAUSE</em> (Basic Books, 2028) with Dr. Michael Platt.</p>
              </article>
              <article className="founder">
                <div className="founder__frame">
                  <img className="founder__photo" src="/art/michael-portrait.jpg" alt="Dr. Michael Platt, Chief Science Officer of Pause Lab" width="640" height="569" loading="lazy" decoding="async" />
                </div>
                <h3 className="founder__name">Dr. Michael Platt</h3>
                <p className="cred__role">Chief Science Officer</p>
                <p>Michael is Director of the Wharton Neuroscience Initiative and James S. Riepe University Professor at Penn, holding appointments across Wharton, Medicine, and Psychology. Author of <em>The Leader’s Brain</em> and over 300 articles, he pioneered neuroeconomics and advises global companies, NASA, and NFL and NBA teams on decision-making under pressure. He and Tarun are co-authoring <em>PAUSE</em> (Basic Books, 2028).</p>
              </article>
              <article className="founder">
                <div className="founder__frame">
                  <img className="founder__photo" src="/art/angeli-portrait.jpg" alt="Angeli Patel, Chief Strategy Officer of Pause Lab" width="660" height="960" loading="lazy" decoding="async" />
                </div>
                <h3 className="founder__name">Angeli Patel, J.D.</h3>
                <p className="cred__role">Chief Strategy Officer</p>
                <p>Angeli is Executive Director of the Berkeley Center for Law and Business at UC Berkeley Law, where she leads work on corporate strategy, governance, and AI. A practicing attorney formerly at Paul, Weiss and Jones Day, she previously advised the White House Office of Management and Budget, HHS, and the UN Global Compact. She leads strategy and institutional partnerships at Pause Lab.</p>
              </article>
              <article className="founder">
                <div className="founder__frame">
                  <img className="founder__photo" src="/art/brendan-portrait.jpg" alt="Dr. Brendan Chan, Head of Curriculum at Pause Lab" width="660" height="664" loading="lazy" decoding="async" />
                </div>
                <h3 className="founder__name">Dr. Brendan Chan</h3>
                <p className="cred__role">Head of Curriculum</p>
                <p>Brendan earned his Doctorate in Education Leadership from Harvard after nearly a decade on business and education teams at Google, where he served as Strategy Lead for global computer science education including CS First, reaching over 4 million students and 70,000 teachers worldwide. He began his career as a high school math teacher and leads curriculum design for Pause Lab’s leadership programs.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="book-spread" id="book">
          <p className="book-spread__ghost" aria-hidden="true">PAUSE</p>
          <div className="wrap book-spread__layout reveal">
            <img className="book-spread__cover" src="/art/pause-announcement.jpg" alt="PAUSE, the book Tarun Galagali and Dr. Michael Platt are writing. Basic Books and Hachette. Coming 2028." width="2100" height="2937" loading="lazy" decoding="async" />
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
            <p className="lede">Whether you’re curious about the newsletter or want to bring a Pause Lab leadership workshop to your leaders, we’ll follow up.</p>
            <InquireForm />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

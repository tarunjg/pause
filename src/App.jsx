import { useEffect } from "react";
import "./site.css";
import { Footer, Header, useReveal } from "./SiteChrome";
import InquireForm from "./InquireForm";
import Testimonials from "./Testimonials";
import SubscribeForm from "./newsletter/SubscribeForm";
import { REPOSITORY_NAME, REPOSITORY_TAGLINE } from "./repository";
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
    copy: "Under pressure the threat response fires first, narrowing attention. A slow exhale, naming the feeling, and answering the inner critic as a wise friend would restore judgment, practiced on the moments leaders actually face.",
    cite: "Balban et al., Cell Reports Medicine, 2023; Lieberman et al., Psychological Science, 2007; Breines & Chen, 2012.",
    Spot: SpotNervous,
  },
  {
    id: "lead-others",
    name: "Lead others",
    time: "3 hours",
    includes: "Builds on Lead yourself.",
    from: "Avoidant or tense conversations",
    to: "Deep connection and trust",
    copy: "Leaders keep regulating themselves, then listen, adapt, and give feedback. Physiology falls into step in conversation, so a calm listener steadies the other person. They play back what they heard, check the story, and make appreciation specific.",
    cite: "Sharika, Thaikkandi, Nivedita & Platt, PNAS, 2024; Baumeister, Bratslavsky, Finkenauer & Vohs, 2001.",
    Spot: SpotConflict,
  },
  {
    id: "lead-through-change",
    alias: "accept",
    name: "Lead through change",
    time: "6 hours",
    includes: "Builds on Lead yourself and Lead others.",
    from: "Unsteady amid uncertainty",
    to: "Calm and operating with high agency",
    copy: "Uncertainty hijacks attention. Allowing a hard feeling lowers the body’s stress response, so leaders separate what happened from the story they add, sort what they can influence, and ask what is working.",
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
            <a className="hero__repo" href="/newsletter">
              <img className="hero__repo-mark" src="/brand/pause-lab-stacked-light-480.png" alt="" width="480" height="497" />
              <p className="label">{REPOSITORY_NAME}</p>
              <p className="hero__repo-title">Stories, kept.</p>
              <p className="hero__repo-line">{REPOSITORY_TAGLINE}</p>
            </a>
          </div>
        </section>

        <section className="section" id="science">
          <div className="wrap reveal">
            <h2 className="h2">Why we exist</h2>
            <div className="neuro">
              <article>
                <p className="neuro__n">01</p>
                <h3>Our nervous systems are wired for fear.</h3>
                <p>Our fight-or-flight system is about 500 million years old. Under pressure, it moves before we think.</p>
                <img className="neuro__art" src="/art/ink/fear-brain.jpg" alt="Pen drawing of a brain in section." width="760" height="695" loading="lazy" decoding="async" />
              </article>
              <article>
                <p className="neuro__n">02</p>
                <h3>But even our ancient monkey minds can learn how to pause.</h3>
                <p>A slow exhale calms the body. In one study, five minutes a day lifted mood more than mindfulness meditation.</p>
                <img className="neuro__art" src="/art/ink/pause-breath.jpg" alt="Pen drawing of a person breathing out, eyes closed." width="724" height="760" loading="lazy" decoding="async" />
              </article>
              <article>
                <p className="neuro__n">03</p>
                <h3>Only when we do can we build the capacity to lead.</h3>
                <p>Teams take their cues from a calm leader. In Dr. Michael Platt’s research, groups whose heart rates synced were more likely to get it right.</p>
                <img className="neuro__art" src="/art/ink/rebuild-oak.jpg" alt="Pen drawing of an oak sprig." width="537" height="760" loading="lazy" decoding="async" />
              </article>
            </div>
            <p className="neuro__note"><span>Edens et al., Nature, 2024;</span> <span>Balban et al., Cell Reports Medicine, 2023;</span> <span>Sharika et al., PNAS, 2024.</span></p>
          </div>
        </section>

        <section className="section section--sand" id="workshops">
          <div className="wrap reveal">
            <p className="label">Workshops</p>
            <h2 className="h2">What we do</h2>
            <p className="lede workshops-intro">We host customized leadership workshops for organizations. They’re grounded in the neuroscience of the pause, and they’re built to drive culture change.</p>
            <p className="workshop-custom">Every engagement is built around your company’s real challenges, decisions, and culture — virtual or in person.</p>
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
                    <p>{item.copy}</p>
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
                  <img className="founder__photo" src="/art/tarun-portrait.jpg" alt="Tarun Galagali, Co-author of Pause: The Neuroscience of Leadership" width="200" height="316" loading="lazy" decoding="async" />
                </div>
                <h3 className="founder__name">Tarun Galagali</h3>
                <p className="cred__role cred__role--book">Co-author of Pause: The Neuroscience of Leadership</p>
                <p className="cred__byline">Co-author with Dr. Michael Platt</p>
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
              <h2 className="h2">{REPOSITORY_NAME}.</h2>
              <p className="lede">{REPOSITORY_TAGLINE}</p>
              <p className="signup__archive"><a href="/newsletter">See {REPOSITORY_NAME}</a></p>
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
            <p className="lede">Whether you’re curious about {REPOSITORY_NAME} or want to bring a Pause Lab leadership workshop to your leaders, we’ll follow up.</p>
            <InquireForm />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

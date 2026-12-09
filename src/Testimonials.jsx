import { useEffect, useState } from "react";

const QUOTES = [
  {
    name: "Bruce Gottlieb",
    role: "Chief Operating Officer",
    quote: "What makes Pause Lab special is that it's given us very practical, easy-to-integrate tools that are informed by values that we hold. It has helped make us a stronger and better community that attracts and retains talent, and in doing so, it helps us create stronger and better business outcomes.",
  },
  {
    name: "Cat Miller",
    role: "Chief Technical Officer",
    quote: "Every session I attend with Pause Lab moves me from a stress level of 10 to a stress level of 4.",
  },
  {
    name: "Irene Nunes",
    role: "VP of Regulatory Affairs",
    quote: "Pause Lab's Resilient Leadership program has been one of the most powerful interventions I've been exposed to in the workplace, changing how I work with my team and the people around me.",
  },
  {
    name: "Dwana Agosto",
    role: "Compliance Manager",
    quote: "Before Pause Lab, there would be many days where I'd be a stress ball getting off to work. But now as I go through my day I'm decompressing.",
  },
  {
    name: "Mike Pirone",
    role: "Sales Manager",
    quote: "Now I block off time throughout the day, I go for walks, I do deep breathing, I practice what I'm going to say. It brings a sense of calm when I go into conversations.",
  },
];

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [live, setLive] = useState("");
  const count = QUOTES.length;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => { if (media.matches) setPaused(true); };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (paused || hover) return undefined;
    const id = window.setInterval(() => setIndex((current) => (current + 1) % count), 7000);
    return () => window.clearInterval(id);
  }, [paused, hover, index, count]);

  const go = (next, manual) => {
    const wrapped = (next + count) % count;
    setIndex(wrapped);
    if (manual) {
      const item = QUOTES[wrapped];
      setLive(`${item.name}, ${item.role}. ${item.quote}`);
    }
  };

  return (
    <div
      className="quotes"
      role="region"
      aria-roledescription="carousel"
      aria-label="From leaders"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") { event.preventDefault(); go(index + 1, true); }
        if (event.key === "ArrowLeft") { event.preventDefault(); go(index - 1, true); }
      }}
    >
      <div className="quotes__viewport">
        {QUOTES.map((item, itemIndex) => {
          const active = itemIndex === index;
          return (
            <blockquote key={item.name} className={`quotes__slide${active ? " is-on" : ""}`} aria-hidden={!active} {...(active ? {} : { inert: "" })}>
              <p>{item.quote}</p>
              <footer>
                <cite>
                  <span className="quotes__name">{item.name}</span>
                  {item.role}
                </cite>
              </footer>
            </blockquote>
          );
        })}
      </div>
      <div className="sr-only" aria-live="polite">{live}</div>
      <div className="quotes__controls">
        <button type="button" aria-label="Previous testimonial" onClick={() => go(index - 1, true)}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 L5 8 L10 13" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
        </button>
        <button type="button" aria-label="Next testimonial" onClick={() => go(index + 1, true)}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3 L11 8 L6 13" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
        </button>
        <button type="button" aria-pressed={paused} aria-label={paused ? "Play testimonials" : "Pause testimonials"} onClick={() => setPaused((value) => !value)}>
          {paused ? (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5 L10 6 L3 10.5 Z" fill="currentColor" /></svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="2.2" height="9" fill="currentColor" /><rect x="7.8" y="1.5" width="2.2" height="9" fill="currentColor" /></svg>
          )}
        </button>
        {QUOTES.map((item, itemIndex) => (
          <button key={item.name} type="button" className="quotes__dot" aria-label={`Show ${item.name}`} aria-current={itemIndex === index ? "true" : undefined} onClick={() => go(itemIndex, true)}>
            <span />
          </button>
        ))}
      </div>
    </div>
  );
}

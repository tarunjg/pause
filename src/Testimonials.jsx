import { useEffect, useState } from "react";

const QUOTES = [
  {
    name: "Bruce Gottlieb",
    role: "Chief Operating Officer",
    quote:
      "What makes Pause Lab special is that it's given us very practical, easy-to-integrate tools that are informed by values that we hold. It has helped make us a stronger and better community that attracts and retains talent, and in doing so, it helps us create stronger and better business outcomes.",
  },
  {
    name: "Cat Miller",
    role: "Chief Technical Officer",
    quote:
      "Unlike other management programs I've been a part of, which can feel more like data dumps, Pause Lab is an experience. It's given me a safe space for me and my peers to introspect, learn and connect.",
  },
  {
    name: "Irene Nunes",
    role: "VP of Regulatory Affairs",
    quote:
      "Pause Lab's Resilient Leadership program has been one of the most powerful interventions I've been exposed to in the workplace, changing how I work with my team and the people around me. Every manager or leader in the workplace would benefit from what Pause Lab has to offer.",
  },
  {
    name: "Dwana Agosto",
    role: "Compliance Manager",
    quote:
      "Before Pause Lab, there would be many days where I'd be a stress ball getting off to work. But now as I go through my day I'm decompressing.",
  },
  {
    name: "Mike Pirone",
    role: "Sales Manager",
    quote:
      "Now I block off time throughout the day, I go for walks, I do deep breathing, I practice what I'm going to say. It brings a sense of calm when I go into conversations.",
  },
];

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return reduced;
}

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const reduced = usePrefersReducedMotion();
  const count = QUOTES.length;

  useEffect(() => {
    if (reduced) setUserPaused(true);
  }, [reduced]);

  useEffect(() => {
    if (userPaused || hovered || reduced) return undefined;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, 8000);
    return () => window.clearInterval(id);
  }, [userPaused, hovered, reduced, index, count]);

  const go = (next, manual) => {
    const wrapped = (next + count) % count;
    setIndex(wrapped);
    if (manual) {
      const item = QUOTES[wrapped];
      setAnnouncement(`${item.name}, ${item.role}. ${item.quote}`);
    }
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1, true);
    }
  };

  return (
    <div
      className="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Testimonials"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={onKeyDown}
    >
      <div className="carousel__viewport">
        {QUOTES.map((item, itemIndex) => {
          const active = itemIndex === index;
          return (
            <blockquote
              key={item.name}
              className={`carousel__slide${active ? " is-active" : ""}`}
              aria-hidden={!active}
              {...(active ? {} : { inert: "" })}
            >
              <p>{item.quote}</p>
              <footer>
                <cite>
                  <span className="carousel__name">{item.name}</span>
                  <span className="carousel__role">{item.role}</span>
                </cite>
              </footer>
            </blockquote>
          );
        })}
      </div>
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>
      <div className="carousel__controls">
        <button type="button" className="carousel__arrow" aria-label="Previous testimonial" onClick={() => go(index - 1, true)}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M11 4 L6 9 L11 14" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        <button type="button" className="carousel__arrow" aria-label="Next testimonial" onClick={() => go(index + 1, true)}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M7 4 L12 9 L7 14" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
        <button
          type="button"
          className="carousel__pause"
          aria-pressed={userPaused}
          aria-label={userPaused ? "Play testimonials" : "Pause testimonials"}
          onClick={() => setUserPaused((value) => !value)}
        >
          {userPaused ? (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M4 2 L12 7 L4 12 Z" fill="currentColor" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <rect x="3" y="2" width="2.4" height="10" fill="currentColor" />
              <rect x="8.6" y="2" width="2.4" height="10" fill="currentColor" />
            </svg>
          )}
        </button>
        <div className="carousel__dots">
          {QUOTES.map((item, itemIndex) => (
            <button
              key={item.name}
              type="button"
              className="carousel__dot"
              aria-label={`Show testimonial from ${item.name}`}
              aria-current={itemIndex === index ? "true" : undefined}
              onClick={() => go(itemIndex, true)}
            >
              <span />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

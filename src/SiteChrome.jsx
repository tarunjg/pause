import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { REPOSITORY_NAME } from "./repository";
import { SubscribeButton } from "./newsletter/SubscribeDialog";
import { applyPageSeo } from "./seo";

const LINKS = [
  ["workshops", "The work"],
  ["book", "The book"],
];

export function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const href = (id) => (pathname === "/" ? `#${id}` : `/#${id}`);

  useEffect(() => { applyPageSeo(pathname); }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`header${scrolled ? " header--scrolled" : ""}`}>
      <div className="header__bar">
        <a className="logo" href="/">
          <img src="/brand/pause-lab-horizontal-light-720.png" alt="Pause Lab" width="720" height="174" />
        </a>
        <nav className="nav" aria-label="Primary">
          {LINKS.map(([id, label]) => (
            <a key={id} href={href(id)}>{label}</a>
          ))}
          <a href="/blog" aria-current={pathname === "/blog" || pathname.startsWith("/blog/") ? "page" : undefined}>{REPOSITORY_NAME}</a>
          <SubscribeButton className="btn" />
          <a className="btn btn--fill" href={href("inquire")}>Inquire</a>
        </nav>
        <button
          type="button"
          className={`menu-btn${open ? " menu-btn--open" : ""}`}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span /><span /><span />
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </button>
      </div>
      <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile" hidden={!open}>
        {LINKS.map(([id, label]) => (
          <a key={id} href={href(id)} onClick={() => setOpen(false)}>{label}</a>
        ))}
        <a href="/blog" onClick={() => setOpen(false)}>{REPOSITORY_NAME}</a>
        <SubscribeButton className="btn" />
        <a href={href("inquire")} onClick={() => setOpen(false)}>Inquire</a>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__inner">
        <a className="logo logo--small" href="/">
          <img src="/brand/pause-lab-horizontal-light-720.png" alt="Pause Lab" width="720" height="174" />
        </a>
        <a href="mailto:hello@pauselab.org">hello@pauselab.org</a>
        <a href="/blog">{REPOSITORY_NAME}</a>
        <span>© {new Date().getFullYear()} Pause Lab LLC</span>
      </div>
    </footer>
  );
}

export function useReveal() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") return undefined;

    const nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return undefined;

    document.documentElement.classList.add("can-reveal");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          entry.target.classList.remove("reveal--wait");
          observer.unobserve(entry.target);
          return;
        }
        if (!entry.target.classList.contains("is-in")) entry.target.classList.add("reveal--wait");
      });
    }, { threshold: 0.08, rootMargin: "32px 0px" });

    nodes.forEach((node) => observer.observe(node));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("can-reveal");
    };
  }, []);
}

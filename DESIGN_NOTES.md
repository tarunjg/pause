# Design notes

The public site is a short, quiet page for leaders at every level. It keeps the warm paper ground, a serif display face, and a sans for everything else. The accent moves from the old terracotta to Pause Lab sage. Gold is a hairline, the book year, and the arrow in one quote.

## What we borrowed

Studied in April–December 2026, from the live pages:

1. **Calm** ([calm.com](https://www.calm.com/)) — One short line per idea (“Stress less.” “Sleep more.”). A circle stands in for the breath. We used that for the hero sentence and the pause mark. We did not take photography, testimonials we don’t have, or a long FAQ.

2. **Calm Health** ([calm.com/business](https://www.calm.com/business)) — Proof is a large numeral with a one-line caption. The Boston College figures are set that way: 54% and 19%, not a paragraph.

3. **Headspace for organizations** ([headspace.com/work](https://www.headspace.com/work)) — One request at the end, outcomes before a product essay. We kept a single inquire action and no pricing. We did not take logo walls of unnamed clients, or the long member story.

4. **Linear** ([linear.app](https://linear.app/)) — One idea per band, a small label, wide margins, almost no body copy. Section labels and the refusal to explain BEAM in paragraphs come from here.

5. **Stripe Press** ([press.stripe.com](https://press.stripe.com/)) — The book is an object. Publisher, year, and authors replace a synopsis. The cover is typographic: PAUSE, Basic Books · Hachette, 2027.

6. **BetterUp** ([betterup.com](https://www.betterup.com/)) — A thesis, then a small set of named ideas, then measured results. That is the page order: thesis, BEAM, the outward path, the three trainings, then the study.

7. **Oura** ([ouraring.com](https://ouraring.com/)) — A headline short enough to say aloud, and metal used as a glint. Gold is the 48px rule, the year, and one arrow.

8. **Potential Project** ([potentialproject.com](https://www.potentialproject.com/)) — Leadership as a few named human capacities, not a curriculum essay. BEAM and the four layers (self-regulation, interpersonal skill, team dynamics, the organization) are names only. “Each layer builds on the last” is the line already on the site.

Type stays in the existing direction: Instrument Serif for headings, Satoshi for text, with Inter behind it if Satoshi does not load. The old page asked Google Fonts for Satoshi, which is not on Google Fonts, so the sans often never arrived. It is loaded from Fontshare now.

No entrance animations. The only motion is the testimonial fade, and it stops for `prefers-reduced-motion`.

## BEAM labels

The previous site defined BEAM as Breathe (your body), Engage (others), Adapt (decisions), and Metta (the practice itself). The brief renames the third move Accept. The four lines on the page are labels, not new claims: The body. Other people. What is here. The practice.

## Social proof

**Study.** Only the two Boston College figures named for the page: team members were 54% more likely to recommend their manager, and attrition fell 19%. NPS 81 is on the old page and was left off so the study stays those two numbers. Percentages quoted inside the Haas article (88 / 94 / 100) were also left off. They were not part of the figures Tarun asked to show.

**10 → 4.** Cat Miller’s sentence is set as numerals plus her exact words: “Every session I attend with Pause Lab moves me from a stress level of 10 to a stress level of 4.” The numerals are `aria-hidden` because the sentence already says them. This is separate from the Boston College block so it does not read as a study result.

**Carousel.** Five voices, name and role only, no company. Auto-advances every 8 seconds, pauses on hover and on keyboard focus inside the control, and has previous, next, dots, and a pause button. Reduced motion starts paused. Copy is trimmed to one or two sentences already in Tarun’s text. Nothing was added. Cat’s carousel slide uses her other two sentences so the 10 → 4 line is not repeated.

- Bruce Gottlieb, Chief Operating Officer — the two sentences beginning “What makes Pause Lab special…”
- Cat Miller, Chief Technical Officer — “Unlike other management programs…” and “It’s given me a safe space…”
- Irene Nunes, VP of Regulatory Affairs — both sentences he sent. “at Flatiron Health” is not shown.
- Dwana Agosto, Compliance Manager — the before/after pair, “Before Pause Lab…” and “But now…”
- Mike Pirone, Sales Manager — “Now I block off time…” and “It brings a sense of calm…”

The LinkedIn post was not used.

**In the classroom.** School names, not wordmarks. We don’t have a license to redraw Berkeley or Ohio State marks, and type is quieter. Each name links to the article.

- Berkeley Haas, Emma Daftary, assistant dean: “It is our role as a business school to help shape and inform inclusive, resilient, effective leaders.”
- Fisher College of Business, Lucy Scott, third-year student: “Before, I was a little more reactive to my emotions, and now I’m more proactive about how I’m handling things that arise.”

Articles mention a former company name. The site does not.

## Logo strip

“Trusted by teams at” uses four official marks, in the order Tarun named, and no others. Files are unmodified. A CSS grayscale filter and 72% opacity quiet them on the paper. Pendo is their published one-color charcoal lockup, shown at 112px wide so it stays above their 100px digital minimum.

| Mark | Source |
| --- | --- |
| Google | Wikimedia Commons, [File:Google 2015 logo.svg](https://commons.wikimedia.org/wiki/File:Google_2015_logo.svg), served from `https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg` |
| Microsoft | Wikimedia Commons, [File:Microsoft logo (2012).svg](https://commons.wikimedia.org/wiki/File:Microsoft_logo_(2012).svg), served from `https://upload.wikimedia.org/wikipedia/commons/9/96/Microsoft_logo_%282012%29.svg` |
| Pendo | Secondary charcoal horizontal lockup on [Pendo’s logo guide](https://www.pendo.io/brand-guide/logo/), SVG asset `83221af5882b4e899c4e68c04a4da9ae` on `cdn.builder.io` (the file the guide labels “Secondary charcoal”) |
| Grow Therapy | SVG hosted by Grow Therapy at `https://onboarding.growtherapy.com/hubfs/logo-grow-hubspot.svg` |

Google appears only as this mark. It is not in anyone’s biography.

## What left the page

Founder résumés, the old client-name sentence, and the previous book announcement image. That image named a former company, so `public/pause-book.jpeg` is now a typographic cover. The previous file remains in git history. Portraits of Tarun Galagali and Dr. Michael Platt stay, small, with a role line rather than a biography.

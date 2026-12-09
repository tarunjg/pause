# Design research

Tarun’s brief is the direction: an editorial blend of Anthropic, Atria, and Kinfolk. Quiet luxury and humanistic technology. Not a conventional startup page. The other five sites are studied for one discipline each. The existing Pause Lab site supplies the copy and the photographs.

Screenshots below are the live pages on 9 December 2026, at 1440 and 375, plus one scroll where the second frame shows social proof or the next composition.

## Anthropic

Intellectual, warm, and almost severe. The page is cream (`#faf9f5` measured), the type is near-black, and the first screen is one long sentence in a large serif. Navigation is a few pills. The picture sits under the sentence, full width, with a wide margin.

![Anthropic desktop](design-research/anthropic-1440.jpg)

![Anthropic mobile](design-research/anthropic-375.jpg)

On a phone the same sentence stacks, the picture follows, and the menu is a single control. Nothing is squeezed into columns.

**Used here.** The opening is one sentence. The ground is warm ivory, not white. Mobile is the same composition, stacked.

## Atria

This is the closest relative. A deep olive serif (`#344740` measured) on a warm gray-ivory (`#ebe9e7`). One tactile photograph does the work of a paragraph. The headline is large, left-aligned, and given room. The button is a quiet outline, not a shout.

![Atria desktop](design-research/atria-1440.jpg)

![Atria mobile](design-research/atria-375.jpg)

On a phone the headline comes first, then the object, then full-width actions. The olive is clear, not a washed sage.

**Used here.** Olive for headlines and the closing band. The hero is type on ivory, and the portraits sit later, with the book. Earth, not terracotta and not gold.

## Kinfolk

Editorial minimalism. A serif title, a single image treated as an object, and a field of empty space. Black on warm white. Almost no interface.

![Kinfolk desktop](design-research/kinfolk-1440.jpg)

![Kinfolk mobile](design-research/kinfolk-375.jpg)

**Used here.** The book is an object in a wide margin. The pull quote is set like a title, centered, with nothing around it. Photographs are square-cropped and unadorned.

## The others, and the one idea taken from each

### MERSI

[mersi-architecture.com](https://www.mersi-architecture.com/), the July 2026 redesign by FLOT NOIR. The Codrops essay describes it as an architectural book: quiet luxury, material, editorial rhythm, the projects leading. The live homepage is a beige field and a monogram. Almost nothing else.

![MERSI desktop](design-research/mersi-1440.jpg)

![MERSI mobile](design-research/mersi-375.jpg)

**Used here.** Sections are composed, not filled. Labels are tiny. Space is a material.

### Linear

Precision. One dark field, one type hierarchy, and a logo row in a single color at one optical size, evenly spaced.

![Linear desktop](design-research/linear-1440.jpg)

![Linear logo row](design-research/linear-1440-next.jpg)

![Linear mobile](design-research/linear-375.jpg)

**Used here.** The marquee is one ink, one cap-height, even gaps, and a fade at the edges. Spacing follows a fixed scale. Mobile type stays large.

### Mintlify

The 2026 site (with basement.studio) is light, black type, one black button, and a product picture that explains itself. Approachable, not cute.

![Mintlify desktop](design-research/mintlify-1440.jpg)

![Mintlify mobile](design-research/mintlify-375.jpg)

**Used here.** One filled button. The rest of the actions are text. The page should feel easy to enter.

### Solstice

[solsticehealth.co](https://www.solsticehealth.co/), brand and site by Visinex, 2026. The case study is at [visinex.studio/work/solstice](https://visinex.studio/work/solstice). A cinematic photograph, a large serif over it, science told through a person rather than a diagram.

![Solstice desktop](design-research/solstice-1440.jpg)

![Solstice mobile](design-research/solstice-375.jpg)

**Used here.** Michael’s and Tarun’s portraits are the evidence. No stock, no abstract “brain” imagery.

### Equals

The 2026 site sits on warm cream (`#faf9f5`) with a condensed serif and one accent kept to the button. Ordinary software, given a paper-like personality.

![Equals desktop](design-research/equals-1440.jpg)

![Equals mobile](design-research/equals-375.jpg)

**Used here.** Cream as paper. The accent color does not appear in body text, rules, and buttons all at once.

### The Branx

Rebuilt September 2026. Their own case study: one blue, one typeface, square corners, no gradients, no shadows. The live homepage is a flat yellow field and one word.

![The Branx desktop](design-research/branx-1440.jpg)

![The Branx mobile](design-research/branx-375.jpg)

**Used here.** No drop shadows. No gradient meshes. Corners are barely rounded (2px on photographs, a pill only on the button). Motion has a job: the marquee, the quote fade, a soft entrance.

## What the current Pause Lab site already does well

Studied on this branch, which is `main`, at 1440 and 375.

The copy is the asset. “Better managers start with a pause.” The eyebrow “Leadership development, grounded in neuroscience.” The three ideas: Wharton neuroscience rather than platitudes; self-regulation, then other people, the team, the organization; the Boston College figures. Michael’s line about a leader’s nervous system and the team’s. The book lines, including the Slack sentence and BEAM. The pull quote from *Pause*. “We’d love to hear from you.”

The old palette is paper, ink, and terracotta. It is warm and it is familiar. It is also a single spicy accent used on eyebrows, the italic word, buttons, and rules at once. Set next to Atria, that reads as a template accent. The brief asks for muted olive, charcoal, and earth, on warm ivory. Olive `#344740` is taken from Atria’s own headline, where it measured `(52, 71, 64)`. On ivory `#f6f4ee` it is 9:1. That is the change, and it is the brief.

The portraits are good. They sit with the book, smaller and warm, not in the hero. The long biographies do not. Tarun’s includes Dartmouth, Harvard Business School, Google, and another company name. Those lines are not on this page. Michael is named as Chief Science Officer, the person who directs the Wharton Neuroscience Initiative.

## Design system

### Color

| Token | Hex | Use |
| --- | --- | --- |
| Ivory | `#f6f4ee` | Page |
| Sand | `#ece7dc` | Alternate bands |
| Ink | `#1c1b19` | Body, logo marks |
| Olive | `#344740` | Headlines, the filled button, the closing band |
| Earth | `#5c5852` | Secondary text (6.4:1 on ivory) |
| Line | `rgba(28, 27, 25, 0.14)` | Rules |
| Ivory text on olive | `#f6f4ee` on `#24332d` | The inquire band (12:1) |

No gold. No terracotta. No gradient.

### Type

One pairing. Instrument Serif for headlines, quotes, and numerals. Satoshi for everything else, with Inter behind it.

| Role | Size | Line | Notes |
| --- | --- | --- | --- |
| Hero | `clamp(3.15rem, 12vw, 6.4rem)` | 1.02 | Serif, olive, italic on “pause” |
| Section | `clamp(2rem, 4vw, 3.25rem)` | 1.08 | Serif, olive |
| Quote | `clamp(1.45rem, 2.4vw, 2rem)` | 1.35 | Serif italic, ink |
| Body | `1.0625rem` | 1.6 | Sans, earth, measure 38rem |
| Label | `0.72rem` | 1 | Sans, tracking `0.18em`, uppercase, earth |

### Space

An 8-point scale: 8, 16, 24, 40, 64, 96, 128. Page padding is 24px at 375 and 48px from 768 up. Sections are 96px apart on a phone and 128px on a desktop. Content width is 1080px.

### Shape

Photographs are square-cropped, radius 2px. Buttons are pills, 48px tall. Inputs are 48px, radius 2px. No shadows.

### Motion

- Logo marquee, 120 seconds, linear, one direction. On a wide screen the edge fade stays invisible for the first 72 pixels, so a mark dissolves before the frame. Below 800px the four marks sit still and whole. The row also stops under `prefers-reduced-motion`.
- Testimonials crossfade over 800ms, every 8 seconds. Pause on hover and on focus inside the control. Arrows, dots, and a pause button. Reduced motion does not autoplay.
- Sections ease in over 700ms, 12px, once. Reduced motion shows them immediately.

## Logo sources

All four marks are drawn in the page’s ink at 55% opacity, at one cap-height. Microsoft’s four-color tiles are cropped out of the official wordmark so the word sits on the same line as the others. Files are otherwise unmodified.

| Mark | Source |
| --- | --- |
| Google | Wikimedia, [Google 2015 logo.svg](https://commons.wikimedia.org/wiki/File:Google_2015_logo.svg) |
| Microsoft | Wikimedia, [Microsoft logo (2012).svg](https://commons.wikimedia.org/wiki/File:Microsoft_logo_(2012).svg), viewBox cropped to the wordmark |
| Pendo | Secondary charcoal lockup on [pendo.io/brand-guide/logo](https://www.pendo.io/brand-guide/logo/) |
| Grow Therapy | `https://onboarding.growtherapy.com/hubfs/logo-grow-hubspot.svg` |

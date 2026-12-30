import { FIRST_POST_META } from "./blog/posts.js";
import { REPOSITORY_NAME, REPOSITORY_TAGLINE } from "./repository.js";

export const SITE_URL = "https://www.pauselab.org";
export const OG_IMAGE = `${SITE_URL}/og-image.png`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const FIRST_POST_IMAGE = `${SITE_URL}/stories/when-$hit-hits-the-fan/welcome-family.jpg`;

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const PEOPLE = [
  {
    "@type": "Person",
    "@id": `${SITE_URL}/#tarun-galagali`,
    name: "Tarun Galagali",
    jobTitle: "Co-author",
    image: `${SITE_URL}/art/tarun-portrait.jpg`,
    worksFor: { "@id": ORG_ID },
    description: "Tarun is an exited founder and commercial product leader who helped scale Google Workspace from zero to 5 million paying businesses and built Talkspace’s B2B enterprise engine through its 2021 IPO. He founded Mandala, bootstrapped it to $900K in revenue, and sold its AI product to Lattice in 2026. A Forbes contributor, he is co-authoring PAUSE (Basic Books, 2028) with Dr. Michael Platt.",
    url: `${SITE_URL}/#who`,
  },
  {
    "@type": "Person",
    "@id": `${SITE_URL}/#michael-platt`,
    name: "Dr. Michael Platt",
    jobTitle: "Co-author",
    image: `${SITE_URL}/art/michael-portrait.jpg`,
    worksFor: { "@id": ORG_ID },
    description: "Michael is Director of the Wharton Neuroscience Initiative and James S. Riepe University Professor at Penn, holding appointments across Wharton, Medicine, and Psychology. Author of The Leader’s Brain and over 300 articles, he pioneered neuroeconomics and advises global companies, NASA, and NFL and NBA teams on decision-making under pressure. He and Tarun are co-authoring PAUSE (Basic Books, 2028).",
    url: `${SITE_URL}/#who`,
  },
  {
    "@type": "Person",
    "@id": `${SITE_URL}/#angeli-patel`,
    name: "Angeli Patel",
    honorificSuffix: "J.D.",
    jobTitle: "Chief Strategy Officer",
    image: `${SITE_URL}/art/angeli-portrait.jpg`,
    worksFor: { "@id": ORG_ID },
    description: "Angeli is Executive Director of the Berkeley Center for Law and Business at UC Berkeley Law, where she leads work on corporate strategy, governance, and AI. A practicing attorney formerly at Paul, Weiss and Jones Day, she previously advised the White House Office of Management and Budget, HHS, and the UN Global Compact. She leads strategy and institutional partnerships at Pause Lab.",
    url: `${SITE_URL}/#who`,
  },
  {
    "@type": "Person",
    "@id": `${SITE_URL}/#brendan-chan`,
    name: "Brendan Chan",
    honorificPrefix: "Dr.",
    jobTitle: "Head of Curriculum",
    image: `${SITE_URL}/art/brendan-portrait.jpg`,
    worksFor: { "@id": ORG_ID },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Harvard University" },
      { "@type": "CollegeOrUniversity", name: "The University of Texas at Austin" },
    ],
    description: "Brendan earned his Doctorate in Education Leadership from Harvard after nearly a decade on business and education teams at Google, where he served as Strategy Lead for global computer science education including CS First, reaching over 4 million students and 70,000 teachers worldwide. He began his career as a high school math teacher and leads curriculum design for Pause Lab’s leadership programs.",
    url: `${SITE_URL}/#who`,
  },
];

const WORKSHOPS = [
  {
    "@type": ["Course", "Service"],
    "@id": `${SITE_URL}/#lead-yourself`,
    name: "Lead yourself",
    description: "A 1-hour Pause Lab workshop and the foundation of the pyramid. Under pressure the threat response fires first; a slow exhale, naming the feeling, and answering the inner critic restore judgment so leaders stay steady and clear-headed. Content is customized to the company’s real challenges, decisions, and culture.",
    provider: { "@id": ORG_ID },
    timeRequired: "PT1H",
    educationalLevel: "Professional",
    teaches: "How leaders move from reacting under pressure to staying steady and clear-headed.",
    url: `${SITE_URL}/#lead-yourself`,
  },
  {
    "@type": ["Course", "Service"],
    "@id": `${SITE_URL}/#lead-others`,
    name: "Lead others",
    description: "A 3-hour Pause Lab workshop that builds on Lead yourself. Leaders keep regulating themselves, then listen, adapt, and give feedback. Physiology falls into step in conversation, so a calm listener steadies the other person. Content is customized to the company’s real challenges, decisions, and culture.",
    provider: { "@id": ORG_ID },
    timeRequired: "PT3H",
    educationalLevel: "Professional",
    teaches: "How leaders move from avoidant or tense conversations to deep connection and trust.",
    coursePrerequisites: { "@id": `${SITE_URL}/#lead-yourself` },
    url: `${SITE_URL}/#lead-others`,
  },
  {
    "@type": ["Course", "Service"],
    "@id": `${SITE_URL}/#lead-through-change`,
    name: "Lead through change",
    description: "A 6-hour Pause Lab workshop that builds on Lead yourself and Lead others. Uncertainty hijacks attention; allowing a hard feeling lowers the stress response so leaders can separate what happened from the story they add and stay steady when the ground keeps moving. Content is customized to the company’s real challenges, decisions, and culture.",
    provider: { "@id": ORG_ID },
    timeRequired: "PT6H",
    educationalLevel: "Professional",
    teaches: "How leaders move from feeling unsteady amid uncertainty to being calm and operating with high agency.",
    coursePrerequisites: [
      { "@id": `${SITE_URL}/#lead-yourself` },
      { "@id": `${SITE_URL}/#lead-others` },
    ],
    url: `${SITE_URL}/#lead-through-change`,
  },
];

export const HOME_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": ORG_ID,
      name: "Pause Lab",
      url: SITE_URL,
      logo: `${SITE_URL}/brand/pause-lab-horizontal-light.png`,
      image: OG_IMAGE,
      email: "hello@pauselab.org",
      description: "Pause Lab brings the neuroscience of leadership to executive leadership training and leadership workshops.",
      employee: PEOPLE.map((person) => ({ "@id": person["@id"] })),
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: "Pause Lab",
      url: SITE_URL,
      publisher: { "@id": ORG_ID },
      inLanguage: "en-US",
    },
    ...WORKSHOPS,
    ...PEOPLE,
    {
      "@type": "Book",
      "@id": `${SITE_URL}/#pause-book`,
      name: "PAUSE",
      author: [
        { "@id": `${SITE_URL}/#tarun-galagali` },
        { "@id": `${SITE_URL}/#michael-platt` },
      ],
      publisher: { "@type": "Organization", name: "Basic Books" },
      image: `${SITE_URL}/art/pause-announcement.jpg`,
      description: "PAUSE, a book by Tarun Galagali and Dr. Michael Platt. Basic Books (Hachette). Coming 2028.",
      url: `${SITE_URL}/#book`,
    },
  ],
};

export const PAGES = {
  "/": {
    title: "Pause Lab — Neuroscience of leadership workshops",
    description: "Pause Lab trains leaders with customized workshops grounded in the neuroscience of leadership. Lead yourself, lead others, then lead through change.",
    path: "/",
    jsonLd: HOME_JSON_LD,
  },
  "/connect": {
    title: "Inquire — Pause Lab leadership workshops",
    description: "Write to Pause Lab about leadership workshops, executive leadership training, or Nuggets of Wisdom.",
    path: "/connect",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: "Inquire — Pause Lab",
      url: `${SITE_URL}/connect`,
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORG_ID },
    },
  },
  "/newsletter": {
    title: `${REPOSITORY_NAME} — Pause Lab`,
    description: REPOSITORY_TAGLINE,
    path: "/newsletter",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: REPOSITORY_NAME,
      url: `${SITE_URL}/newsletter`,
      isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORG_ID },
      description: REPOSITORY_TAGLINE,
    },
  },
  "/blog": {
    title: `${REPOSITORY_NAME} — Pause Lab`,
    description: REPOSITORY_TAGLINE,
    path: "/blog",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: REPOSITORY_NAME,
      url: `${SITE_URL}/blog`,
      isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORG_ID },
      description: REPOSITORY_TAGLINE,
    },
  },
  [FIRST_POST_META.path]: {
    title: FIRST_POST_META.pageTitle,
    description: FIRST_POST_META.description,
    path: FIRST_POST_META.path,
    ogType: "article",
    publishedTime: `${FIRST_POST_META.date}T00:00:00.000Z`,
    author: FIRST_POST_META.author,
    image: FIRST_POST_IMAGE,
    imageWidth: 1090,
    imageHeight: 1362,
    imageAlt: "Tarun, Angeli, Gia and Rory in family astronaut costumes",
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": ORG_ID,
          name: "Pause Lab",
          url: SITE_URL,
          logo: `${SITE_URL}/brand/pause-lab-horizontal-light.png`,
        },
        {
          "@type": "Person",
          "@id": `${SITE_URL}/#tarun-galagali`,
          name: "Tarun Galagali",
          jobTitle: "Co-author",
        },
        {
          "@type": "Person",
          "@id": `${SITE_URL}/#michael-platt`,
          name: "Dr. Michael Platt",
          jobTitle: "Co-author",
        },
        {
          "@type": "Book",
          name: "PAUSE",
          author: [
            { "@id": `${SITE_URL}/#tarun-galagali` },
            { "@id": `${SITE_URL}/#michael-platt` },
          ],
        },
        {
          "@type": "BlogPosting",
          headline: FIRST_POST_META.title,
          description: FIRST_POST_META.description,
          image: FIRST_POST_IMAGE,
          datePublished: FIRST_POST_META.date,
          author: { "@type": "Person", name: "Tarun Galagali", "@id": `${SITE_URL}/#tarun-galagali` },
          publisher: { "@id": ORG_ID },
          mainEntityOfPage: `${SITE_URL}${FIRST_POST_META.path}`,
        },
      ],
    },
  },
  "/overview": {
    title: "Pause Lab — The One-Hour Session",
    description: "One hour for leaders and managers on the neuroscience of leadership. Virtual or in person.",
    path: "/overview",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "The One-Hour Session",
      url: `${SITE_URL}/overview`,
      isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORG_ID },
    },
  },
};

export function pageForPath(pathname) {
  if (pathname.startsWith("/admin") || pathname.startsWith("/keystatic")) {
    return {
      title: pathname.startsWith("/keystatic") ? "Editor — Pause Lab" : "Admin — Pause Lab",
      description: "Pause Lab editor.",
      path: pathname,
      robots: "noindex, nofollow",
      jsonLd: null,
    };
  }
  let decoded = pathname;
  try { decoded = decodeURIComponent(pathname); } catch { /* keep the raw path */ }
  if (PAGES[decoded]) return PAGES[decoded];
  if (PAGES[pathname]) return PAGES[pathname];
  if (decoded.startsWith("/blog/") && decoded !== "/blog/rss.xml") {
    return {
      title: `${REPOSITORY_NAME} — Pause Lab`,
      description: PAGES["/blog"].description,
      path: decoded,
      jsonLd: null,
    };
  }
  return PAGES["/"];
}

export function canonicalUrl(path) {
  if (!path || path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path}`;
}

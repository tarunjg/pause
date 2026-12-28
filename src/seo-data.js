export const SITE_URL = "https://www.pauselab.org";
export const OG_IMAGE = `${SITE_URL}/og-image.png`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const PEOPLE = [
  {
    "@type": "Person",
    "@id": `${SITE_URL}/#tarun-galagali`,
    name: "Tarun Galagali",
    jobTitle: "CEO",
    image: `${SITE_URL}/art/tarun-portrait.jpg`,
    worksFor: { "@id": ORG_ID },
    description: "Tarun is an exited founder and commercial product leader who helped scale Google Workspace from zero to 5 million paying businesses and built Talkspace’s B2B enterprise engine through its 2021 IPO. He founded Mandala, bootstrapped it to $900K in revenue, and sold its AI product to Lattice in 2026. A Forbes contributor, he is co-authoring PAUSE (Basic Books, 2028) with Dr. Michael Platt.",
    url: `${SITE_URL}/#who`,
  },
  {
    "@type": "Person",
    "@id": `${SITE_URL}/#michael-platt`,
    name: "Dr. Michael Platt",
    jobTitle: "Chief Science Officer",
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
    description: "A customized 1-hour Pause Lab workshop with custom role-playing and content. Leaders move from reacting under pressure to staying steady and clear-headed by regulating their own nervous system with neuroscience-based tools.",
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
    description: "A customized 3-hour Pause Lab workshop with custom role-playing and content. Leaders keep regulating their own nervous system, then move from tense or guarded conversations to listening, adapting, and giving feedback people can use. Includes Lead yourself.",
    provider: { "@id": ORG_ID },
    timeRequired: "PT3H",
    educationalLevel: "Professional",
    teaches: "How leaders move from tense or guarded conversations to listening, adapting, and giving feedback people can use.",
    coursePrerequisites: { "@id": `${SITE_URL}/#lead-yourself` },
    url: `${SITE_URL}/#lead-others`,
  },
  {
    "@type": ["Course", "Service"],
    "@id": `${SITE_URL}/#lead-through-change`,
    name: "Lead through change",
    description: "A customized 6-hour Pause Lab workshop with custom role-playing and content. Leaders move from feeling unsteady amid uncertainty and ambiguity to staying steady and clear when the ground keeps moving. Includes Lead yourself and Lead others.",
    provider: { "@id": ORG_ID },
    timeRequired: "PT6H",
    educationalLevel: "Professional",
    teaches: "How leaders move from feeling unsteady amid uncertainty and ambiguity to staying steady and clear when the ground keeps moving.",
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
    description: "Pause Lab trains leaders with customized workshops grounded in the neuroscience of leadership. One-hour, three-hour, and six-hour programs for leading yourself, leading others, and leading through change.",
    path: "/",
    jsonLd: HOME_JSON_LD,
  },
  "/connect": {
    title: "Inquire — Pause Lab leadership workshops",
    description: "Write to Pause Lab about leadership workshops, executive leadership training, or the Pause newsletter.",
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
    title: "The Pause newsletter — Pause Lab",
    description: "Neuroscience, stories from the leaders we train, and news of the book PAUSE. Written by Tarun Galagali.",
    path: "/newsletter",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "The Pause newsletter",
      url: `${SITE_URL}/newsletter`,
      isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORG_ID },
      description: "Neuroscience, stories from the leaders we train, and news of the book.",
    },
  },
  "/blog": {
    title: "Notes — Pause Lab",
    description: "Notes from Pause Lab on pausing, the neuroscience of leadership, and the practice behind the workshops.",
    path: "/blog",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Notes — Pause Lab",
      url: `${SITE_URL}/blog`,
      isPartOf: { "@id": WEBSITE_ID },
      publisher: { "@id": ORG_ID },
    },
  },
};

export function pageForPath(pathname) {
  if (pathname.startsWith("/admin")) {
    return {
      title: "Admin — Pause Lab",
      description: "Pause Lab admin.",
      path: pathname,
      robots: "noindex, nofollow",
      jsonLd: null,
    };
  }
  return PAGES[pathname] || PAGES["/"];
}

export function canonicalUrl(path) {
  if (!path || path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path}`;
}

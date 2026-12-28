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
    url: `${SITE_URL}/#who`,
  },
  {
    "@type": "Person",
    "@id": `${SITE_URL}/#michael-platt`,
    name: "Dr. Michael Platt",
    jobTitle: "Chief Science Officer",
    image: `${SITE_URL}/art/michael-portrait.jpg`,
    worksFor: { "@id": ORG_ID },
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
    description: "Dr. Brendan Chan is Head of Curriculum at Pause Lab. He earned his Doctorate in Education Leadership from Harvard after nearly a decade at Google, where he served as Strategy Lead for global computer science education including CS First.",
    url: `${SITE_URL}/#who`,
  },
];

const WORKSHOPS = [
  {
    "@type": ["Course", "Service"],
    "@id": `${SITE_URL}/#lead-yourself`,
    name: "Lead yourself",
    description: "A 1-hour Pause Lab leadership workshop. Leaders practice box breathing, the cyclic sigh, naming emotions, and the inner coach.",
    provider: { "@id": ORG_ID },
    timeRequired: "PT1H",
    educationalLevel: "Professional",
    teaches: "Self-awareness, emotional regulation, and a reset leaders can use before the next meeting.",
    url: `${SITE_URL}/#workshops`,
  },
  {
    "@type": ["Course", "Service"],
    "@id": `${SITE_URL}/#lead-others`,
    name: "Lead others",
    description: "A 3-hour Pause Lab leadership workshop. Includes Lead yourself, plus listening, specific appreciation, checking the story, and peer coaching.",
    provider: { "@id": ORG_ID },
    timeRequired: "PT3H",
    educationalLevel: "Professional",
    teaches: "Interpersonal skill for leading others, practiced in conversation.",
    url: `${SITE_URL}/#workshops`,
  },
  {
    "@type": ["Course", "Service"],
    "@id": `${SITE_URL}/#accept`,
    name: "Accept",
    description: "A 6-hour Pause Lab leadership workshop. Includes Lead others, plus the second arrow, the circle of influence, a reality audit, and a 30-day practice plan.",
    provider: { "@id": ORG_ID },
    timeRequired: "PT6H",
    educationalLevel: "Professional",
    teaches: "How leaders meet what is, then choose, and steady a team through change.",
    url: `${SITE_URL}/#workshops`,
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
    description: "Pause Lab trains leaders with workshops grounded in the neuroscience of leadership. One-hour, three-hour, and six-hour programs for leading yourself, leading others, and accepting change.",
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

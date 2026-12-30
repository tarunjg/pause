import { config, fields, collection } from "@keystatic/core";
import { block } from "@keystatic/core/content-components";

const github = Boolean(
  (typeof process !== "undefined" && (process.env.VERCEL || process.env.KEYSTATIC_STORAGE === "github")),
);

function storySlug(name) {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9$]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default config({
  storage: github
    ? { kind: "github", repo: "tarunjg/pause" }
    : { kind: "local" },
  ui: {
    brand: { name: "Nuggets of Wisdom" },
  },
  collections: {
    stories: collection({
      label: "Stories",
      slugField: "title",
      path: "src/blog/posts/*",
      format: { contentField: "content" },
      schema: {
        title: fields.slug({
          name: { label: "Title" },
          slug: {
            label: "URL slug",
            description: "Used in /blog/<slug>. Keep the $ in when-$hit-hits-the-fan.",
            generate: storySlug,
          },
        }),
        author: fields.text({ label: "Author", defaultValue: "Tarun Galagali" }),
        date: fields.date({ label: "Date" }),
        label: fields.text({ label: "Small label above the title" }),
        hero: fields.image({
          label: "Hero image",
          directory: "public/stories",
          publicPath: "/stories/",
        }),
        content: fields.markdoc({
          label: "Body",
          description: "Start each section with a short heading. Keep the headings plain. Put each link on one key word, or at most a short two-word term.",
          extension: "md",
          options: {
            heading: [2, 3],
            image: {
              directory: "public/stories",
              publicPath: "/stories/",
            },
          },
          components: {
            youtube: block({
              label: "YouTube",
              schema: {
                url: fields.url({ label: "YouTube URL" }),
              },
            }),
            brain: block({
              label: "Brain diagram",
              schema: {},
            }),
            takeaways: block({
              label: "My key takeaways",
              schema: {
                one: fields.text({ label: "1" }),
                two: fields.text({ label: "2" }),
                three: fields.text({ label: "3" }),
                four: fields.text({ label: "4" }),
              },
            }),
          },
        }),
      },
    }),
  },
});

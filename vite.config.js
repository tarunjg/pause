import { readFile, writeFile } from 'node:fs/promises'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { prerenderPostHtml } from './src/blog/prerender.js'
import { OG_IMAGE, OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH, canonicalUrl, pageForPath } from './src/seo-data.js'

const escapeAttr = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')

function applyHead(html, page) {
  const url = canonicalUrl(page.path)
  const title = escapeAttr(page.title)
  const description = escapeAttr(page.description)
  const json = JSON.stringify(page.jsonLd).replace(/</g, '\\u003c')
  const image = page.image || OG_IMAGE
  const imageWidth = page.imageWidth || OG_IMAGE_WIDTH
  const imageHeight = page.imageHeight || OG_IMAGE_HEIGHT
  const imageAlt = page.imageAlt || 'Pause Lab — Better leaders start with a pause.'
  const article = [
    page.publishedTime ? `<meta property="article:published_time" content="${escapeAttr(page.publishedTime)}" />` : "",
    page.author ? `<meta property="article:author" content="${escapeAttr(page.author)}" />` : "",
  ].filter(Boolean).join("\n    ")
  const withArticle = article
    ? html.replace("</head>", () => `    ${article}\n  </head>`)
    : html
  return withArticle
    .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, () => `<meta name="description" content="${description}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, () => `<link rel="canonical" href="${url}" />`)
    .replace(/<meta property="og:type" content="[^"]*" \/>/, () => `<meta property="og:type" content="${escapeAttr(page.ogType || "website")}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, () => `<meta property="og:url" content="${url}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, () => `<meta property="og:title" content="${title}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, () => `<meta property="og:description" content="${description}" />`)
    .replace(/<meta property="og:image" content="[^"]*" \/>/, () => `<meta property="og:image" content="${escapeAttr(image)}" />`)
    .replace(/<meta property="og:image:width" content="[^"]*" \/>/, () => `<meta property="og:image:width" content="${imageWidth}" />`)
    .replace(/<meta property="og:image:height" content="[^"]*" \/>/, () => `<meta property="og:image:height" content="${imageHeight}" />`)
    .replace(/<meta property="og:image:alt" content="[^"]*" \/>/, () => `<meta property="og:image:alt" content="${escapeAttr(imageAlt)}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, () => `<meta name="twitter:title" content="${title}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, () => `<meta name="twitter:description" content="${description}" />`)
    .replace(/<meta name="twitter:image" content="[^"]*" \/>/, () => `<meta name="twitter:image" content="${escapeAttr(image)}" />`)
    .replace(/<meta name="twitter:image:alt" content="[^"]*" \/>/, () => `<meta name="twitter:image:alt" content="${escapeAttr(imageAlt)}" />`)
    .replace(/<script type="application\/ld\+json" id="pause-jsonld">[\s\S]*?<\/script>/, () => `<script type="application/ld+json" id="pause-jsonld">${json}</script>`)
}

// Link previews don't run JavaScript, so public routes need their own static heads.
function staticRouteHtml() {
  let root
  return {
    name: 'static-route-html',
    apply: 'build',
    configResolved(config) { root = `${config.root}/${config.build.outDir}` },
    async closeBundle() {
      const html = await readFile(`${root}/index.html`, 'utf8')
      const routes = [
        ['/newsletter', 'newsletter.html'],
        ['/connect', 'connect.html'],
        ['/blog', 'blog.html'],
        ['/blog/when-$hit-hits-the-fan', 'when-dollar-hit-hits-the-fan.html'],
        ['/overview', 'overview.html'],
      ]
      const postSource = await readFile(new URL('./src/blog/posts/when-$hit-hits-the-fan.md', import.meta.url), 'utf8')
      const postBody = prerenderPostHtml(postSource, 'when-$hit-hits-the-fan')
      await Promise.all(routes.map(([path, file]) => {
        let page = applyHead(html, pageForPath(path))
        if (file === 'when-dollar-hit-hits-the-fan.html') {
          page = page.replace('<div id="root"></div>', `<div id="root">${postBody}</div>`)
        }
        return writeFile(`${root}/${file}`, page)
      }))
    },
  }
}

export default defineConfig({
  plugins: [react(), staticRouteHtml()],
  define: {
    'process.env.VERCEL': JSON.stringify(process.env.VERCEL || ''),
    'process.env.KEYSTATIC_STORAGE': JSON.stringify(process.env.KEYSTATIC_STORAGE || ''),
  },
})

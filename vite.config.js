import { readFile, writeFile } from 'node:fs/promises'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const HOME = {
  title: 'Pause Lab — Better leaders start with a pause',
  url: 'https://www.pauselab.org/"',
}
const NEWSLETTER = {
  title: 'The Pause newsletter — Pause Lab',
  url: 'https://www.pauselab.org/newsletter"',
  description: 'Neuroscience, stories from the leaders we train, and news of the book. Written by Tarun Galagali.',
}

// Link previews don't run JavaScript, so /newsletter needs its own static head.
// vercel.json serves dist/newsletter.html at that path.
function newsletterHtml() {
  let root
  return {
    name: 'newsletter-html',
    apply: 'build',
    configResolved(config) { root = `${config.root}/${config.build.outDir}` },
    async closeBundle() {
      const html = await readFile(`${root}/index.html`, 'utf8')
      const page = html
        .replaceAll(HOME.title, NEWSLETTER.title)
        .replaceAll(HOME.url, NEWSLETTER.url)
        .replace(/((?:name|property)="(?:og:|twitter:)?description" content=")[^"]*/g, `$1${NEWSLETTER.description}`)
      await writeFile(`${root}/newsletter.html`, page)
    },
  }
}

export default defineConfig({
  plugins: [react(), newsletterHtml()],
})

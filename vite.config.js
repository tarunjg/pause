import { readFile, writeFile } from 'node:fs/promises'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const HOME = {
  title: 'Pause Lab — Better leaders start with a pause',
  url: 'https://www.pauselab.org/"',
}
const PAGES = {
  newsletter: {
    title: 'The Pause newsletter — Pause Lab',
    description: 'Neuroscience, stories from the leaders we train, and news of the book. Written by Tarun Galagali.',
  },
  overview: {
    title: 'Pause Lab — The One-Hour Session',
    description: 'One hour for leaders and managers on the neuroscience of leadership. Virtual or in person.',
  },
}

// Link previews don't run JavaScript, so these pages need their own static head.
// vercel.json serves dist/<name>.html at /<name>.
function staticHeads() {
  let root
  return {
    name: 'static-heads',
    apply: 'build',
    configResolved(config) { root = `${config.root}/${config.build.outDir}` },
    async closeBundle() {
      const html = await readFile(`${root}/index.html`, 'utf8')
      await Promise.all(Object.entries(PAGES).map(([name, { title, description }]) => {
        const page = html
          .replaceAll(HOME.title, title)
          .replaceAll(HOME.url, `https://www.pauselab.org/${name}"`)
          .replace(/((?:name|property)="(?:og:|twitter:)?description" content=")[^"]*/g, `$1${description}`)
        return writeFile(`${root}/${name}.html`, page)
      }))
    },
  }
}

export default defineConfig({
  plugins: [react(), staticHeads()],
})

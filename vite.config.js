import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'

// Include section markup before Vite processes the page and asset URLs.
// The built HTML contains the complete text even with JavaScript disabled.
export default defineConfig({
  plugins: [
    {
      name: 'portfolio-sections',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          return html.replace(/<!-- section: ([a-z-]+) -->/g, (_, name) =>
            readFileSync(new URL('./src/sections/' + name + '.html', import.meta.url), 'utf8'),
          )
        },
      },
      handleHotUpdate({ file, server }) {
        if (file.replaceAll('\\', '/').includes('/src/sections/') && file.endsWith('.html')) {
          server.ws.send({ type: 'full-reload', path: '*' })
          return []
        }
      },
    },
  ],
})

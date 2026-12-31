import { prerender } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import App from './App'

const template = readFileSync('dist/index.html', 'utf8')
const sitemap = readFileSync('dist/sitemap.xml', 'utf8')
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname)
const titles = new Set()
const descriptions = new Set()
for (const path of [...paths, '/404']) {
  const { prelude: stream } = await prerender(
    <html lang="en"><head/><body><div id="root"><StaticRouter location={path}><App/></StaticRouter></div></body></html>,
    { onError(error) { console.error(error); process.exitCode = 1 } }
  )
  const html = await new Response(stream).text()
  const head = html.match(/<head>([\s\S]*?)<\/head>/)[1]
  const body = html.match(/<body>([\s\S]*?)<\/body>/)[1]
  const title = head.match(/<title>(.*?)<\/title>/)?.[1]
  if (!title || titles.has(title) || !body.includes('<h1') || body.includes('Loading tool...') || body.includes('<!--$?--')) throw Error('Invalid render ' + path)
  titles.add(title)
  if (path !== '/404' && !head.includes('href="https://pixorawebtools.netlify.app' + path + '"')) throw Error('Missing canonical ' + path)
  if (path !== '/404') {
    const description = head.match(/<meta name="description" content="([^"]+)"/)?.[1]
    if (!description || descriptions.has(description) ||
        (head.match(/rel="canonical"/g) || []).length !== 1 ||
        (body.match(/<h1[ >]/g) || []).length !== 1 ||
        head.includes('noindex')) throw Error('Check SEO fields for ' + path)
    descriptions.add(description)
    for (const [, href] of body.matchAll(/href="(\/[^"#?]*)"/g)) {
      if (!paths.includes(href)) throw Error('Unknown link from ' + path + ' to ' + href)
    }
  }
  const out = 'dist' + (path === '/' ? '/index' : path) + '.html'
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, template.replace('</head>', () => head + '</head>').replace('<div id="root"></div>', () => body))
  console.log(path, title)
}

// node tools/news/add.mjs draft.json  → checks the story, saves it, draws the share picture, rebuilds the lists and the sitemap lines.
// node tools/news/add.mjs --list      → the last 15 stories.   node tools/news/add.mjs --rebuild → lists and sitemap only.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { check } from './check.mjs'
const root = new URL('../../', import.meta.url), dir = new URL('src/kidsNews/stories/', root)
const read = () => readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(new URL(f, dir), 'utf8'))).sort((a, b) => b.date.localeCompare(a.date))
const arg = process.argv[2]
if (arg === '--list') { const all = read(); for (const s of all.slice(0, 15)) console.log(s.date, s.topic, s.index ? 'google' : '-', s.title); console.log(`${all.length} stories`); process.exit() }
if (arg !== '--rebuild') {
  const s = JSON.parse(readFileSync(arg, 'utf8')), problems = check(s, read())
  if (problems.length) { console.error('NOT saved:\n- ' + problems.join('\n- ')); process.exit(1) }
  let sharp // not a dependency of the site: `npm i --no-save sharp` if it is missing
  try { sharp = createRequire(import.meta.url)('sharp') } catch { console.error('Run: npm i --no-save sharp'); process.exit(1) }
  await sharp(Buffer.from(s.art.includes('xmlns=') ? s.art : s.art.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')), { density: 180 }).resize(1200, 675).flatten({ background: '#fff' }).jpeg({ quality: 82, mozjpeg: true }).toFile(new URL(`public/images/news/${s.slug}.jpg`, root).pathname)
  writeFileSync(new URL(s.slug + '.json', dir), JSON.stringify(s, null, 1) + '\n')
  console.log(`Saved /news/${s.slug} (${s.date}). It goes live with the nightly build.`)
}
const all = read(), meta = ({ slug, date, topic, emoji, title, description }) => ({ slug, date, topic, emoji, title, description })
writeFileSync(new URL('src/kidsNews/index.json', root), '[\n' + all.map(s => JSON.stringify(meta(s))).join(',\n') + '\n]\n')
writeFileSync(new URL('src/kidsNews/latest.json', root), JSON.stringify(meta(all[0])) + '\n')
const url = (p, d, pr) => `  <url><loc>https://ugabuga.co.il${p}</loc><lastmod>${d}</lastmod><priority>${pr}</priority></url>`
const topics = [...new Set(all.map(s => s.topic))].filter(t => all.filter(s => s.topic === t).length >= 4)
const lines = [url('/news', all[0].date, '0.8'), ...topics.map(t => url(`/news/topic/${t}`, all.find(s => s.topic === t).date, '0.6')), ...all.filter(s => s.index).map(s => url(`/news/${s.slug}`, s.updated || s.date, '0.7'))]
const file = new URL('public/sitemap-static.xml', root), A = '  <!-- kids-news:start (tools/news/add.mjs) -->', B = '  <!-- kids-news:end -->'
let xml = readFileSync(file, 'utf8'); const block = `${A}\n${lines.join('\n')}\n${B}`, i = xml.indexOf(A)
xml = i < 0 ? xml.replace('</urlset>', block + '\n</urlset>') : xml.slice(0, i) + block + xml.slice(xml.indexOf(B) + B.length)
writeFileSync(file, xml)

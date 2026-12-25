// Post / pin pictures of Find the Capybara: node tools/find/post-images.mjs <hero capy|buga> <first day> <last day> <out dir> "<title>" "<line>" "<address>"
// 1000x1500, never shows the answer. Needs rsvg-convert. Day 1 is 26.12.2026. Free.
import { writeFileSync, mkdirSync, unlinkSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { scene, heroSvg, W, H } from '../../src/find/find.js'
const [hero = 'capy', a = 1, b = a, out = '.', title = 'Find the Capybara', line = 'Glasses and an orange. How fast can you find it?', foot = 'New picture every day · thinkabara.com/play/find-the-capybara'] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const rtl = /[\u0590-\u05ff]/.test(title), R = rtl ? '\u200f' : ''
for (let d = +a; d <= +b; d++) {
  const s = scene(d, hero), k = 960 / W, tx = (y, size, t, fill = '#2b2320', w = 700) => `<text x="${rtl ? 440 : 560}" y="${y}" font-family="${rtl ? 'Rubik, Heebo, DejaVu Sans' : 'Poppins, DejaVu Sans'}" font-weight="${w}" font-size="${size}" fill="${fill}" text-anchor="middle">${R}${t}${R}</text>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1500" width="1000" height="1500"><rect width="1000" height="1500" fill="#fff6e8"/>
  <g transform="translate(${rtl ? 885 : 115} 232) scale(1.7)">${heroSvg(hero)}</g>${tx(120, 74, title, '#2b2320', 800)}${tx(190, rtl ? 32 : 28, line)}
  <g transform="translate(20 270) scale(${k})"><clipPath id="c"><rect width="${W}" height="${H}" rx="20"/></clipPath><g clip-path="url(#c)">${s.svg}</g></g>
  <text x="500" y="1445" font-family="${rtl ? 'Rubik, Heebo, DejaVu Sans' : 'Poppins, DejaVu Sans'}" font-weight="700" font-size="${rtl ? 30 : 26}" fill="#0e6b59" text-anchor="middle">${R}${foot}${R}</text></svg>`
  const f = `${out}/${hero}-${String(d).padStart(3, '0')}`
  writeFileSync(f + '.svg', svg); execFileSync('rsvg-convert', ['-o', f + '.png', f + '.svg']); unlinkSync(f + '.svg')
}

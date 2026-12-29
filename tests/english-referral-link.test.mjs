import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
test('English remains a user-facing referral, not a sitewide ranking link', () => {
  const component = read('../src/components/layout/EnglishLanguageLink.jsx')
  const nav = read('../src/components/layout/Navbar.jsx')
  const footer = read('../src/components/layout/Footer.jsx')
  assert.match(component, /href=\{DESTINATION\}[^>]*rel="nofollow"/)
  assert.match(component, /https:\/\/thinkabara\.com\/\?utm_source=ugabuga&utm_medium=referral&utm_campaign=english_link/)
  assert.match(component, /thinkabara_english_click/)
  assert.match(nav, /placement="desktop-nav"/)
  assert.match(nav, /placement="mobile-menu"/)
  assert.doesNotMatch(footer, /EnglishLanguageLink/)
})

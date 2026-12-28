import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { build } from 'vite'
test('production page includes the sections, anchors, scripts, styles and local downloads', async () => {
  await build({ logLevel: 'error' })
  const html = readFileSync('dist/index.html', 'utf8')
  assert.doesNotMatch(html, /<!-- section:/)
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  assert.equal(ids.length, new Set(ids).size)
  for (const id of [
    'tracker',
    'cad',
    'ops',
    'about',
    'skills',
    'experience',
    'work',
    'achievements',
    'services',
    'contact',
    'form',
    'c0',
    'c2',
  ])
    assert.ok(ids.includes(id), id)
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (url.startsWith('#') && url.length > 1) assert.ok(ids.includes(url.slice(1)), url)
    if (url.startsWith('/')) assert.ok(existsSync('dist' + url), url)
  }
  assert.match(html, /\/assets\/[^"]+\.js/)
  assert.match(html, /\/assets\/[^"]+\.css/)
})

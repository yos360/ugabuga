import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { createServer } from 'vite'

test('three multiplication printables resolve their JSX components, not similarly named math helpers', async () => {
  const app = resolve('src/App.jsx')
  const source = readFileSync(app, 'utf8')
  const server = await createServer({
    server: { middlewareMode: true },
    configLoader: 'native',
    cacheDir: resolve(tmpdir(), 'ugabuga-math-printables-route-vite'),
    optimizeDeps: { noDiscovery: true, include: [] },
    logLevel: 'silent',
  })
  try {
    for (const [component, filename] of [
      ['TimesTableStrips', 'MathDeskStrips.jsx'],
      ['NumberStripPage', 'MathDeskStrips.jsx'],
      ['SnakesLaddersMath', 'SnakesLaddersMath.jsx'],
    ]) {
      const line = source.split('\n').find(l => l.startsWith('const ' + component + ' = lazy('))
      assert.ok(line, component)
      const specifier = line.match(/import\('([^']+)'\)/)?.[1]
      assert.equal(specifier, './pages/printables/' + filename)
      const mod = await server.environments.client.pluginContainer.resolveId(specifier, app)
      assert.equal(mod?.id.replaceAll('\\', '/').split('/').at(-1), filename)
    }
  } finally {
    await server.close()
  }
})

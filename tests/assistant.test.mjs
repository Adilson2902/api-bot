import { strict as assert } from 'node:assert'
import { after, before, test } from 'node:test'
import { once } from 'node:events'
import { createServer } from 'node:http'
import next from 'next'

// Use the production routes on loopback. Never load a real assistant in tests.
process.env.WATSON_API_KEY = ''
process.env.WATSON_ASSISTANT_ID = ''
process.env.WATSON_SERVICE_URL = ''
const app = next({ dev: false, hostname: '127.0.0.1' })
let origin
let server
before(async () => {
  await app.prepare()
  server = createServer(app.getRequestHandler())
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  origin = 'http://127.0.0.1:' + server.address().port
})
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve))
  await app.close()
})

test('abre a página inicial sem depender do Watson', async () => {
  const page = await fetch(origin)
  assert.equal(page.status, 200)
  assert.match(await page.text(), /Conversa de teste/)
})

for (const route of ['/api/session', '/api/question']) {
  test(route + ' recusa GET e proíbe cache', async () => {
    const response = await fetch(origin + route)
    assert.equal(response.status, 405)
    assert.equal(response.headers.get('allow'), 'POST')
    assert.match(response.headers.get('cache-control'), /no-store/)
    await response.json()
  })

  test(route + ' valida o tipo do corpo', async () => {
    const response = await fetch(origin + route, { method: 'POST', body: 'text' })
    assert.equal(response.status, 415)
    await response.json()
  })

  test(route + ' informa indisponibilidade quando faltam credenciais', async () => {
    const response = await fetch(origin + route, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ session: 'local', text: 'Olá' }),
    })
    assert.equal(response.status, 503)
    assert.deepEqual(await response.json(), { error: 'Assistente indisponível.' })
  })
}

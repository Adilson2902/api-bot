import AssistantV2 from 'ibm-watson/assistant/v2'
import { IamAuthenticator } from 'ibm-watson/auth'

// Apenas as rotas de servidor importam este módulo.
export function assistantRoute(handler) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      return res.status(405).json({ error: 'Use POST.' })
    }
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) {
      return res.status(415).json({ error: 'Envie JSON.' })
    }
    const apikey = process.env.WATSON_API_KEY
    const assistantId = process.env.WATSON_ASSISTANT_ID
    const serviceUrl = process.env.WATSON_SERVICE_URL
    if (!apikey || !assistantId || !serviceUrl) {
      return res.status(503).json({ error: 'Assistente indisponível.' })
    }
    try {
      const assistant = new AssistantV2({
        authenticator: new IamAuthenticator({ apikey }),
        serviceUrl,
        version: '2018-02-16'
      })
      return await handler(assistant, assistantId, req.body || {}, res)
    } catch {
      return res.status(502).json({ error: 'Falha ao consultar o assistente.' })
    }
  }
}

import { assistantRoute } from '../../lib/assistant'

export default assistantRoute(async (assistant, assistantId, body, res) => {
  const { result } = await assistant.createSession({ assistantId })
  if (!result.session_id) return res.status(502).json({ error: 'Sessão indisponível.' })
  return res.status(200).json({ session: result.session_id })
})

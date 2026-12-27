import { assistantRoute } from '../../lib/assistant'

export default assistantRoute(async (assistant, assistantId, body, res) => {
  const { session, text } = body
  if (typeof session !== 'string' || !session.trim() || session.length > 256 ||
      typeof text !== 'string' || !text.trim() || text.length > 1000) {
    return res.status(400).json({ error: 'Confira a sessão e a pergunta.' })
  }
  const { result } = await assistant.message({
    input: { text: text.trim() },
    assistantId,
    sessionId: session
  })
  return res.status(200).json(result.output.generic || [])
})

import { useRef, useState } from 'react'
import Head from 'next/head'
import styles from '../styles/Home.module.css'

async function post(path, body) {
  const response = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  if (response.status === 503) throw new Error('Configure o assistente no servidor antes de conversar.')
  if (!response.ok) throw new Error('O assistente não respondeu. Tente novamente ou inicie outra conversa.')
  return response.json()
}

export default function Home() {
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const session = useRef(null)
  const input = useRef(null)

  async function send(event) {
    event.preventDefault()
    const text = question.trim()
    if (!text || busy) return
    setBusy(true)
    setError('')
    try {
      if (!session.current) {
        const data = await post('session', {})
        session.current = data.session
      }
      const answer = await post('question', { session: session.current, text })
      const reply = answer.filter(item => item.response_type === 'text' && item.text)
        .map(item => item.text).join('\n')
      setMessages(history => [...history, { text, reply: reply || 'O assistente não retornou uma resposta em texto.' }])
      setQuestion('')
    } catch (reason) {
      setError(reason instanceof TypeError ? 'Confira sua conexão e tente novamente.' : reason.message)
    } finally {
      setBusy(false)
      input.current?.focus()
    }
  }

  function restart() {
    session.current = null
    setQuestion('')
    setMessages([])
    setError('')
    input.current?.focus()
  }

  return (
    <main className={styles.main} lang="pt-BR">
      <Head><title>Conversa de teste · Watson</title></Head>
      <section className={styles.chat}>
        <header>
          <div><span>Watson Assistant</span><h1>Conversa de teste</h1></div>
          <button type="button" disabled={busy} onClick={restart}>Nova conversa</button>
        </header>
        <p>As perguntas serão enviadas ao assistente configurado no servidor. Use dados fictícios.</p>
        <div role="log" aria-label="Mensagens" className={styles.thread}>
          {!messages.length && <p>Comece com uma pergunta curta, como “Quais são as opções?”</p>}
          {messages.map((entry, index) => (
            <div key={index}>
              <p className={styles.user}><b>Você</b>{entry.text}</p>
              <p className={styles.bot}><b>Assistente</b>{entry.reply}</p>
            </div>
          ))}
        </div>
        <p role="status">{busy ? 'Aguardando resposta…' : ''}</p>
        {error && <p role="alert">{error}</p>}
        <form onSubmit={send}>
          <label htmlFor="question">Sua pergunta</label>
          <div>
            <input id="question" ref={input} value={question} maxLength={1000} required
              autoComplete="off" readOnly={busy} onChange={e => setQuestion(e.target.value)} />
            <button type="submit" disabled={busy || !question.trim()}>Enviar</button>
          </div>
        </form>
      </section>
    </main>
  )
}

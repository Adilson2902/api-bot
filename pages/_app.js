import { useEffect } from 'react'
import '../styles/globals.css'

function MyApp({ Component, pageProps }) {
  // Wait for hydration before inserting the optional planner beside the chat.
  useEffect(() => {
    void import('../cobertura-conversas.js')
  }, [])

  return <Component {...pageProps} />
}

export default MyApp

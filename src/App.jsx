import { useState } from 'react'
import styles from './App.module.css'
import SearchBar from './components/SearchBar.jsx'
import ResultCard from './components/ResultCard.jsx'
import History from './components/History.jsx'

export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [history, setHistory] = useState([])

  async function handleSearch(query) {
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch('/api/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: query }),
      })

      if (!res.ok) throw new Error(`Server error: ${res.status}`)
      const data = await res.json()

      setResult(data)
      if (data.found) {
        setHistory(h => [{ query, ...data, id: Date.now() }, ...h].slice(0, 10))
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <span className={styles.logoLeaf}>🌿</span>
            <span className={styles.logoText}>JainCheck</span>
          </div>
          <p className={styles.tagline}>Is it Jain? Find out instantly.</p>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <h1 className={styles.heroTitle}>Check any food product</h1>
          <p className={styles.heroSub}>
            Search by product name — we look up the ingredient list and flag anything non-Jain.
          </p>
          <SearchBar onSearch={handleSearch} loading={loading} />
        </section>

        {error && (
          <div className={styles.errorBox}>
            <span>⚠️</span> {error}
          </div>
        )}

        {result && (
          <ResultCard result={result} />
        )}

        {history.length > 1 && (
          <History items={history.slice(1)} onRecheck={handleSearch} />
        )}
      </main>

      <footer className={styles.footer}>
        <p>Always verify with the actual product label — formulations vary by region.</p>
        <a
          href="https://forms.google.com"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.feedbackLink}
        >
          Share feedback ↗
        </a>
      </footer>
    </div>
  )
}

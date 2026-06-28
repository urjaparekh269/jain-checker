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
            <span className={styles.logoFlag}>⚑</span>
            <span className={styles.logoText}>Green Flag</span>
          </div>
          <span className={styles.headerBadge}>Jain Ingredient Checker</span>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroEyebrow}>Jain food checker</div>
          <h1 className={styles.heroTitle}>
            Green flag<br />or red flag?
          </h1>
          <SearchBar onSearch={handleSearch} loading={loading} />
        </section>

        {error && (
          <div className={styles.errorBox}>⚠ {error}</div>
        )}

        {result && <ResultCard result={result} />}

        {history.length > 1 && (
          <History items={history.slice(1)} onRecheck={handleSearch} />
        )}
      </main>

      <footer className={styles.footer}>
        <p>Always verify with the product label — formulations vary by region.</p>
        <a
          href="https://forms.google.com"
          target="_blank"
          rel="noopener noreferrer"
          className={styles.feedbackLink}
        >
          Was this accurate? Tell us ↗
        </a>
      </footer>
    </div>
  )
}

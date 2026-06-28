import { useState } from 'react'
import styles from './SearchBar.module.css'

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    onSearch(value.trim())
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.inputWrap}>
        <input
          className={styles.input}
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="Type a product name..."
          disabled={loading}
          autoFocus
        />
        {value && !loading && (
          <button
            type="button"
            className={styles.clear}
            onClick={() => setValue('')}
            aria-label="Clear"
          >✕</button>
        )}
      </div>
      <button
        type="submit"
        className={styles.btn}
        disabled={loading || !value.trim()}
      >
        {loading
          ? <><span className={styles.spinner} /> Checking...</>
          : 'Check →'
        }
      </button>
    </form>
  )
}

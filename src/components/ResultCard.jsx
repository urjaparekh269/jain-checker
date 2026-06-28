import styles from './ResultCard.module.css'

export default function ResultCard({ result }) {
  if (!result.found) {
    return (
      <div className={styles.card}>
        <div className={`${styles.verdict} ${styles.unknown}`}>
          <span className={styles.verdictIcon}>❓</span>
          <div>
            <p className={styles.verdictTitle}>Product not found</p>
            <p className={styles.verdictSub}>
              Try a more specific name, e.g. brand + variant + country (e.g. "Oreo Original USA")
            </p>
          </div>
        </div>
      </div>
    )
  }

  const { product, ingredients, violations, uncertain, sourceNote } = result
  const isJain = violations.length === 0

  const violationSet = new Set(violations.map(v => v.ingredient.toLowerCase().trim()))
  const uncertainSet = new Set((uncertain || []).map(u => u.toLowerCase().trim()))

  return (
    <div className={styles.card}>
      <p className={styles.productName}>{product}</p>

      <div className={`${styles.verdict} ${isJain ? styles.jain : styles.notJain}`}>
        <span className={styles.verdictIcon}>{isJain ? '✅' : '❌'}</span>
        <div>
          <p className={styles.verdictTitle}>
            {isJain ? 'Jain-friendly' : 'Not Jain-friendly'}
          </p>
          <p className={styles.verdictSub}>
            {isJain
              ? 'No non-Jain ingredients detected in the listed ingredients.'
              : `Contains ${violations.length} non-Jain ingredient${violations.length > 1 ? 's' : ''}: ${violations.map(v => v.ingredient).join(', ')}.`
            }
          </p>
        </div>
      </div>

      {uncertain && uncertain.length > 0 && (
        <div className={styles.warningBox}>
          ⚠️ <strong>Unverified ingredient{uncertain.length > 1 ? 's' : ''}:</strong>{' '}
          {uncertain.join(', ')} — could not confirm if Jain-safe. Check the label.
        </div>
      )}

      <p className={styles.sectionLabel}>Ingredients</p>
      <div className={styles.pillGrid}>
        {ingredients.map((ing, i) => {
          const lower = ing.toLowerCase().trim()
          const isBad = violationSet.has(lower)
          const isUncertain = !isBad && uncertainSet.has(lower)
          const cls = isBad ? styles.pillBad : isUncertain ? styles.pillWarn : styles.pillOk
          return (
            <span key={i} className={`${styles.pill} ${cls}`}>
              {isBad && <span className={styles.pillIcon}>✕</span>}
              {isUncertain && <span className={styles.pillIcon}>?</span>}
              {ing}
            </span>
          )
        })}
      </div>

      {sourceNote && (
        <p className={styles.sourceNote}>ℹ️ {sourceNote}</p>
      )}
    </div>
  )
}

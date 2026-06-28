import styles from './ResultCard.module.css'

export default function ResultCard({ result }) {
  if (!result.found) {
    return (
      <div className={styles.card}>
        <div className={`${styles.verdict} ${styles.unknown}`}>
          <span className={styles.verdictFlag}>?</span>
          <div>
            <p className={styles.verdictTitle}>Product not found</p>
            <p className={styles.verdictSub}>
              Try brand + variant, e.g. "Oreo Original USA" or "Maggi Mee Goreng Malaysia"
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
        <span className={styles.verdictFlag}>{isJain ? '⚑' : '⚑'}</span>
        <div>
          <p className={styles.verdictTitle}>
            {isJain ? 'Green Flag ✓' : 'Red Flag ✗'}
          </p>
          <p className={styles.verdictSub}>
            {isJain
              ? 'All clear — no non-Jain ingredients detected.'
              : `${violations.length} non-Jain ingredient${violations.length > 1 ? 's' : ''} found: ${violations.map(v => v.ingredient).join(', ')}.`
            }
          </p>
        </div>
      </div>

      {uncertain && uncertain.length > 0 && (
        <div className={styles.warningBox}>
          <span className={styles.warningIcon}>!</span>
          <div>
            <strong>Unverified:</strong>{' '}
            {uncertain.join(', ')} — exact contents unknown. Check the label.
          </div>
        </div>
      )}

      <div className={styles.ingredientsHeader}>
        <p className={styles.sectionLabel}>Ingredients</p>
        <span className={styles.ingredientCount}>{ingredients.length} total</span>
      </div>
      <div className={styles.pillGrid}>
        {ingredients.map((ing, i) => {
          const lower = ing.toLowerCase().trim()
          const isBad = violationSet.has(lower)
          const isUncertain = !isBad && uncertainSet.has(lower)
          const cls = isBad ? styles.pillBad : isUncertain ? styles.pillWarn : styles.pillOk
          return (
            <span key={i} className={`${styles.pill} ${cls}`}>
              {isBad && <span className={styles.pillMark}>✕</span>}
              {isUncertain && <span className={styles.pillMark}>?</span>}
              {ing}
            </span>
          )
        })}
      </div>

      {sourceNote && (
        <p className={styles.sourceNote}>{sourceNote}</p>
      )}
    </div>
  )
}

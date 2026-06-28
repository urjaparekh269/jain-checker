import styles from './History.module.css'

export default function History({ items, onRecheck }) {
  if (!items.length) return null

  return (
    <section>
      <p className={styles.label}>Recent checks</p>
      <div className={styles.list}>
        {items.map(item => (
          <button
            key={item.id}
            className={styles.item}
            onClick={() => onRecheck(item.query)}
          >
            <span className={styles.badge}>
              {item.violations?.length === 0 ? '✅' : '❌'}
            </span>
            <span className={styles.name}>{item.product || item.query}</span>
            {item.violations?.length > 0 && (
              <span className={styles.count}>{item.violations.length} issue{item.violations.length > 1 ? 's' : ''}</span>
            )}
          </button>
        ))}
      </div>
    </section>
  )
}

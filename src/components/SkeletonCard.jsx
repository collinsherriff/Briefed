export default function SkeletonCard() {
  return (
    <div className="card" style={styles.card}>
      {/* Image skeleton */}
      <div className="skeleton" style={styles.imageSkeleton} />

      {/* Content */}
      <div style={styles.content}>
        {/* Category pill */}
        <div className="skeleton" style={styles.pill} />
        {/* Title lines */}
        <div className="skeleton" style={styles.titleLine1} />
        <div className="skeleton" style={styles.titleLine2} />
        {/* Meta */}
        <div style={styles.metaRow}>
          <div className="skeleton" style={styles.metaChip} />
          <div className="skeleton" style={styles.metaChip} />
        </div>
      </div>
    </div>
  )
}

const styles = {
  card: {
    margin: '0 16px',
    pointerEvents: 'none',
  },
  imageSkeleton: {
    width: '100%',
    aspectRatio: '16 / 9',
    borderRadius: 0,
  },
  content: {
    padding: '12px 14px 14px',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  pill: {
    width: 70,
    height: 20,
    borderRadius: 999,
  },
  titleLine1: {
    width: '100%',
    height: 18,
  },
  titleLine2: {
    width: '75%',
    height: 18,
  },
  metaRow: {
    display: 'flex',
    gap: 8,
    marginTop: 2,
  },
  metaChip: {
    width: 60,
    height: 14,
    borderRadius: 4,
  },
}

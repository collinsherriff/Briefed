import { useState } from 'react'

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export default function ArticleCard({ article, onPress, onBookmark, isSaved }) {
  const [imgError, setImgError] = useState(false)

  return (
    <div className="card" style={styles.card} onClick={() => onPress(article)}>
      {/* Image */}
      <div style={styles.imageWrap}>
        {!imgError && article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            style={styles.image}
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div style={styles.imageFallback}>
            <span style={{ fontSize: 32 }}>📰</span>
          </div>
        )}

        {/* Bookmark button — overlaid top-right */}
        <button
          style={styles.bookmarkBtn}
          onClick={e => { e.stopPropagation(); onBookmark(article) }}
          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark article'}
        >
          <BookmarkIcon filled={isSaved} />
        </button>
      </div>

      {/* Content */}
      <div style={styles.content}>
        <span className="pill pill-accent" style={{ alignSelf: 'flex-start' }}>
          {article.category}
        </span>
        <h3 style={styles.title}>{article.title}</h3>
        <div style={styles.meta}>
          <span style={styles.source}>{article.source}</span>
          <span style={styles.dot}>·</span>
          <span style={styles.time}>{timeAgo(article.publishedAt)}</span>
        </div>
      </div>
    </div>
  )
}

function BookmarkIcon({ filled }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  )
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    margin: '0 16px',
  },
  imageWrap: {
    position: 'relative',
    width: '100%',
    aspectRatio: '16 / 9',
    background: 'var(--color-surface)',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  imageFallback: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--color-surface)',
  },
  bookmarkBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: '50%',
    background: 'rgba(0,0,0,0.45)',
    backdropFilter: 'blur(4px)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#FFFFFF',
    transition: 'transform 0.15s ease',
  },
  content: {
    padding: '12px 14px 14px',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  title: {
    fontSize: 17,
    fontWeight: 700,
    color: 'var(--color-primary)',
    lineHeight: 1.3,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
  },
  source: {
    fontSize: 13,
    color: 'var(--color-secondary)',
    fontWeight: 500,
  },
  dot: {
    fontSize: 13,
    color: 'var(--color-secondary)',
  },
  time: {
    fontSize: 13,
    color: 'var(--color-secondary)',
  },
}

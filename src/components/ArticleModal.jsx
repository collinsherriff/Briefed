import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

function formatDate(dateStr) {
  if (!dateStr) return ''
  try {
    return new Date(dateStr).toLocaleDateString('en-GB', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export default function ArticleModal({ article, onClose, onBookmark, isSaved }) {
  const { preferences } = useAuth()
  const overlayRef = useRef(null)
  const [imgError, setImgError] = useState(false)
  const readingStyle = preferences?.reading_style || 'summary'

  // Close on overlay click
  function handleOverlayClick(e) {
    if (e.target === overlayRef.current) onClose()
  }

  // Close on Escape
  useEffect(() => {
    const handler = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  // Prevent body scroll while open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const description = article.description || ''
  const displayText = readingStyle === 'quick'
    ? ''
    : readingStyle === 'summary'
      ? description.slice(0, 300) + (description.length > 300 ? '…' : '')
      : description

  return (
    <div
      ref={overlayRef}
      style={styles.overlay}
      onClick={handleOverlayClick}
      className="anim-fade-in"
    >
      <div style={styles.sheet} className="anim-slide-up">
        {/* Drag handle */}
        <div style={styles.dragHandle} />

        {/* Header row */}
        <div style={styles.header}>
          <button style={styles.closeBtn} onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
          <button
            style={{ ...styles.headerBtn, color: isSaved ? 'var(--color-accent)' : 'var(--color-secondary)' }}
            onClick={() => onBookmark(article)}
            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark'}
          >
            <BookmarkIcon filled={isSaved} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="scroll-area">
          {/* Hero image */}
          {!imgError && article.imageUrl ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              style={styles.heroImage}
              onError={() => setImgError(true)}
            />
          ) : (
            <div style={styles.heroFallback}>
              <span style={{ fontSize: 48 }}>📰</span>
            </div>
          )}

          <div style={styles.body}>
            {/* Category + source */}
            <div style={styles.metaRow}>
              <span className="pill pill-accent">{article.category}</span>
              <span style={styles.sourceName}>{article.source}</span>
            </div>

            {/* Headline */}
            <h1 style={styles.headline}>{article.title}</h1>

            {/* Date */}
            <p style={styles.date}>{formatDate(article.publishedAt)}</p>

            {/* Body text */}
            {displayText && (
              <p style={styles.bodyText}>{displayText}</p>
            )}
            {readingStyle === 'quick' && (
              <p style={styles.quickHint}>You're in Quick mode — just the headline. Change this in your profile.</p>
            )}
          </div>
        </div>

        {/* CTA */}
        <div style={styles.ctaWrap}>
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
            style={styles.readBtn}
            onClick={e => e.stopPropagation()}
          >
            Read Full Article →
          </a>
        </div>
      </div>
    </div>
  )
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function BookmarkIcon({ filled }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  )
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'flex-end',
    zIndex: 100,
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    margin: '0 auto',
    maxHeight: '94dvh',
    background: 'var(--color-bg)',
    borderRadius: '20px 20px 0 0',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  dragHandle: {
    width: 36,
    height: 5,
    borderRadius: 3,
    background: 'var(--color-border)',
    margin: '12px auto 0',
    flexShrink: 0,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 16px 4px',
    flexShrink: 0,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: '50%',
    background: 'var(--color-surface)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--color-primary)',
    flexShrink: 0,
  },
  headerBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  heroImage: {
    width: '100%',
    aspectRatio: '16/9',
    objectFit: 'cover',
    display: 'block',
    flexShrink: 0,
  },
  heroFallback: {
    width: '100%',
    aspectRatio: '16/9',
    background: 'var(--color-surface)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: '16px 16px 8px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  sourceName: {
    fontSize: 14,
    color: 'var(--color-secondary)',
    fontWeight: 500,
  },
  headline: {
    fontSize: 22,
    fontWeight: 800,
    lineHeight: 1.25,
    color: 'var(--color-primary)',
  },
  date: {
    fontSize: 13,
    color: 'var(--color-secondary)',
  },
  bodyText: {
    fontSize: 16,
    lineHeight: 1.65,
    color: 'var(--color-primary)',
  },
  quickHint: {
    fontSize: 14,
    color: 'var(--color-secondary)',
    fontStyle: 'italic',
  },
  ctaWrap: {
    padding: '12px 16px',
    paddingBottom: 'max(12px, env(safe-area-inset-bottom))',
    borderTop: '1px solid var(--color-border)',
    background: 'var(--color-bg)',
    flexShrink: 0,
  },
  readBtn: {
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    borderRadius: 'var(--radius-btn)',
    fontSize: 17,
    fontWeight: 600,
    background: 'var(--color-accent)',
    color: '#FFF',
  },
}

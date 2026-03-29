import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import ArticleModal from '../components/ArticleModal'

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

export default function SavedScreen() {
  const { user } = useAuth()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedArticle, setSelectedArticle] = useState(null)

  useEffect(() => {
    if (!user) return
    loadSaved()
  }, [user])

  async function loadSaved() {
    setLoading(true)
    const { data } = await supabase
      .from('saved_articles')
      .select('*')
      .eq('user_id', user.id)
      .order('saved_at', { ascending: false })
    setArticles(data || [])
    setLoading(false)
  }

  async function handleDelete(articleUrl) {
    setArticles(prev => prev.filter(a => a.article_url !== articleUrl))
    await supabase
      .from('saved_articles')
      .delete()
      .eq('user_id', user.id)
      .eq('article_url', articleUrl)
  }

  function handleBookmark(article) {
    handleDelete(article.url || article.article_url)
    if (selectedArticle) setSelectedArticle(null)
  }

  const normalise = (a) => ({
    id: a.id,
    title: a.title,
    description: a.description,
    imageUrl: a.image_url,
    url: a.article_url,
    source: a.source,
    category: a.category,
    publishedAt: a.saved_at,
  })

  return (
    <div style={styles.screen}>
      <div style={styles.header}>
        <h1 style={styles.title}>Saved</h1>
      </div>

      <div className="scroll-area" style={styles.list}>
        {loading ? (
          <div style={styles.loadingWrap}>
            <div style={{ fontSize: 36 }}>⏳</div>
          </div>
        ) : articles.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {articles.map(a => (
              <SwipeableCard
                key={a.id}
                article={a}
                onPress={() => setSelectedArticle(normalise(a))}
                onDelete={() => handleDelete(a.article_url)}
              />
            ))}
            <div style={{ height: 16 }} />
          </>
        )}
      </div>

      {selectedArticle && (
        <ArticleModal
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
          onBookmark={handleBookmark}
          isSaved={true}
        />
      )}
    </div>
  )
}

function SwipeableCard({ article, onPress, onDelete }) {
  const [swipeX, setSwipeX] = useState(0)
  const [swiping, setSwiping] = useState(false)
  const [removing, setRemoving] = useState(false)
  const startXRef = useRef(null)
  const [imgError, setImgError] = useState(false)

  const THRESHOLD = 90

  function onTouchStart(e) {
    startXRef.current = e.touches[0].clientX
    setSwiping(false)
  }

  function onTouchMove(e) {
    if (startXRef.current === null) return
    const dx = e.touches[0].clientX - startXRef.current
    if (dx < 0) {
      setSwiping(true)
      setSwipeX(Math.max(dx, -160))
    }
  }

  function onTouchEnd() {
    if (swipeX < -THRESHOLD) {
      confirmDelete()
    } else {
      setSwipeX(0)
      setSwiping(false)
    }
    startXRef.current = null
  }

  async function confirmDelete() {
    setRemoving(true)
    setTimeout(() => onDelete(), 280)
  }

  const showDeleteBtn = swipeX < -40

  return (
    <div
      style={{
        ...styles.swipeContainer,
        opacity: removing ? 0 : 1,
        transform: removing ? 'translateX(-100%)' : 'none',
        transition: removing ? 'opacity 0.28s ease, transform 0.28s ease' : 'none',
      }}
    >
      {/* Delete background */}
      <div style={styles.deleteBg}>
        <span style={{ color: '#FFF', fontSize: 13, fontWeight: 700 }}>Remove</span>
      </div>

      {/* Card */}
      <div
        style={{
          ...styles.cardWrap,
          transform: `translateX(${swipeX}px)`,
          transition: swiping ? 'none' : 'transform 0.3s ease',
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onClick={() => { if (!swiping || swipeX === 0) onPress() }}
      >
        <div className="card" style={styles.card}>
          <div style={styles.imageWrap}>
            {!imgError && article.image_url ? (
              <img
                src={article.image_url}
                alt={article.title}
                style={styles.image}
                onError={() => setImgError(true)}
                loading="lazy"
              />
            ) : (
              <div style={styles.imageFallback}><span style={{ fontSize: 28 }}>📰</span></div>
            )}
          </div>
          <div style={styles.cardContent}>
            <span className="pill pill-accent" style={{ alignSelf: 'flex-start' }}>{article.category}</span>
            <p style={styles.cardTitle}>{article.title}</p>
            <div style={styles.cardMeta}>
              <span style={styles.metaText}>{article.source}</span>
              <span style={styles.metaDot}>·</span>
              <span style={styles.metaText}>{timeAgo(article.saved_at)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div style={styles.empty}>
      <span style={{ fontSize: 56 }}>🔖</span>
      <p style={styles.emptyTitle}>No saved articles yet</p>
      <p style={styles.emptySub}>Tap the bookmark on any story.</p>
    </div>
  )
}

const styles = {
  screen: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    background: 'var(--color-bg)',
    overflow: 'hidden',
  },
  header: {
    padding: '20px 16px 12px',
    borderBottom: '1px solid var(--color-border)',
    flexShrink: 0,
  },
  title: {
    fontSize: 28,
    fontWeight: 800,
  },
  list: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
    paddingTop: 16,
  },
  loadingWrap: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 60,
  },
  swipeContainer: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 'var(--radius-card)',
    margin: '0 16px',
  },
  deleteBg: {
    position: 'absolute',
    inset: 0,
    background: 'var(--color-destructive)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 24,
    borderRadius: 'var(--radius-card)',
  },
  cardWrap: {
    position: 'relative',
    zIndex: 1,
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    margin: 0,
    borderRadius: 'var(--radius-card)',
  },
  imageWrap: {
    width: '100%',
    aspectRatio: '16/9',
    background: 'var(--color-surface)',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  imageFallback: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--color-surface)',
  },
  cardContent: {
    padding: '12px 14px 14px',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: 'var(--color-primary)',
    lineHeight: 1.3,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  cardMeta: {
    display: 'flex',
    gap: 4,
    alignItems: 'center',
  },
  metaText: {
    fontSize: 13,
    color: 'var(--color-secondary)',
  },
  metaDot: {
    fontSize: 13,
    color: 'var(--color-secondary)',
  },
  empty: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 32px',
    gap: 12,
    textAlign: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: 'var(--color-primary)',
  },
  emptySub: {
    fontSize: 15,
    color: 'var(--color-secondary)',
  },
}

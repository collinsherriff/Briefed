import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { fetchNews } from '../lib/newsdata'
import { supabase } from '../lib/supabase'
import ArticleCard from '../components/ArticleCard'
import SkeletonCard from '../components/SkeletonCard'
import ArticleModal from '../components/ArticleModal'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

function todayLabel() {
  return new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  })
}

export default function FeedScreen() {
  const { user, preferences } = useAuth()
  const [activeTab, setActiveTab] = useState('world')
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [nextPage, setNextPage] = useState(null)
  const [savedIds, setSavedIds] = useState(new Set())
  const [selectedArticle, setSelectedArticle] = useState(null)

  // Load saved article IDs for bookmark state
  useEffect(() => {
    if (!user) return
    supabase
      .from('saved_articles')
      .select('article_url')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (data) setSavedIds(new Set(data.map(a => a.article_url)))
      })
  }, [user])

  const loadArticles = useCallback(async (tab) => {
    setLoading(true)
    setNextPage(null)
    const country = preferences?.country || 'gb'
    const categories = preferences?.categories || ['World', 'Technology']
    const { articles: fetched, nextPage: np } = await fetchNews({ country, categories, tab })
    setArticles(fetched)
    setNextPage(np)
    setLoading(false)
  }, [preferences])

  useEffect(() => {
    loadArticles(activeTab)
  }, [activeTab, loadArticles])

  async function handleLoadMore() {
    if (!nextPage || loadingMore) return
    setLoadingMore(true)
    const country = preferences?.country || 'gb'
    const categories = preferences?.categories || ['World', 'Technology']
    const { articles: more, nextPage: np } = await fetchNews({ country, categories, tab: activeTab, page: nextPage })
    setArticles(prev => [...prev, ...more])
    setNextPage(np)
    setLoadingMore(false)
  }

  async function handleBookmark(article) {
    if (!user) return
    const isAlreadySaved = savedIds.has(article.url)

    if (isAlreadySaved) {
      setSavedIds(prev => { const s = new Set(prev); s.delete(article.url); return s })
      await supabase
        .from('saved_articles')
        .delete()
        .eq('user_id', user.id)
        .eq('article_url', article.url)
    } else {
      setSavedIds(prev => new Set([...prev, article.url]))
      await supabase.from('saved_articles').insert({
        user_id: user.id,
        article_url: article.url,
        title: article.title,
        description: article.description,
        image_url: article.imageUrl,
        source: article.source,
        category: article.category,
        saved_at: new Date().toISOString(),
      })
    }
  }

  return (
    <div style={styles.screen}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.greeting}>{greeting()}</h1>
        <p style={styles.date}>{todayLabel()}</p>

        {/* Tabs */}
        <div style={styles.tabs}>
          {['world', 'local'].map(tab => (
            <button
              key={tab}
              style={{
                ...styles.tab,
                ...(activeTab === tab ? styles.tabActive : {}),
              }}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'world' ? 'World' : 'Local'}
            </button>
          ))}
        </div>
      </div>

      {/* Feed */}
      <div className="scroll-area" style={styles.feed}>
        {loading ? (
          <div style={styles.cardList}>
            {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : articles.length === 0 ? (
          <EmptyState />
        ) : (
          <div style={styles.cardList}>
            {articles.map(article => (
              <ArticleCard
                key={article.id}
                article={article}
                onPress={setSelectedArticle}
                onBookmark={handleBookmark}
                isSaved={savedIds.has(article.url)}
              />
            ))}

            {nextPage && (
              <div style={styles.loadMoreWrap}>
                <button
                  className="btn btn-ghost"
                  style={styles.loadMoreBtn}
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? 'Loading…' : 'Load more'}
                </button>
              </div>
            )}

            <div style={{ height: 16 }} />
          </div>
        )}
      </div>

      {/* Article detail modal */}
      {selectedArticle && (
        <ArticleModal
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
          onBookmark={handleBookmark}
          isSaved={savedIds.has(selectedArticle.url)}
        />
      )}
    </div>
  )
}

function EmptyState() {
  return (
    <div style={styles.emptyState}>
      <span style={{ fontSize: 56 }}>🗞️</span>
      <p style={styles.emptyTitle}>Nothing here yet</p>
      <p style={styles.emptySubtitle}>Try updating your preferences in your profile.</p>
    </div>
  )
}

const styles = {
  screen: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    background: 'var(--color-bg)',
  },
  header: {
    padding: '20px 16px 0',
    background: 'var(--color-bg)',
    flexShrink: 0,
    borderBottom: '1px solid var(--color-border)',
    paddingBottom: 0,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 800,
    color: 'var(--color-primary)',
    lineHeight: 1.1,
  },
  date: {
    fontSize: 15,
    color: 'var(--color-secondary)',
    marginTop: 2,
    marginBottom: 16,
  },
  tabs: {
    display: 'flex',
    gap: 0,
  },
  tab: {
    background: 'none',
    border: 'none',
    borderBottom: '2.5px solid transparent',
    padding: '8px 16px 10px',
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    color: 'var(--color-secondary)',
    fontFamily: 'var(--font-heading)',
    transition: 'color 0.15s ease, border-color 0.15s ease',
    marginBottom: -1,
  },
  tabActive: {
    color: 'var(--color-accent)',
    borderBottomColor: 'var(--color-accent)',
  },
  feed: {
    flex: 1,
  },
  cardList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    paddingTop: 16,
  },
  emptyState: {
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
  emptySubtitle: {
    fontSize: 15,
    color: 'var(--color-secondary)',
  },
  loadMoreWrap: {
    padding: '0 16px',
  },
  loadMoreBtn: {
    width: '100%',
  },
}

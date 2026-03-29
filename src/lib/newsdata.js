const API_KEY = import.meta.env.VITE_NEWSDATA_API_KEY
const BASE_URL = 'https://newsdata.io/api/1/news'

// Map our category names to NewsData.io category slugs
const CATEGORY_MAP = {
  Technology: 'technology',
  Business: 'business',
  Sports: 'sports',
  Science: 'science',
  Entertainment: 'entertainment',
  Health: 'health',
  Politics: 'politics',
  World: 'world',
}

/**
 * Fetch news articles from NewsData.io
 * @param {Object} options
 * @param {string} options.country   - ISO country code e.g. "gb", "us"
 * @param {string[]} options.categories - Array of our category names
 * @param {'local'|'world'} options.tab  - Which feed tab
 * @param {string} [options.page]    - Pagination cursor
 */
export async function fetchNews({ country = 'gb', categories = ['world'], tab = 'world', page = null }) {
  if (!API_KEY) {
    console.warn('VITE_NEWSDATA_API_KEY not set — returning mock data')
    return getMockArticles()
  }

  const params = new URLSearchParams({
    apikey: API_KEY,
    language: 'en',
    image: '1',
  })

  // Local tab uses the user's country; World tab drops the country filter
  if (tab === 'local' && country) {
    params.set('country', country.toLowerCase())
  }

  const mappedCats = categories
    .map(c => CATEGORY_MAP[c])
    .filter(Boolean)

  if (mappedCats.length > 0) {
    params.set('category', mappedCats.join(','))
  }

  if (page) {
    params.set('page', page)
  }

  try {
    const res = await fetch(`${BASE_URL}?${params.toString()}`)
    if (!res.ok) throw new Error(`NewsData API error: ${res.status}`)
    const data = await res.json()

    const articles = (data.results || [])
      .filter(a => a.title && a.image_url)
      .map(normaliseArticle)

    return { articles, nextPage: data.nextPage || null }
  } catch (err) {
    console.error('fetchNews failed:', err)
    return getMockArticles()
  }
}

function normaliseArticle(raw) {
  return {
    id: raw.article_id || raw.link,
    title: raw.title,
    description: raw.description || '',
    imageUrl: raw.image_url,
    url: raw.link,
    source: raw.source_id || raw.source_name || 'Unknown',
    category: raw.category?.[0] || 'world',
    publishedAt: raw.pubDate,
  }
}

// Fallback mock data so the UI is always previewable
function getMockArticles() {
  const mocks = [
    {
      id: 'mock-1',
      title: 'Connect your NewsData.io API key to see live headlines',
      description: 'Add your VITE_NEWSDATA_API_KEY to the .env file and restart the dev server to load real articles.',
      imageUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&q=80',
      url: 'https://newsdata.io',
      source: 'Briefed',
      category: 'technology',
      publishedAt: new Date().toISOString(),
    },
    {
      id: 'mock-2',
      title: 'Global markets show resilience amid economic uncertainty',
      description: 'Investors remained cautiously optimistic as major indices edged higher following positive jobs data.',
      imageUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80',
      url: '#',
      source: 'Financial Times',
      category: 'business',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: 'mock-3',
      title: 'Scientists discover new species in the deep ocean',
      description: 'A research expedition has returned with footage of several previously unknown deep-sea creatures.',
      imageUrl: 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=800&q=80',
      url: '#',
      source: 'Nature',
      category: 'science',
      publishedAt: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: 'mock-4',
      title: 'Tech giants announce new AI partnerships for 2025',
      description: 'Several leading technology companies have formed strategic alliances to accelerate artificial intelligence development.',
      imageUrl: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800&q=80',
      url: '#',
      source: 'TechCrunch',
      category: 'technology',
      publishedAt: new Date(Date.now() - 10800000).toISOString(),
    },
  ]
  return { articles: mocks, nextPage: null }
}

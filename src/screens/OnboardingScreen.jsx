import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

const COUNTRIES = [
  { code: 'gb', name: 'United Kingdom' },
  { code: 'us', name: 'United States' },
  { code: 'au', name: 'Australia' },
  { code: 'ca', name: 'Canada' },
  { code: 'za', name: 'South Africa' },
  { code: 'in', name: 'India' },
  { code: 'ng', name: 'Nigeria' },
  { code: 'ke', name: 'Kenya' },
  { code: 'de', name: 'Germany' },
  { code: 'fr', name: 'France' },
  { code: 'jp', name: 'Japan' },
  { code: 'br', name: 'Brazil' },
  { code: 'mx', name: 'Mexico' },
  { code: 'ae', name: 'United Arab Emirates' },
  { code: 'sg', name: 'Singapore' },
  { code: 'nz', name: 'New Zealand' },
  { code: 'ie', name: 'Ireland' },
  { code: 'it', name: 'Italy' },
  { code: 'es', name: 'Spain' },
  { code: 'nl', name: 'Netherlands' },
]

const CATEGORIES = [
  'Technology', 'Business', 'Sports', 'Science',
  'Entertainment', 'Health', 'Politics', 'World',
]

const READING_STYLES = [
  { id: 'quick', icon: '⚡', label: 'Quick', desc: 'Just the headline' },
  { id: 'summary', icon: '📝', label: 'Summary', desc: 'A paragraph overview' },
  { id: 'full', icon: '📖', label: 'Full', desc: 'Everything available' },
]

const DEFAULTS = { country: 'gb', categories: ['World', 'Technology'], reading_style: 'summary' }

export default function OnboardingScreen({ onComplete }) {
  const { savePreferences } = useAuth()
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState('right') // for slide animation
  const [country, setCountry] = useState('gb')
  const [countrySearch, setCountrySearch] = useState('')
  const [categories, setCategories] = useState(['World', 'Technology'])
  const [readingStyle, setReadingStyle] = useState('summary')
  const [saving, setSaving] = useState(false)

  const filteredCountries = COUNTRIES.filter(c =>
    c.name.toLowerCase().includes(countrySearch.toLowerCase())
  )

  function goNext() {
    setDirection('right')
    setStep(s => s + 1)
  }

  function goBack() {
    setDirection('left')
    setStep(s => s - 1)
  }

  function toggleCategory(cat) {
    setCategories(prev => {
      if (prev.includes(cat)) return prev.filter(c => c !== cat)
      if (prev.length >= 4) return prev
      return [...prev, cat]
    })
  }

  async function handleFinish() {
    setSaving(true)
    await savePreferences({ country, categories, reading_style: readingStyle })
    setSaving(false)
    onComplete()
  }

  async function handleSkip() {
    setSaving(true)
    await savePreferences(DEFAULTS)
    setSaving(false)
    onComplete()
  }

  const animClass = direction === 'right' ? 'anim-slide-right' : 'anim-slide-left'

  return (
    <div style={styles.container}>
      {/* Progress bar */}
      <div style={styles.progressBar}>
        {[0, 1, 2].map(i => (
          <div
            key={i}
            style={{
              ...styles.progressSegment,
              background: i <= step ? 'var(--color-accent)' : 'var(--color-border)',
            }}
          />
        ))}
      </div>

      <p style={styles.stepLabel}>Step {step + 1} of 3</p>

      {/* Step content */}
      <div key={step} className={animClass} style={styles.stepContent}>
        {step === 0 && (
          <StepCountry
            country={country}
            setCountry={setCountry}
            search={countrySearch}
            setSearch={setCountrySearch}
            filtered={filteredCountries}
          />
        )}
        {step === 1 && (
          <StepCategories categories={categories} toggle={toggleCategory} />
        )}
        {step === 2 && (
          <StepReadingStyle selected={readingStyle} setSelected={setReadingStyle} />
        )}
      </div>

      {/* Navigation */}
      <div style={styles.navRow}>
        {step > 0
          ? <button className="btn btn-ghost" style={{ minWidth: 90 }} onClick={goBack}>Back</button>
          : <div />
        }

        {step < 2
          ? <button className="btn btn-primary" style={{ minWidth: 140 }} onClick={goNext}>Continue</button>
          : <button className="btn btn-primary" style={{ minWidth: 140 }} disabled={saving} onClick={handleFinish}>
              {saving ? 'Saving…' : 'Get started'}
            </button>
        }
      </div>

      <button style={styles.skipBtn} onClick={handleSkip} disabled={saving}>
        Skip setup
      </button>
    </div>
  )
}

/* ---- Sub-steps ---- */

function StepCountry({ country, setCountry, search, setSearch, filtered }) {
  return (
    <div style={styles.step}>
      <h2 style={styles.stepTitle}>Where are you based?</h2>
      <p style={styles.stepSubtitle}>We'll use this to find local news for you.</p>

      <input
        className="input-field"
        type="text"
        placeholder="Search countries…"
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ marginBottom: 12 }}
      />

      <div style={styles.countryList}>
        {filtered.map(c => (
          <button
            key={c.code}
            style={{
              ...styles.countryItem,
              background: country === c.code ? 'var(--color-accent)' : 'var(--color-surface)',
              color: country === c.code ? '#FFF' : 'var(--color-primary)',
            }}
            onClick={() => setCountry(c.code)}
          >
            {c.name}
          </button>
        ))}
      </div>
    </div>
  )
}

function StepCategories({ categories, toggle }) {
  return (
    <div style={styles.step}>
      <h2 style={styles.stepTitle}>What are you into?</h2>
      <p style={styles.stepSubtitle}>Pick up to 4 topics you care about.</p>
      <div style={styles.pillGrid}>
        {CATEGORIES.map(cat => {
          const selected = categories.includes(cat)
          const disabled = !selected && categories.length >= 4
          return (
            <button
              key={cat}
              style={{
                ...styles.categoryPill,
                background: selected ? 'var(--color-accent)' : 'var(--color-surface)',
                color: selected ? '#FFF' : 'var(--color-primary)',
                opacity: disabled ? 0.4 : 1,
              }}
              onClick={() => toggle(cat)}
              disabled={disabled}
            >
              {cat}
            </button>
          )
        })}
      </div>
      <p style={{ color: 'var(--color-secondary)', fontSize: 13, marginTop: 12 }}>
        {categories.length}/4 selected
      </p>
    </div>
  )
}

function StepReadingStyle({ selected, setSelected }) {
  return (
    <div style={styles.step}>
      <h2 style={styles.stepTitle}>How do you like your news?</h2>
      <p style={styles.stepSubtitle}>Choose your preferred reading depth.</p>
      <div style={styles.styleCards}>
        {READING_STYLES.map(s => (
          <button
            key={s.id}
            style={{
              ...styles.styleCard,
              border: selected === s.id
                ? '2px solid var(--color-accent)'
                : '2px solid var(--color-border)',
              background: selected === s.id
                ? 'color-mix(in srgb, var(--color-accent) 10%, var(--color-surface))'
                : 'var(--color-surface)',
            }}
            onClick={() => setSelected(s.id)}
          >
            <span style={styles.styleIcon}>{s.icon}</span>
            <span style={{ fontWeight: 700, fontSize: 17, color: 'var(--color-primary)' }}>{s.label}</span>
            <span style={{ fontSize: 14, color: 'var(--color-secondary)' }}>{s.desc}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

const styles = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px 16px',
    background: 'var(--color-bg)',
    overflow: 'hidden',
  },
  progressBar: {
    display: 'flex',
    gap: 6,
    marginBottom: 8,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    transition: 'background 0.3s ease',
  },
  stepLabel: {
    fontSize: 13,
    color: 'var(--color-secondary)',
    marginBottom: 16,
  },
  stepContent: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  step: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  stepTitle: {
    fontSize: 26,
    fontWeight: 800,
    marginBottom: 6,
  },
  stepSubtitle: {
    fontSize: 15,
    color: 'var(--color-secondary)',
    marginBottom: 20,
  },
  countryList: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    paddingRight: 4,
    scrollbarWidth: 'none',
  },
  countryItem: {
    minHeight: 44,
    padding: '10px 16px',
    borderRadius: 12,
    border: 'none',
    textAlign: 'left',
    fontSize: 16,
    fontFamily: 'var(--font-heading)',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
  },
  pillGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryPill: {
    minHeight: 44,
    padding: '10px 20px',
    borderRadius: 22,
    border: 'none',
    fontSize: 15,
    fontWeight: 600,
    fontFamily: 'var(--font-heading)',
    cursor: 'pointer',
    transition: 'background 0.15s ease, opacity 0.15s',
  },
  styleCards: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  styleCard: {
    minHeight: 80,
    borderRadius: 14,
    padding: '16px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 4,
    cursor: 'pointer',
    fontFamily: 'var(--font-heading)',
    transition: 'border-color 0.15s ease, background 0.15s ease',
    textAlign: 'left',
  },
  styleIcon: {
    fontSize: 24,
    marginBottom: 2,
  },
  navRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    paddingTop: 8,
  },
  skipBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-secondary)',
    fontSize: 14,
    cursor: 'pointer',
    padding: '8px 0',
    textAlign: 'center',
    fontFamily: 'var(--font-heading)',
    marginTop: 8,
  },
}

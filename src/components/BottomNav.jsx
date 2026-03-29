const TABS = [
  { id: 'feed', label: 'Feed', icon: FeedIcon },
  { id: 'saved', label: 'Saved', icon: SavedIcon },
  { id: 'profile', label: 'Profile', icon: ProfileIcon },
]

export default function BottomNav({ active, onChange }) {
  return (
    <nav style={styles.nav}>
      {TABS.map(tab => {
        const isActive = active === tab.id
        const Icon = tab.icon
        return (
          <button
            key={tab.id}
            style={{
              ...styles.tab,
              color: isActive ? 'var(--color-accent)' : 'var(--color-secondary)',
            }}
            onClick={() => onChange(tab.id)}
            aria-label={tab.label}
          >
            <Icon active={isActive} />
            <span style={{ ...styles.label, fontWeight: isActive ? 600 : 400 }}>
              {tab.label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}

function FeedIcon({ active }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="8" height="8" rx="2" fill={active ? 'var(--color-accent)' : 'none'} stroke="currentColor" strokeWidth="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" fill={active ? 'var(--color-accent)' : 'none'} stroke="currentColor" strokeWidth="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" fill={active ? 'var(--color-accent)' : 'none'} stroke="currentColor" strokeWidth="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" fill={active ? 'var(--color-accent)' : 'none'} stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

function SavedIcon({ active }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill={active ? 'var(--color-accent)' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  )
}

function ProfileIcon({ active }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" fill={active ? 'var(--color-accent)' : 'none'} stroke="currentColor" />
      <circle cx="12" cy="7" r="4" fill={active ? 'var(--color-accent)' : 'none'} stroke="currentColor" />
    </svg>
  )
}

const styles = {
  nav: {
    display: 'flex',
    borderTop: '1px solid var(--color-border)',
    background: 'var(--color-bg)',
    paddingBottom: 'env(safe-area-inset-bottom, 8px)',
  },
  tab: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
    padding: '10px 0 6px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'var(--font-heading)',
    transition: 'color 0.15s ease',
    minHeight: 56,
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.2,
  },
}

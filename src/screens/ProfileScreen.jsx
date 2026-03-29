import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useTheme } from '../contexts/ThemeContext'

function formatDate(dateStr) {
  if (!dateStr) return 'Unknown'
  try {
    return new Date(dateStr).toLocaleDateString('en-GB', {
      month: 'long', year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export default function ProfileScreen({ onEditPreferences }) {
  const { user, preferences, signOut } = useAuth()
  const { theme, setTheme } = useTheme()
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    await signOut()
  }

  const categories = preferences?.categories || []
  const memberSince = user?.created_at ? formatDate(user.created_at) : 'Unknown'

  return (
    <div style={styles.screen}>
      <div style={styles.header}>
        <h1 style={styles.title}>Profile</h1>
      </div>

      <div className="scroll-area">
        {/* User info card */}
        <div style={styles.section}>
          <div style={styles.userCard}>
            <div style={styles.avatar}>
              <span style={styles.avatarLetter}>
                {user?.email?.[0]?.toUpperCase() || '?'}
              </span>
            </div>
            <div>
              <p style={styles.email}>{user?.email}</p>
              <p style={styles.memberSince}>Member since {memberSince}</p>
            </div>
          </div>
        </div>

        <div style={styles.divider} />

        {/* Interests */}
        <div style={styles.section}>
          <p style={styles.sectionLabel}>Your Interests</p>
          {categories.length > 0 ? (
            <div style={styles.pillRow}>
              {categories.map(cat => (
                <span key={cat} className="pill" style={styles.interestPill}>{cat}</span>
              ))}
            </div>
          ) : (
            <p style={styles.noData}>No interests set yet.</p>
          )}
        </div>

        <div style={styles.divider} />

        {/* Settings rows */}
        <div style={styles.section}>
          <p style={styles.sectionLabel}>Settings</p>

          {/* Edit preferences */}
          <button style={styles.row} onClick={onEditPreferences}>
            <div style={styles.rowLeft}>
              <span style={styles.rowIcon}>🎛️</span>
              <span style={styles.rowLabel}>Edit Preferences</span>
            </div>
            <ChevronRight />
          </button>

          <div style={styles.insetDivider} />

          {/* Appearance */}
          <div style={styles.row}>
            <div style={styles.rowLeft}>
              <span style={styles.rowIcon}>🌓</span>
              <span style={styles.rowLabel}>Appearance</span>
            </div>
            <ThemeToggle theme={theme} setTheme={setTheme} />
          </div>
        </div>

        <div style={styles.divider} />

        {/* Sign out */}
        <div style={styles.section}>
          <button
            style={styles.signOutBtn}
            onClick={handleSignOut}
            disabled={signingOut}
          >
            {signingOut ? 'Signing out…' : 'Sign Out'}
          </button>
        </div>

        <div style={{ height: 32 }} />
      </div>
    </div>
  )
}

function ThemeToggle({ theme, setTheme }) {
  const options = [
    { id: 'light', label: '☀️' },
    { id: 'system', label: '⚙️' },
    { id: 'dark', label: '🌙' },
  ]

  return (
    <div style={toggle.wrap}>
      {options.map(opt => (
        <button
          key={opt.id}
          style={{
            ...toggle.btn,
            background: theme === opt.id ? 'var(--color-accent)' : 'transparent',
            color: theme === opt.id ? '#FFF' : 'var(--color-secondary)',
          }}
          onClick={() => setTheme(opt.id)}
          title={opt.id}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-secondary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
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
  section: {
    padding: '16px 16px 8px',
  },
  divider: {
    height: 8,
    background: 'var(--color-surface)',
    borderTop: '1px solid var(--color-border)',
    borderBottom: '1px solid var(--color-border)',
  },
  insetDivider: {
    height: 1,
    background: 'var(--color-border)',
    margin: '0 0 0 44px',
  },
  userCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: '50%',
    background: 'var(--color-accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarLetter: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 700,
  },
  email: {
    fontSize: 16,
    fontWeight: 600,
    color: 'var(--color-primary)',
    wordBreak: 'break-word',
  },
  memberSince: {
    fontSize: 13,
    color: 'var(--color-secondary)',
    marginTop: 2,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--color-secondary)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  pillRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestPill: {
    background: 'var(--color-surface)',
    color: 'var(--color-primary)',
    border: '1px solid var(--color-border)',
    fontSize: 13,
    fontWeight: 600,
    padding: '5px 12px',
  },
  noData: {
    fontSize: 15,
    color: 'var(--color-secondary)',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0 0',
    width: '100%',
    fontFamily: 'var(--font-heading)',
    gap: 8,
  },
  rowLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  rowIcon: {
    fontSize: 18,
    width: 28,
    textAlign: 'center',
  },
  rowLabel: {
    fontSize: 16,
    color: 'var(--color-primary)',
    fontWeight: 400,
  },
  signOutBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-destructive)',
    fontSize: 17,
    cursor: 'pointer',
    padding: '4px 0',
    fontFamily: 'var(--font-heading)',
    textAlign: 'left',
  },
}

const toggle = {
  wrap: {
    display: 'flex',
    background: 'var(--color-surface)',
    borderRadius: 10,
    padding: 2,
    gap: 2,
  },
  btn: {
    minHeight: 32,
    width: 36,
    borderRadius: 8,
    border: 'none',
    cursor: 'pointer',
    fontSize: 15,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.15s ease',
  },
}

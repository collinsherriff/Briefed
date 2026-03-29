import { useState } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import AuthScreen from './screens/AuthScreen'
import OnboardingScreen from './screens/OnboardingScreen'
import FeedScreen from './screens/FeedScreen'
import SavedScreen from './screens/SavedScreen'
import ProfileScreen from './screens/ProfileScreen'
import BottomNav from './components/BottomNav'

function AppShell() {
  const { user, loading, preferences } = useAuth()
  const [activeTab, setActiveTab] = useState('feed')
  const [editingPrefs, setEditingPrefs] = useState(false)

  // Loading splash
  if (loading) return <LoadingScreen />

  // Not authenticated
  if (!user) return <AuthScreen />

  // First time — no preferences set
  if (!preferences || editingPrefs) {
    return (
      <OnboardingScreen
        onComplete={() => setEditingPrefs(false)}
      />
    )
  }

  // Main app
  return (
    <>
      <div style={shellStyles.content}>
        {activeTab === 'feed' && <FeedScreen />}
        {activeTab === 'saved' && <SavedScreen />}
        {activeTab === 'profile' && (
          <ProfileScreen onEditPreferences={() => setEditingPrefs(true)} />
        )}
      </div>
      <BottomNav active={activeTab} onChange={setActiveTab} />
    </>
  )
}

function LoadingScreen() {
  return (
    <div style={loadingStyles.wrap}>
      <div style={loadingStyles.logo}>B</div>
      <p style={loadingStyles.name}>Briefed</p>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ThemeProvider>
  )
}

const shellStyles = {
  content: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
}

const loadingStyles = {
  wrap: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    background: 'var(--color-bg)',
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    background: 'var(--color-accent)',
    color: '#FFF',
    fontSize: 36,
    fontWeight: 800,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-heading)',
  },
  name: {
    fontSize: 22,
    fontWeight: 700,
    color: 'var(--color-primary)',
    letterSpacing: -0.5,
  },
}

import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

export default function AuthScreen() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [generalError, setGeneralError] = useState('')
  const [loading, setLoading] = useState(false)

  function validate() {
    let valid = true
    setEmailError('')
    setPasswordError('')
    setGeneralError('')

    if (!email.trim()) {
      setEmailError('Email is required')
      valid = false
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Enter a valid email address')
      valid = false
    }

    if (!password) {
      setPasswordError('Password is required')
      valid = false
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters')
      valid = false
    }

    return valid
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)

    const { error } = mode === 'login'
      ? await signIn(email, password)
      : await signUp(email, password)

    setLoading(false)

    if (error) {
      const msg = error.message || 'Something went wrong'
      if (msg.toLowerCase().includes('email')) setEmailError(msg)
      else if (msg.toLowerCase().includes('password')) setPasswordError(msg)
      else setGeneralError(msg)
    }
  }

  function toggleMode() {
    setMode(m => m === 'login' ? 'signup' : 'login')
    setEmailError('')
    setPasswordError('')
    setGeneralError('')
  }

  return (
    <div style={styles.container}>
      {/* Logo / Brand */}
      <div style={styles.brand}>
        <div style={styles.logoMark}>B</div>
        <h1 style={styles.appName}>Briefed</h1>
        <p style={styles.tagline}>Your world, distilled.</p>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} style={styles.form} noValidate>
        <h2 style={styles.formTitle}>
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </h2>

        <div style={styles.fieldGroup}>
          <input
            className={`input-field${emailError ? ' input-error' : ''}`}
            type="email"
            inputMode="email"
            autoCapitalize="none"
            autoComplete={mode === 'login' ? 'email' : 'new-email'}
            placeholder="Email address"
            value={email}
            onChange={e => { setEmail(e.target.value); setEmailError('') }}
          />
          {emailError && <p className="error-text">{emailError}</p>}
        </div>

        <div style={styles.fieldGroup}>
          <input
            className={`input-field${passwordError ? ' input-error' : ''}`}
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            placeholder="Password"
            value={password}
            onChange={e => { setPassword(e.target.value); setPasswordError('') }}
          />
          {passwordError && <p className="error-text">{passwordError}</p>}
        </div>

        {generalError && (
          <p className="error-text" style={{ textAlign: 'center' }}>{generalError}</p>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ marginTop: 8 }}
        >
          {loading
            ? (mode === 'login' ? 'Signing in…' : 'Creating account…')
            : 'Continue with Email'}
        </button>

        {mode === 'signup' && (
          <p style={styles.legal}>
            By creating an account you agree to our Terms and Privacy Policy.
          </p>
        )}
      </form>

      {/* Toggle */}
      <div style={styles.toggleRow}>
        <span style={styles.toggleText}>
          {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
        </span>
        <button type="button" style={styles.toggleBtn} onClick={toggleMode}>
          {mode === 'login' ? 'Sign up' : 'Log in'}
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 16px',
    gap: 32,
    background: 'var(--color-bg)',
  },
  brand: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },
  logoMark: {
    width: 64,
    height: 64,
    borderRadius: 18,
    background: 'var(--color-accent)',
    color: '#FFF',
    fontSize: 32,
    fontWeight: 800,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-heading)',
    marginBottom: 4,
  },
  appName: {
    fontSize: 32,
    fontWeight: 800,
    letterSpacing: -0.5,
    color: 'var(--color-primary)',
  },
  tagline: {
    fontSize: 15,
    color: 'var(--color-secondary)',
    fontWeight: 400,
  },
  form: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: 700,
    color: 'var(--color-primary)',
    marginBottom: 4,
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  legal: {
    fontSize: 12,
    color: 'var(--color-secondary)',
    textAlign: 'center',
    lineHeight: 1.5,
    marginTop: 4,
  },
  toggleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  toggleText: {
    fontSize: 15,
    color: 'var(--color-secondary)',
  },
  toggleBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-accent)',
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'var(--font-heading)',
    padding: 0,
  },
}

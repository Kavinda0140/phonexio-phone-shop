import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import './Login.css'

const API = 'http://localhost:5000/api/auth'

export default function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!password || !confirmPassword) {
      setError('Please fill in both fields.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API}/reset-password/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Something went wrong.')
      } else {
        setSuccess(true)
        setTimeout(() => navigate('/login'), 2000)
      }
    } catch {
      setError('Cannot connect to server. Make sure backend is running on port 5000.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card container">
        <div className="auth-card__header">
          <h1>Reset Password</h1>
          <p>{success ? 'Your password has been updated.' : 'Choose a new password for your account.'}</p>
        </div>

        {error && <div className="auth-alert auth-alert--error">{error}</div>}

        {success ? (
          <div className="auth-form">
            <div className="auth-alert auth-alert--success">
              Password reset successfully. Redirecting you to login...
            </div>
            <Link to="/login" className="auth-submit" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
              Go to Login Now
            </Link>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="auth-field">
              <span>New Password</span>
              <input
                type="password"
                placeholder="••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <label className="auth-field">
              <span>Confirm New Password</span>
              <input
                type="password"
                placeholder="••••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </label>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>

            <p className="auth-footer">
              Remembered your password?{' '}
              <Link to="/login" className="auth-link">Log in</Link>
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
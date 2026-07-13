import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Login.css'

const API = 'http://localhost:5000/api/auth'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${API}/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      if (res.ok) {
        setSubmitted(true)
      } else {
        const data = await res.json()
        setError(data.message || 'Something went wrong.')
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
          <h1>Forgot Password</h1>
          <p>
            {submitted
              ? "Check your inbox for a reset link."
              : "Enter your email and we'll send you a link to reset your password."}
          </p>
        </div>

        {error && <div className="auth-alert auth-alert--error">{error}</div>}

        {submitted ? (
          <div className="auth-form">
            <div className="auth-alert auth-alert--success">
              If an account with that email exists, a reset link has been sent. The link expires in 15 minutes.
            </div>
            <Link to="/login" className="auth-submit" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
              Back to Login
            </Link>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="auth-field">
              <span>Email Address</span>
              <input
                type="email"
                placeholder="Example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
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
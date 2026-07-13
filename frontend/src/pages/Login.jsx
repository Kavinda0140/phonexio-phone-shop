import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './Login.css'

const API = 'http://localhost:5000/api/auth'

export default function Login() {
  const navigate = useNavigate()
  const { addToCart, fetchCart } = useCart()

  const [isRegister, setIsRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [phoneError, setPhoneError] = useState('')

  const toggleMode = (event) => {
    event.preventDefault()
    setIsRegister((prev) => !prev)
    setError('')
    setSuccess('')
    setPhoneError('')
    setForm({ name: '', email: '', phone: '', password: '', confirmPassword: '' })
  }

  const handleChange = (e) => {
  const { name, value } = e.target
  if (name === 'phone') {
    const digitsOnly = value.replace(/\D/g, '').slice(0, 10)
    setForm({ ...form, phone: digitsOnly })
    setError('')
    setPhoneError('')
    return
  }
  setForm({ ...form, [name]: value })
  setError('')
  }

  const handlePhoneBlur = () => {
  if (!form.phone) return
  if (!/^0[0-9]{9}$/.test(form.phone)) {
    setPhoneError('Enter a valid 10-digit number starting with 0')
  }
}

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (isRegister) {
  if (!form.name || !form.email || !form.phone || !form.password || !form.confirmPassword) {
    return setError('All fields are required.')
  }
  if (!/^0[0-9]{9}$/.test(form.phone)) {
    return setError('Please enter a valid 10-digit phone number starting with 0.')
  }
  if (form.password !== form.confirmPassword) {
    return setError('Passwords do not match.')
  }
  if (form.password.length < 6) {
    return setError('Password must be at least 6 characters.')
  }
    } else {
      if (!form.email || !form.password) {
        return setError('Email and password are required.')
      }
    }

    setLoading(true)

    try {
      const endpoint = isRegister ? `${API}/register` : `${API}/login`
      const body = isRegister
        ? { name: form.name, email: form.email, phone: form.phone, password: form.password }
        : { email: form.email, password: form.password }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Something went wrong.')
      } else {
        if (isRegister) {
          setSuccess('Account created! Please log in.')
          setForm({ name: '', email: form.email, password: '', confirmPassword: '' })
          setTimeout(() => {
            setIsRegister(false)
            setSuccess('')
          }, 1500)
        } else {
          // Login success → save token & user (includes role)
          localStorage.setItem('token', data.token)
          localStorage.setItem('user', JSON.stringify(data.user))
          setSuccess('Login successful! Redirecting...')

          const isAdmin = data.user.role === 'admin'

          if (!isAdmin) {
            // Only fetch cart / pending item logic for normal customers
            await fetchCart()
          }

          const pendingItem = localStorage.getItem('pendingCartItem')
          const pendingContact = localStorage.getItem('pendingContactMessage')

          setTimeout(async () => {
            if (isAdmin) {
              // 👑 Admin → go straight to the admin dashboard
              navigate('/admin')
            } else if (pendingContact) {
              localStorage.removeItem('pendingContactMessage')
              navigate('/contact')
            } else if (pendingItem) {
              await addToCart(JSON.parse(pendingItem))
              localStorage.removeItem('pendingCartItem')
              navigate('/cart')
            } else {
              navigate('/')
            }
          }, 1000)
        }
      }
    } catch (err) {
      setError('Cannot connect to server. Make sure backend is running on port 5000.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card container">
        <div className="auth-card__header">
          <h1>{isRegister ? 'Create Account' : 'Welcome Back'}</h1>
          <p>{isRegister ? 'Experience the PhoneXio ecosystem.' : 'Sign in to your PhoneXio account'}</p>
        </div>

        {error && <div className="auth-alert auth-alert--error">{error}</div>}
        {success && <div className="auth-alert auth-alert--success">{success}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label className="auth-field">
              <span>Full Name</span>
              <input type="text" name="name" placeholder="Kunal Pan" value={form.name} onChange={handleChange} required />
            </label>
          )}

          {isRegister && (
            <label className="auth-field">
              <span>Phone Number</span>
              <input
                type="tel"
                name="phone"
                placeholder="0771234567"
                value={form.phone}
                onChange={handleChange}
                onBlur={handlePhoneBlur}
                maxLength={10}
                required
              />
              {phoneError && <span className="auth-field-error">{phoneError}</span>}
            </label>
          )}

          <label className="auth-field">
            <span>Email Address</span>
            <input type="email" name="email" placeholder="Example@gmail.com" value={form.email} onChange={handleChange} required />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="••••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((prev) => !prev)}>
                {showPassword ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94a10.05 10.05 0 0 1-11.88-11.88"/><path d="M2 2l20 20"/>
                    <path d="M10.58 10.58a3 3 0 0 0 4.24 4.24"/><path d="M9.88 5.88a9.97 9.97 0 0 1 10.53 4.12"/>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
          </label>

          {isRegister && (
            <label className="auth-field">
              <span>Confirm Password</span>
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="••••••••••"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
                <button type="button" className="password-toggle" onClick={() => setShowConfirmPassword((prev) => !prev)}>
                  {showConfirmPassword ? (
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94a10.05 10.05 0 0 1-11.88-11.88"/><path d="M2 2l20 20"/>
                      <path d="M10.58 10.58a3 3 0 0 0 4.24 4.24"/><path d="M9.88 5.88a9.97 9.97 0 0 1 10.53 4.12"/>
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </label>
          )}

          {isRegister ? (
            <label className="checkbox-label auth-terms">
              <input type="checkbox" required />
              <span>
                I agree to the <a href="#" className="auth-link">Terms of Service</a> and{' '}
                <a href="#" className="auth-link">Privacy Policy</a>.
              </span>
            </label>
          ) : (
            <div className="auth-form__row">
              <label className="checkbox-label">
                <input type="checkbox" />
                Remember this device
              </label>
              <Link to="/forgot-password" className="auth-link">Forgot Password?</Link>
            </div>
          )}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading
              ? (isRegister ? 'Creating Account...' : 'Signing In...')
              : (isRegister ? 'Create Account' : 'Sign In')
            }
          </button>

          <div className="auth-divider"><span>OR CONTINUE WITH</span></div>

          <div className="auth-social">
            <button type="button" className="auth-social-btn">Google</button>
            <button type="button" className="auth-social-btn">Apple</button>
          </div>

          <p className="auth-footer">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button type="button" className="auth-link auth-toggle" onClick={toggleMode}>
              {isRegister ? 'Log in' : 'Register'}
            </button>
          </p>
        </form>
      </div>
    </section>
  )
}
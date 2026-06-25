import { useState } from 'react'
import './Login.css'

export default function Login() {
  const [isRegister, setIsRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const toggleMode = (event) => {
    event.preventDefault()
    setIsRegister((prev) => !prev)
  }

  return (
    <section className="auth-page">
      <div className="auth-card container">
        <div className="auth-card__header">
          <h1>{isRegister ? 'Create Account' : 'Welcome Back'}</h1>
          <p>{isRegister ? 'Experience the PhoneXio ecosystem.' : 'Sign in to your PhoneXio account'}</p>
        </div>

        <form className="auth-form">
          {isRegister && (
            <label className="auth-field">
              <span>Full Name</span>
              <input type="text" placeholder="Kunal Pan" required />
            </label>
          )}

          <label className="auth-field">
            <span>Email Address</span>
            <input type="email" placeholder="Example@gmail.com" required />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••••"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94a10.05 10.05 0 0 1-11.88-11.88"/>
                    <path d="M2 2l20 20"/>
                    <path d="M10.58 10.58a3 3 0 0 0 4.24 4.24"/>
                    <path d="M9.88 5.88a9.97 9.97 0 0 1 10.53 4.12"/>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/>
                    <circle cx="12" cy="12" r="3"/>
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
                  placeholder="••••••••••"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? (
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94a10.05 10.05 0 0 1-11.88-11.88"/>
                      <path d="M2 2l20 20"/>
                      <path d="M10.58 10.58a3 3 0 0 0 4.24 4.24"/>
                      <path d="M9.88 5.88a9.97 9.97 0 0 1 10.53 4.12"/>
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/>
                      <circle cx="12" cy="12" r="3"/>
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
    I agree to the <a href="#" className="auth-link">Terms of Service</a> and{" "}
    <a href="#" className="auth-link">Privacy Policy</a>.
  </span>
</label>
          ) : (
            <div className="auth-form__row">
              <label className="checkbox-label">
                <input type="checkbox" />
                Remember this device
              </label>
              <a href="#" className="auth-link">Forgot Password?</a>
            </div>
          )}

          <button type="submit" className="auth-submit">
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>

          <div className="auth-divider">
            <span>OR CONTINUE WITH</span>
          </div>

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

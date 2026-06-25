import './Login.css'

export default function Login() {
  return (
    <section className="auth-page">
      <div className="auth-card container">
        <div className="auth-card__header">
          <h1>Welcome Back</h1>
          <p>Sign in to your PhoneXio account</p>
        </div>

        <form className="auth-form">
          <label className="auth-field">
            <span>Email Address</span>
            <input type="email" placeholder="name@company.com" required />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input type="password" placeholder="••••••••••" required />
          </label>

          <div className="auth-form__row">
            <label className="checkbox-label">
              <input type="checkbox" />
              Remember this device
            </label>
            <a href="#" className="auth-link">Forgot Password?</a>
          </div>

          <button type="submit" className="auth-submit">Sign In</button>

          <div className="auth-divider">
            <span>OR CONTINUE WITH</span>
          </div>

          <div className="auth-social">
            <button type="button" className="auth-social-btn">Google</button>
            <button type="button" className="auth-social-btn">Apple</button>
          </div>

          <p className="auth-footer">
            Don't have an account? <span className="auth-link">Register</span>
          </p>
        </form>
      </div>
    </section>
  )
}

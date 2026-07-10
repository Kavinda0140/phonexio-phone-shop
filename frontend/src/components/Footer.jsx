import { Link } from 'react-router-dom'
import './Footer.css'

// 👇 NEW: small inline icon set matching the 4 icons shown in the reference image
// (location arrow, mobile, phone/call, envelope)
function ContactIcon({ name }) {
  const icons = {
    location: <><path d="M3 11l18-8-8 18-2-8-8-2z" /></>,
    mobile: <><rect x="7" y="2" width="10" height="20" rx="2" /><line x1="11" y1="18" x2="13" y2="18" /></>,
    phone: <><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></>,
    email: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m2 7 10 6 10-6" /></>,
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <span className="footer-logo">TechPhoneXio</span>
            <p className="footer-tagline">
              Engineered for those who live on the cutting edge.<br />
              Join the ecosystem and elevate your digital experience.
            </p>
            <div className="footer-socials">
              <a href="#" aria-label="Globe">🌐</a>
              <a href="#" aria-label="Share">↗</a>
            </div>
          </div>

          <div className="footer-links-group">
            <h5>Go to</h5>
            <ul>
              <li><Link to="/Home">Home</Link></li>
              <li><Link to="/Products">Products</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/#complete-your-kit">Press Kit</Link></li>
            </ul>
          </div>

          <div className="footer-links-group">
            <h5>Customer Care</h5>
            <ul>
              <li><Link to="/my-account">My Account</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service">Terms of Service</Link></li>
              <li><Link to="/faq">FAQ Section</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          {/* 👇 CHANGED: newsletter signup replaced with company contact details */}
          <div className="footer-contact">
            <h5>PhoneXio (Pvt) Ltd</h5>
            <ul className="footer-contact__list">
              <li className="footer-contact__row">
                <span className="footer-contact__icon"><ContactIcon name="location" /></span>
                <span>125, Galle Road, Bambalapitiya, Colombo 04, Sri Lanka</span>
              </li>
              <li className="footer-contact__row">
                <span className="footer-contact__icon"><ContactIcon name="mobile" /></span>
                <span>Hotline: +94 77 123 9876</span>
              </li>
              <li className="footer-contact__row">
                <span className="footer-contact__icon"><ContactIcon name="phone" /></span>
                <span>Phone: 011 2599876</span>
              </li>
              <li className="footer-contact__row">
                <span className="footer-contact__icon"><ContactIcon name="email" /></span>
                <a href="mailto:Phone@phonexio.tech">Phone@phonexio.tech</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2024 TechPhoneXio Elite. All rights reserved.</p>
          <div className="footer-bottom-right">
            <span>Region: Global (EN)</span>
            <span>System Status: Optimal</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
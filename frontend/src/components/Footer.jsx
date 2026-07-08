import { Link } from 'react-router-dom'
import './Footer.css'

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
              <li><a href="#">Press Kit</a></li>
            </ul>
          </div>

          <div className="footer-links-group">
            <h5>Customer Care</h5>
            <ul>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service">Terms of Service</Link></li>
              <li><Link to="/faq">FAQ Section</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div className="footer-newsletter">
            <h5>PhoneXio Newsletter</h5>
            <p>Get early access to drops and tech insights.</p>
            <div className="newsletter-form">
              <input type="email" placeholder="Your email" />
              <button>Join</button>
            </div>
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
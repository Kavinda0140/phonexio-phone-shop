import { Link } from 'react-router-dom'
import './PrivacyPolicy.css'

const DATA_WE_COLLECT = [
  {
    id: 'identifiers',
    label: 'Personal Identifiers:',
    text: 'Name, email address, shipping address, and phone number when you create an account or make a purchase.',
  },
  {
    id: 'technical',
    label: 'Technical Data:',
    text: 'IP address, device type, operating system, and unique device identifiers collected via hardware interaction.',
  },
  {
    id: 'usage',
    label: 'Usage Information:',
    text: 'How you interact with our website, apps, and connected devices.',
  },
]

const DATA_USAGE_CARDS = [
  {
    id: 'delivery',
    title: 'Service Delivery',
    text: 'Processing orders, providing customer support, and ensuring firmware updates reach your devices securely.',
  },
  {
    id: 'innovation',
    title: 'Innovation',
    text: 'Analyzing anonymous usage patterns to develop more efficient hardware and intuitive software interfaces.',
  },
]

const RIGHTS = ['Right to Access', 'Right to Erasure', 'Right to Rectification', 'Data Portability']

function ShieldIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="8 12 11 15 16 9" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16v16H4z" opacity="0" /><path d="M22 6l-10 7L2 6" /><rect x="2" y="4" width="20" height="16" rx="2" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  )
}

export default function PrivacyPolicy() {
  return (
    <div className="privacy-page container">
      {/* ── Back to Home ── */}
      <div className="privacy-back-bar">
        <Link to="/" className="privacy-back-link">
          <span className="privacy-back-link__arrow">←</span>
          Back to Home
        </Link>
      </div>

      {/* ── Header ── */}
      <div className="privacy-header">
        <h1>Privacy Policy</h1>
        <p className="privacy-updated">LAST UPDATED: OCTOBER 24, 2023</p>
        <div className="privacy-header__divider" />
      </div>

      {/* ── Commitment card ── */}
      <div className="privacy-commitment">
        <div className="privacy-commitment__icon">
          <ShieldIcon />
        </div>
        <div>
          <h2>Our Commitment to Your Privacy</h2>
          <p>
            At Phonexio, we believe that privacy is a fundamental human right. As a leading
            manufacturer of premium electronics, we handle your data with the same level of
            precision and integrity we apply to our hardware. This policy outlines how we
            protect your personal information and ensure your digital experience remains
            secure and private.
          </p>
        </div>
      </div>

      {/* ── 01 Information We Collect ── */}
      <section className="privacy-section">
        <h3><span className="privacy-section__num">01</span>Information We Collect</h3>
        <p className="privacy-section__intro">
          We collect information to provide better services to all our users. The types of
          personal information we collect include:
        </p>
        <ul className="privacy-checklist">
          {DATA_WE_COLLECT.map((item) => (
            <li key={item.id}>
              <span className="privacy-checklist__icon"><CheckIcon /></span>
              <span>
                <strong>{item.label}</strong> {item.text}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ── 02 How We Use Your Data ── */}
      <section className="privacy-section">
        <h3><span className="privacy-section__num">02</span>How We Use Your Data</h3>
        <p className="privacy-section__intro">
          Phonexio utilizes your data strictly for operational and improvement purposes:
        </p>
        <div className="privacy-usage-grid">
          {DATA_USAGE_CARDS.map((card) => (
            <div key={card.id} className="privacy-usage-card">
              <p className="privacy-usage-card__title">{card.title}</p>
              <p className="privacy-usage-card__text">{card.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 03 Data Security ── */}
      <section className="privacy-section">
        <h3><span className="privacy-section__num">03</span>Data Security</h3>
        <p className="privacy-section__intro">
          We implement industry-leading technical and organizational measures to protect your
          data. This includes end-to-end encryption for sensitive data transfers, multi-factor
          authentication for account access, and regular security audits of our cloud
          infrastructure. Our hardware is designed with a "Secure Enclave" to keep biometric
          and cryptographic data isolated from the main operating system.
        </p>
      </section>

      {/* ── 04 Your Rights ── */}
      <section className="privacy-section">
        <h3><span className="privacy-section__num">04</span>Your Rights</h3>
        <p className="privacy-section__intro">
          Depending on your location (e.g., GDPR in the EU or CCPA in California), you have
          significant rights over your data:
        </p>
        <div className="privacy-rights-row">
          {RIGHTS.map((r) => (
            <span key={r} className="privacy-rights-pill">{r}</span>
          ))}
        </div>
        <p className="privacy-section__intro" style={{ marginTop: 16 }}>
          You can exercise these rights at any time through your Phonexio Account settings or
          by contacting our Privacy Team directly.
        </p>
      </section>

      {/* ── 05 Cookies Policy ── */}
      <section className="privacy-section">
        <h3><span className="privacy-section__num">05</span>Cookies Policy</h3>
        <p className="privacy-section__intro">
          We use cookies and similar technologies to remember your preferences and enhance
          your browsing experience. "Essential" cookies are required for the website to
          function, while "Analytical" and "Personalization" cookies can be managed via our
          cookie preference center. We do not sell your cookie data to third-party advertisers.
        </p>
      </section>

      {/* ── Privacy Inquiries CTA ── */}
      <div className="privacy-cta">
        <h3>Privacy Inquiries</h3>
        <p>
          If you have any questions or concerns about this Privacy Policy or our data
          practices, please reach out to our Data Protection Officer.
        </p>
        <div className="privacy-cta__row">
          <MailIcon />
          <span>privacy@phonexio.com</span>
        </div>
        <div className="privacy-cta__row">
          <PinIcon />
          <span>Global Headquarters, 100 Silicon Way, Tech City, CA 94025</span>
        </div>
        <button className="privacy-cta__btn">Submit a Privacy Request</button>
      </div>
    </div>
  )
}
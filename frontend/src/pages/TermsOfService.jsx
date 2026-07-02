import { Link } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import './TermsOfService.css'

const SECTIONS = [
  { id: 'introduction', num: 1, label: 'Introduction' },
  { id: 'user-accounts', num: 2, label: 'User Accounts' },
  { id: 'purchases-payment', num: 3, label: 'Purchases & Payment' },
  { id: 'shipping-returns', num: 4, label: 'Shipping & Returns' },
  { id: 'intellectual-property', num: 5, label: 'Intellectual Property' },
  { id: 'limitation-liability', num: 6, label: 'Limitation of Liability' },
  { id: 'governing-law', num: 7, label: 'Governing Law' },
]

function CalendarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function SectionIcon({ name }) {
  const icons = {
    introduction: <><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></>,
    'user-accounts': <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
    'purchases-payment': <><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></>,
    'shipping-returns': <><rect x="1" y="6" width="14" height="12" rx="1" /><path d="M15 10h4l3 3v3h-7z" /><circle cx="6" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /></>,
    'intellectual-property': <><circle cx="12" cy="12" r="10" /><path d="M9.5 8.5a2.5 2.5 0 1 1 3 2.45V13" /><line x1="12" y1="16" x2="12.01" y2="16" /></>,
    'limitation-liability': <><path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6l-9-4z" /></>,
    'governing-law': <><path d="M12 3v3" /><path d="M5 21h14" /><path d="M6 21V9l6-3 6 3v12" /><path d="M4 9l8-4 8 4" /><path d="M9 21v-6h6v6" /></>,
  }
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

export default function TermsOfService() {
  const [activeSection, setActiveSection] = useState('introduction')
  const sectionRefs = useRef({})

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { rootMargin: '-15% 0px -70% 0px', threshold: 0 }
    )

    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="tos-page container">
      {/* ── Back to Home ── */}
      <div className="tos-back-bar">
        <Link to="/" className="tos-back-link">
          <span className="tos-back-link__arrow">←</span>
          Back to Home
        </Link>
      </div>

      {/* ── Header ── */}
      <div className="tos-header">
        <span className="tos-eyebrow">Legal Documentation</span>
        <h1>Terms of Service</h1>
        <p className="tos-header__desc">
          Please read these terms carefully before using our services. By accessing Phonexio,
          you agree to be bound by these conditions of use.
        </p>
        <div className="tos-updated">
          <CalendarIcon />
          Last updated: June 15, 2024
        </div>
      </div>

      <div className="tos-layout">
        {/* ── Sticky Table of Contents ── */}
        <aside className="tos-toc">
          <p className="tos-toc__label">Table of Contents</p>
          <nav>
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                className={`tos-toc__item ${activeSection === s.id ? 'tos-toc__item--active' : ''}`}
                onClick={() => scrollToSection(s.id)}
              >
                {s.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* ── Content ── */}
        <div className="tos-content">
          <section id="introduction" className="tos-card">
            <h2><SectionIcon name="introduction" />1. Introduction</h2>
            <p>
              Welcome to Phonexio. These Terms of Service ("Terms") govern your use of the
              Phonexio website located at phonexio.com and any related services, products, and
              applications (collectively, the "Service").
            </p>
            <p>
              By accessing or using the Service, you signify that you have read, understood,
              and agree to be bound by these Terms and to the collection and use of your
              information as set forth in our <Link to="/privacy-policy">Privacy Policy</Link>.
            </p>
            <p>
              Phonexio provides a platform for the discovery and purchase of high-end consumer
              electronics, including mobile devices, computing hardware, and wearable
              technology. We reserve the right to withdraw or amend the Service without notice.
            </p>
          </section>

          <section id="user-accounts" className="tos-card">
            <h2><SectionIcon name="user-accounts" />2. User Accounts</h2>
            <p>
              To access certain features of the Service, you may be required to register for
              an account. When you create an account, you must provide us with information
              that is accurate, complete, and current at all times. Failure to do so
              constitutes a breach of the Terms.
            </p>
            <ul className="tos-bullets">
              <li>You are responsible for safeguarding the password that you use to access the Service.</li>
              <li>You agree not to disclose your password to any third party.</li>
              <li>You must notify us immediately upon becoming aware of any breach of security or unauthorized use of your account.</li>
            </ul>
            <div className="tos-note">
              Note: Phonexio reserves the right to refuse service, terminate accounts, or
              cancel orders at our sole discretion.
            </div>
          </section>

          <section id="purchases-payment" className="tos-card">
            <h2><SectionIcon name="purchases-payment" />3. Purchases and Payment</h2>
            <div className="tos-two-col">
              <div>
                <p className="tos-subheading">Pricing & Availability</p>
                <p>
                  All prices are subject to change without notice. We reserve the right to
                  modify or discontinue any product at any time. While we strive for accuracy,
                  errors in pricing or descriptions may occur. In such cases, we reserve the
                  right to cancel orders placed for products listed at an incorrect price.
                </p>
              </div>
              <div>
                <p className="tos-subheading">Payment Methods</p>
                <p>
                  We accept major credit cards, digital wallets (Apple Pay, Google Pay), and
                  select financing options. By submitting payment information, you represent
                  that you are authorized to use the designated payment method and authorize
                  us to charge your order total to that method.
                </p>
              </div>
            </div>
          </section>

          <section id="shipping-returns" className="tos-card">
            <h2><SectionIcon name="shipping-returns" />4. Shipping and Returns</h2>
            <p>
              Our goal is to ensure your premium hardware arrives safely and promptly.
              Shipping times are estimates and not guaranteed.
            </p>
            <div className="tos-usage-grid">
              <div className="tos-usage-card">
                <p className="tos-usage-card__title">Shipping Policy</p>
                <p className="tos-usage-card__text">
                  Standard and expedited shipping options are available globally. Delivery
                  duties may apply for international orders.
                </p>
              </div>
              <div className="tos-usage-card">
                <p className="tos-usage-card__title">Returns & Refunds</p>
                <p className="tos-usage-card__text">
                  Unopened items may be returned within 14 days of delivery. A restocking fee
                  may apply to opened electronics.
                </p>
              </div>
            </div>
            <p className="tos-inline-link">
              For full details, please visit our <a href="#">Shipping &amp; Returns Page</a>.
            </p>
          </section>

          <section id="intellectual-property" className="tos-card">
            <h2><SectionIcon name="intellectual-property" />5. Intellectual Property</h2>
            <p>
              The Service and its original content, features, and functionality (including but
              not limited to all information, software, text, displays, images, video, and
              audio, and the design, selection, and arrangement thereof) are owned by Phonexio
              Inc. and are protected by international copyright, trademark, and other
              intellectual property laws.
            </p>
            <p>
              You may not reproduce, distribute, modify, create derivative works of, publicly
              display, or in any way exploit any of the content on our Service without the
              express written permission of Phonexio.
            </p>
          </section>

          <section id="limitation-liability" className="tos-card">
            <h2><SectionIcon name="limitation-liability" />6. Limitation of Liability</h2>
            <p className="tos-subheading">Disclaimer of Warranties</p>
            <p>
              Phonexio provides the Service on an "as is" and "as available" basis. We make no
              representations or warranties of any kind, express or implied, as to the
              operation of the Service or the information, content, or materials included
              therein.
            </p>
            <p className="tos-subheading" style={{ marginTop: 18 }}>Limitation of Damages</p>
            <p>
              In no event shall Phonexio, its directors, employees, or affiliates be liable for
              any indirect, incidental, special, consequential, or punitive damages, including
              without limitation, loss of profits, data, or other intangible losses, resulting
              from your access to or use of the Service.
            </p>
          </section>

          <section id="governing-law" className="tos-card">
            <h2><SectionIcon name="governing-law" />7. Governing Law</h2>
            <p>
              These Terms shall be governed and construed in accordance with the laws of the
              State of California, United States, without regard to its conflict of law
              provisions. Our failure to enforce any right or provision of these Terms will not
              be considered a waiver of those rights.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
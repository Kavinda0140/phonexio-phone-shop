import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Contact.css'

const API = 'http://localhost:5000/api/messages'

const safeParseUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null')
  } catch (err) {
    return null
  }
}

export default function Contact() {
  const storedUser = safeParseUser()
  const [form, setForm] = useState({
    name: storedUser?.name || '',
    email: storedUser?.email || '',
    message: '',
  })
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [savedMessages, setSavedMessages] = useState([])

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.message) return

    try {
      const token = localStorage.getItem('token')
      const res = await fetch(API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(form),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.message || 'Failed to send message')
      }

      const response = await res.json()
      const savedMessage = response.data || response
      setSavedMessages((prev) => [savedMessage, ...prev])
      setSent(true)
      setForm({
        name: storedUser?.name || '',
        email: storedUser?.email || '',
        message: '',
      })
      setTimeout(() => setSent(false), 4000)
    } catch (err) {
      setError(err.message || 'Unable to send message')
    }
  }

  useEffect(() => {
    const fetchSavedMessages = async () => {
      const token = localStorage.getItem('token')
      if (!token) return

      try {
        const res = await fetch(`${API}/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        if (!res.ok) return

        const data = await res.json()
        setSavedMessages(data)
      } catch (err) {
        // ignore silently; saved messages are optional
      }
    }

    fetchSavedMessages()
  }, [])

  return (
    <div className="contact-page">
      <div className="container">

        {/* ── Hero text ── */}
        <div className="contact-hero">
          <h1 className="contact-title">Get in touch.</h1>
          <p className="contact-subtitle">
            Have questions about our latest flagship releases or need technical support?<br />
            Our specialized team of electronics experts is ready to assist you with precision and care.
          </p>
        </div>

        {/* ── Main 2-col ── */}
        <div className="contact-grid">

          {/* Left: Form */}
          <div className="contact-form-card">
            <h2 className="card-heading">Send us a message</h2>

            {sent && (
              <div className="contact-success">
                ✅ Message sent! We'll get back to you soon.
              </div>
            )}
            {error && (
              <div className="contact-error">
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Kunal Pan"
                    value={form.name}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Example@gmail.com"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Message</label>
                <textarea
                  name="message"
                  placeholder="How can we help you today?"
                  rows={6}
                  value={form.message}
                  onChange={handleChange}
                />
              </div>

              <button type="submit" className="send-btn">
                Send Message
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </button>
            </form>

            {savedMessages.length > 0 && (
              <div className="contact-message-card">
                <h3 className="contact-message-heading">Your previous messages</h3>
                <div className="contact-message-body">
                  {savedMessages.map((message) => (
                    <div key={message._id}>
                      <p className="contact-message-field">Sent on</p>
                      <p className="contact-message-meta">{new Date(message.createdAt).toLocaleString()}</p>
                      <p className="contact-message-text">{message.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Info + Map */}
          <div className="contact-right">

            {/* Contact info card */}
            <div className="contact-info-card">
              <h2 className="card-heading">Contact Information</h2>

              <div className="info-list">
                <div className="info-item">
                  <span className="info-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                  </span>
                  <div>
                    <p className="info-label">Email</p>
                    <p className="info-value">Admin@phonexio.tech</p>
                  </div>
                </div>

                <div className="info-item">
                  <span className="info-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.56 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                    </svg>
                  </span>
                  <div>
                    <p className="info-label">Phone</p>
                    <p className="info-value"> +94 77 123 9876</p>
                  </div>
                </div>

                <div className="info-item">
                  <span className="info-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                  </span>
                  <div>
                    <p className="info-label">Office</p>
                    <p className="info-value">125, Galle Road, Bambalapitiya<br />Colombo 04, Sri Lanka</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="contact-map">
              <iframe
                title="PhoneXio Office"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.086792512062!2d-122.39997548468166!3d37.78779957975765!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8085807abad77c99%3A0x5e4f8a1b8f1e4b8!2sSan%20Francisco%2C%20CA%2094105!5e0!3m2!1sen!2sus!4v1234567890"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        {/* ── Already a customer banner ── */}
        <div className="contact-banner">
          <h3 className="banner-title">Already a customer?</h3>
          <p className="banner-desc">
            Check our detailed FAQ or technical documentation for immediate answers.
          </p>
          <div className="banner-btns">
            <Link to="/terms-of-service" className="banner-btn">Support Center</Link>
            <Link to="/faq" className="banner-btn">FAQ Section</Link>
          </div>
        </div>

      </div>
    </div>
  )
}
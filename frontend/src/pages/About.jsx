import { Link } from 'react-router-dom'
import './About.css'

function DnaIcon({ name }) {
  const icons = {
    quality: <><path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="9" /></>,
    innovation: <><path d="M12 2a7 7 0 0 0-4 12.7V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.3A7 7 0 0 0 12 2z" /><line x1="10" y1="22" x2="14" y2="22" /></>,
    sustainability: <><path d="M11 20A7 7 0 0 1 4 13a7 7 0 0 1 7-7c1 0 2 .5 3 1.5a10 10 0 0 1 5 8.5c0 2-1 4-3 4-1.5 0-2.5-1-3-2-1 1.5-2.5 2-4 2z" /></>,
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

const DNA_CARDS = [
  {
    id: 'quality',
    title: 'Quality',
    desc: 'We source premium aerospace-grade materials to ensure every device feels as durable as it is beautiful. No plastic, no compromises.',
  },
  {
    id: 'innovation',
    title: 'Innovation',
    desc: "Pushing the boundaries of Moore's Law. Our internal R&D team works years ahead to bring you technology that feels like magic.",
  },
  {
    id: 'sustainability',
    title: 'Sustainability',
    desc: 'Electronics should outlast trends. Our repair-first philosophy and carbon-neutral logistics protect the planet we explore.',
  },
]

const MAP_PINS = [
  { id: 'sf', label: 'San Francisco HQ', top: '46%', left: '16%' },
  { id: 'london', label: 'London Hub', top: '32%', left: '48%' },
  { id: 'tokyo', label: 'Tokyo Hub', top: '40%', left: '84%' },
  { id: 'sp', label: '', top: '68%', left: '30%' },
  { id: 'syd', label: '', top: '78%', left: '88%' },
]

export default function About() {
  return (
    <div className="about-page">
      {/* ── Back to Home ── */}
      <div className="about-back-bar container">
        <Link to="/" className="about-back-link">
          <span className="about-back-link__arrow">←</span>
          Back to Home
        </Link>
      </div>
      {/* ── Hero ── */}
      <section className="about-hero">
        <div className="container">
          <span className="about-badge">THE FUTURE IS HERE</span>
          <h1 className="about-hero__title">Innovation in Your Palm</h1>
          <p className="about-hero__desc">
            Phonexio doesn't just build electronics; we engineer experiences. Our vision is
            to merge industrial-grade precision with human-centric design, creating a
            seamless interface between you and the digital world.
          </p>
          <div className="about-hero__actions">
            <button className="about-btn about-btn--primary">Our Philosophy</button>
            <button className="about-btn about-btn--outline">View Ecosystem</button>
          </div>
        </div>
      </section>

      {/* ── From Garage to Global ── */}
      <section className="about-story container">
        <div className="about-story__media">
          <div className="about-story__photo">
            <span className="about-story__photo-icon">📷</span>
          </div>
          <div className="about-story__badge">
            <span className="about-story__badge-year">2014</span>
            <span className="about-story__badge-label">The First Prototype</span>
          </div>
        </div>

        <div className="about-story__content">
          <h2 className="about-story__title">From Garage to Global</h2>
          <div className="about-story__divider" />
          <p>
            A decade ago, Phonexio began in a small workshop with a single goal: to remove
            the friction between people and technology. We saw a market filled with
            complicated gadgets and decided to prioritize "hardware-first" simplicity.
          </p>
          <p>
            What started as a three-person startup has evolved into a global leader in
            high-end electronics. Today, Phonexio products are synonymous with aesthetic
            sophistication and uncompromising performance. We don't follow trends; we
            define the industrial design language of the future.
          </p>

          <div className="about-story__stats">
            <div className="about-stat-box">
              <p className="about-stat-box__value">50M+</p>
              <p className="about-stat-box__label">Active Devices</p>
            </div>
            <div className="about-stat-box">
              <p className="about-stat-box__value">120+</p>
              <p className="about-stat-box__label">Patents Held</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── The Phonexio DNA ── */}
      <section className="about-dna container">
        <div className="about-section-heading">
          <h2>The Phonexio DNA</h2>
          <p>Built on principles that refuse to compromise.</p>
        </div>

        <div className="about-dna__grid">
          {DNA_CARDS.map((card) => (
            <div key={card.id} className={`about-dna-card about-dna-card--${card.id}`}>
              <div className="about-dna-card__icon">
                <DnaIcon name={card.id} />
              </div>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Global Presence ── */}
      <section className="about-presence container">
        <div className="about-presence__header">
          <div>
            <h2>Global Presence</h2>
            <p>From our HQ in San Francisco to flagship stores in Tokyo and London, Phonexio is everywhere modern life happens.</p>
          </div>
          <div className="about-presence__stats">
            <div className="about-stat-box about-stat-box--inline">
              <p className="about-stat-box__value">6</p>
              <p className="about-stat-box__label">Continents</p>
            </div>
            <div className="about-stat-box about-stat-box--inline">
              <p className="about-stat-box__value">42</p>
              <p className="about-stat-box__label">Experience Hubs</p>
            </div>
          </div>
        </div>

        <div className="about-map-frame">
          <div className="about-map-frame__topbar">
            <span>Phonexio | About Us</span>
            <span className="about-map-frame__dots"><i /><i /><i /></span>
          </div>
          <div className="about-map-frame__body">
            {MAP_PINS.map((pin) => (
              <span
                key={pin.id}
                className="about-map-pin"
                style={{ top: pin.top, left: pin.left }}
                title={pin.label}
              >
                {pin.label && <span className="about-map-pin__label">{pin.label}</span>}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import './FAQ.css'

const POPULAR_TAGS = ['Return Policy', 'Track Order', 'Warranty']

const CATEGORIES = [
  {
    id: 'shipping',
    title: 'Shipping',
    icon: 'shipping',
    items: [
      {
        q: 'How long does shipping take?',
        a: 'Standard shipping takes 3-5 business days within the country, and 7-14 business days for international orders. Expedited shipping options are available at checkout for faster delivery.',
      },
      {
        q: 'Do you ship internationally?',
        a: 'Yes, Phonexio ships to most countries worldwide. International orders may be subject to customs duties and import taxes, which are the responsibility of the customer.',
      },
      {
        q: 'How can I track my order?',
        a: 'Once your order ships, you\'ll receive a tracking number by email. You can also view real-time order status anytime from your Account under Order History.',
      },
    ],
  },
  {
    id: 'returns',
    title: 'Returns',
    icon: 'returns',
    items: [
      {
        q: 'What is your return policy?',
        a: 'Unopened items can be returned within 14 days of delivery for a full refund. Opened electronics may be subject to a restocking fee if returned in resalable condition.',
      },
      {
        q: 'Are return labels free?',
        a: 'Yes, we provide a prepaid return label for domestic returns. Simply request a return from your Order History page and print the label we email you.',
      },
    ],
  },
  {
    id: 'products',
    title: 'Products',
    icon: 'products',
    items: [
      {
        q: 'Are Phonexio devices unlocked?',
        a: 'Yes, all Phonexio devices are sold factory-unlocked and are compatible with major carriers worldwide, unless otherwise stated at checkout.',
      },
      {
        q: 'Do products come with a warranty?',
        a: 'Every Phonexio device includes a standard 2-year manufacturer warranty covering hardware defects. Extended warranty plans are available at checkout.',
      },
    ],
  },
  {
    id: 'support',
    title: 'Support',
    icon: 'support',
    items: [
      {
        q: 'How do I update my device?',
        a: 'Go to Settings > System > Software Update on your device. We recommend keeping your device on the latest firmware for the best performance and security.',
      },
    ],
  },
]

function CategoryIcon({ name }) {
  const icons = {
    shipping: <><rect x="1" y="6" width="14" height="12" rx="1" /><path d="M15 10h4l3 3v3h-7z" /><circle cx="6" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /></>,
    returns: <><path d="M9 14 4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 6 6v1" /></>,
    products: <><rect x="2" y="4" width="14" height="10" rx="1" /><rect x="17" y="8" width="5" height="10" rx="1" /><line x1="6" y1="18" x2="12" y2="18" /></>,
    support: <><path d="M12 2a7 7 0 0 0-7 7v3a2 2 0 0 0 2 2h1v-6H6a6 6 0 0 1 12 0h-2v6h1a2 2 0 0 0 2-2v-3a7 7 0 0 0-7-7z" /><path d="M18 14v2a4 4 0 0 1-4 4h-2" /></>,
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}

function ChevronIcon({ open }) {
  return (
    <svg
      width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

function AccordionItem({ item, isOpen, onToggle }) {
  return (
    <div className="faq-item">
      <button className="faq-item__question" onClick={onToggle}>
        <span>{item.q}</span>
        <ChevronIcon open={isOpen} />
      </button>
      {isOpen && <p className="faq-item__answer">{item.a}</p>}
    </div>
  )
}

export default function FAQ() {
  const [search, setSearch] = useState('')
  const [openKey, setOpenKey] = useState(null) // `${categoryId}-${index}`

  const toggleItem = (key) => {
    setOpenKey((prev) => (prev === key ? null : key))
  }

  const filteredCategories = useMemo(() => {
    if (!search.trim()) return CATEGORIES
    const term = search.toLowerCase()
    return CATEGORIES
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (i) => i.q.toLowerCase().includes(term) || i.a.toLowerCase().includes(term)
        ),
      }))
      .filter((cat) => cat.items.length > 0)
  }, [search])

  return (
    <div className="faq-page">
      {/* ── Header ── */}
      <section className="faq-hero container">
        <h1>How can we help?</h1>
        <div className="faq-search">
          <SearchIcon />
          <input
            type="text"
            placeholder="Search for answers, devices, or order status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="faq-popular">
          <span className="faq-popular__label">Popular:</span>
          {POPULAR_TAGS.map((tag) => (
            <button key={tag} className="faq-popular__tag" onClick={() => setSearch(tag)}>
              {tag}
            </button>
          ))}
        </div>
      </section>

      {/* ── Category grid ── */}
      <section className="faq-grid container">
        {filteredCategories.length === 0 ? (
          <p className="faq-no-results">
            No results for "{search}". Try a different search term, or{' '}
            <Link to="/contact">contact our support team</Link>.
          </p>
        ) : (
          filteredCategories.map((cat) => (
            <div key={cat.id} className="faq-category-card">
              <div className="faq-category-card__header">
                <span className="faq-category-card__icon"><CategoryIcon name={cat.icon} /></span>
                <h2>{cat.title}</h2>
              </div>
              <div className="faq-category-card__items">
                {cat.items.map((item, i) => {
                  const key = `${cat.id}-${i}`
                  return (
                    <AccordionItem
                      key={key}
                      item={item}
                      isOpen={openKey === key}
                      onToggle={() => toggleItem(key)}
                    />
                  )
                })}
              </div>
            </div>
          ))
        )}

        {/* Self-Service Portal CTA — always shown, unaffected by search */}
        <div className="faq-portal-card">
          <h2>Self-Service Portal</h2>
          <p>Manage your warranty, register new devices, or request a repair diagnostic.</p>
          <Link to="/contact" className="faq-portal-btn">
            Go to Portal
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </Link>
        </div>
      </section>

      {/* ── Still need help ── */}
      <section className="faq-cta">
        <div className="container faq-cta__inner">
          <h2>Still need help?</h2>
          <p>Our specialist team is available 24/7 to assist with technical queries, order issues, or product advice.</p>
          <Link to="/contact" className="faq-cta__btn">Contact Us</Link>
        </div>
      </section>
    </div>
  )
}
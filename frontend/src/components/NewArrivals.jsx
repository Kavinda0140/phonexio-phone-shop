import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './NewArrivals.css'

const API = 'http://localhost:5000/api/phones'

function ProductCard({ product, large }) {
  const navigate = useNavigate()

  const goToDetail = () => navigate(`/products/${product.id}`)

  return (
    <div
      className={`product-card ${large ? 'product-card--large' : ''}`}
      onClick={goToDetail}
      style={{ cursor: 'pointer' }}
    >
      {/* 👇 Always shows "New Arrival" since every product in this list came
          from the isNewArrival flag set in the admin panel */}
      <span className="product-tag product-tag--cyan">New Arrival</span>

      <div className="product-image-wrap">
        {product.image
          ? <img src={product.image} alt={product.name} />
          : <div className="product-image-placeholder" />
        }
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <div className="product-footer">
          <span className="product-price">${product.price}</span>
          {large
            ? <button
                className="add-btn"
                onClick={(e) => { e.stopPropagation(); goToDetail() }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              </button>
            : <button
                className="buy-btn"
                onClick={(e) => { e.stopPropagation(); goToDetail() }}
              >
                Buy Now
              </button>
          }
        </div>
      </div>
    </div>
  )
}

export default function NewArrivals() {
  const [phones, setPhones] = useState([])
  const [loading, setLoading] = useState(true)

  // 👇 NEW: fetch real phones from the backend instead of using static mock data
  useEffect(() => {
    const fetchPhones = async () => {
      try {
        const res = await fetch(API)
        const data = await res.json()
        if (res.ok) setPhones(data.phones)
      } catch (err) {
        console.error('Failed to fetch new arrivals:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchPhones()
  }, [])

  // 👇 NEW: only phones where the admin ticked "Mark as New Arrival"
  const arrivals = phones.filter((p) => p.isNewArrival)

  // 👇 CHANGED: show a skeleton while loading instead of rendering nothing —
  // prevents the section from suddenly popping in and shifting the page layout
  if (loading) {
    return (
      <section className="new-arrivals">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">New Arrivals</h2>
              <p className="section-subtitle">The latest hardware in the Nexus ecosystem.</p>
            </div>
          </div>
          <div className="arrivals-grid arrivals-grid--uniform">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="product-card product-card--skeleton">
                <div className="product-image-wrap product-image-wrap--skeleton" />
                <div className="product-info">
                  <div className="skeleton-line skeleton-line--title" />
                  <div className="skeleton-line skeleton-line--price" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  // Nothing to show once loaded (no phones marked as New Arrival)
  if (arrivals.length === 0) return null

  // 👇 CHANGED: show ALL New Arrival phones, no limit — grid wraps automatically
  const displayItems = arrivals

  return (
    <section className="new-arrivals">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">New Arrivals</h2>
            <p className="section-subtitle">The latest hardware in the Nexus ecosystem.</p>
          </div>
          <a href="/products" className="view-all">
            View All Collections
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </a>
        </div>

        <div className="arrivals-grid arrivals-grid--uniform">
          {displayItems.map((p) => (
            <ProductCard key={p.id} product={p} large={false} />
          ))}
        </div>
      </div>
    </section>
  )
}
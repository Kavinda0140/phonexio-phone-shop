import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProductById } from '../services/productService'
import { useCart } from '../context/CartContext'
import './ProductDetail.css'

// ── Star row ─────────────────────────────────────────────────────────────────
function Stars({ rating, size = 16 }) {
  return (
    <span className="stars-row">
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} width={size} height={size} viewBox="0 0 24 24">
          <polygon
            points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
            fill={s <= Math.round(rating) ? 'var(--accent-cyan)' : 'var(--bg-card-hover)'}
            stroke="none"
          />
        </svg>
      ))}
    </span>
  )
}

// ── Placeholder thumbnail colors (since we have no real images) ───────────────
const THUMB_GRADIENTS = [
  'linear-gradient(135deg, #1a1f35, #2a1f4a)',
  'linear-gradient(135deg, #2a1a0a, #3a2a1a)',
  'linear-gradient(135deg, #0a1a2a, #1a2a3a)',
  'linear-gradient(135deg, #1a2a1a, #0a1a2a)',
]

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const product = getProductById(id)
  const { addToCart } = useCart()

  const [activeThumb, setActiveThumb] = useState(0)
  const [selectedColor, setSelectedColor] = useState(0)
  const [selectedStorage, setSelectedStorage] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 })

  if (!product) {
    return (
      <div className="pd-not-found">
        <h2>Product not found</h2>
        <button onClick={() => navigate('/products')}>← Back to Products</button>
      </div>
    )
  }

  const d = product.detail

  // Mouse move handler for zoom lens effect
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setMousePos({ x, y })
  }

  // ── Add to Cart handler ──────────────────────────────────────────────────
  const handleAddToCart = () => {
    const token = localStorage.getItem('token')
    const cartProduct = {
      id: product.id,
      brand: product.brand,
      name: product.name,
      price: product.price,
      image: product.image,
    }

    if (!token) {
      // Save product to retry after login
      localStorage.setItem('pendingCartItem', JSON.stringify(cartProduct))
      navigate('/login')
      return
    }

    addToCart(cartProduct)
    navigate('/cart')
  }

  // ── Buy Now handler ───────────────────────────────────────────────────────
  const handleBuyNow = () => {
    const token = localStorage.getItem('token')
    const cartProduct = {
      id: product.id,
      brand: product.brand,
      name: product.name,
      price: product.price,
      image: product.image,
    }

    if (!token) {
      localStorage.setItem('pendingCartItem', JSON.stringify(cartProduct))
      navigate('/login')
      return
    }

    addToCart(cartProduct)
    navigate('/cart')
  }

  return (
    <div className="pd-page">
      <div className="container">

        {/* Back link */}
        <button className="pd-back" onClick={() => navigate('/products')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
          Back to Products
        </button>

        {/* ── Main section ─────────────────────────────────────────────────── */}
        <div className="pd-main">

          {/* Left: Image gallery */}
          <div className="pd-gallery">

            {/* Main image with zoom */}
            <div
              className={`pd-main-img ${zoomed ? 'pd-main-img--zoomed' : ''}`}
              onMouseEnter={() => setZoomed(true)}
              onMouseLeave={() => setZoomed(false)}
              onMouseMove={handleMouseMove}
              style={{
                '--zoom-x': `${mousePos.x}%`,
                '--zoom-y': `${mousePos.y}%`,
                background: THUMB_GRADIENTS[activeThumb],
              }}
            >
              {/* Zoom indicator */}
              {!zoomed && (
                <span className="pd-zoom-hint">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                    <line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
                  </svg>
                  Hover to zoom
                </span>
              )}
            </div>

            {/* Thumbnails */}
            <div className="pd-thumbs">
              {THUMB_GRADIENTS.map((grad, i) => (
                <button
                  key={i}
                  className={`pd-thumb ${activeThumb === i ? 'pd-thumb--active' : ''}`}
                  onClick={() => setActiveThumb(i)}
                  style={{ background: grad }}
                />
              ))}
            </div>
          </div>

          {/* Right: Info */}
          <div className="pd-info">

            {/* Badge */}
            {d.badge && (
              <span className="pd-badge">{d.badge}</span>
            )}

            <h1 className="pd-name">{d.name}</h1>
            <p className="pd-desc">{d.description}</p>

            {/* Price */}
            <div className="pd-price-row">
              <span className="pd-price">${d.price.toLocaleString()}.00</span>
              {d.originalPrice && (
                <span className="pd-original">${d.originalPrice.toLocaleString()}.00</span>
              )}
            </div>

            <hr className="pd-divider" />

            {/* Color selector */}
            <div className="pd-option-group">
              <p className="pd-option-label">
                Finish: <span>{d.colors[selectedColor].name}</span>
              </p>
              <div className="pd-colors">
                {d.colors.map((c, i) => (
                  <button
                    key={i}
                    className={`pd-color-swatch ${selectedColor === i ? 'pd-color-swatch--active' : ''}`}
                    style={{ background: c.hex }}
                    onClick={() => setSelectedColor(i)}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            {/* Storage selector */}
            <div className="pd-option-group">
              <p className="pd-option-label">Storage</p>
              <div className="pd-storage">
                {d.storageOptions.map((s, i) => (
                  <button
                    key={i}
                    className={`pd-storage-btn ${selectedStorage === i ? 'pd-storage-btn--active' : ''}`}
                    onClick={() => setSelectedStorage(i)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* CTA buttons */}
            <div className="pd-ctas">
              <button className="pd-btn-cart" onClick={handleAddToCart}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
                Add to Cart
              </button>
              <button className="pd-btn-buy" onClick={handleBuyNow}>Buy Now</button>
            </div>

            {/* Specs grid */}
            <div className="pd-specs">
              {d.specs.map((spec, i) => (
                <div key={i} className="pd-spec-card">
                  <span className="pd-spec-icon">{spec.icon}</span>
                  <p className="pd-spec-label">{spec.label}</p>
                  <p className="pd-spec-value">{spec.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Reviews section ──────────────────────────────────────────────── */}
        <div className="pd-reviews">
          <div className="pd-reviews-header">
            <div>
              <h2 className="pd-reviews-title">Customer Reviews</h2>
              <div className="pd-reviews-summary">
                <Stars rating={d.avgRating} size={18} />
                <span className="pd-reviews-avg">{d.avgRating}</span>
                <span className="pd-reviews-count">({d.reviewCount.toLocaleString()} reviews)</span>
              </div>
            </div>
            <button className="pd-write-review">Write a review</button>
          </div>

          <div className="pd-review-grid">
            {d.reviews.map((r) => (
              <div key={r.id} className="pd-review-card">
                <div className="pd-review-top">
                  <div className="pd-reviewer-avatar">{r.initials}</div>
                  <div>
                    <p className="pd-reviewer-name">{r.name}</p>
                    {r.verified && <p className="pd-verified">Verified Buyer</p>}
                  </div>
                  <Stars rating={r.rating} size={13} />
                </div>
                <p className="pd-review-text">"{r.text}"</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
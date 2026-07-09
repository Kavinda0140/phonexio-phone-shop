import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './ProductDetail.css'

const API = 'http://localhost:5000/api/phones'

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

function StarPicker({ rating, onHover, onSelect }) {
  return (
    <div className="pd-star-picker" onMouseLeave={() => onHover(0)}>
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          className="pd-star-picker__btn"
          onMouseEnter={() => onHover(s)}
          onClick={() => onSelect(s)}
        >
          <svg width="28" height="28" viewBox="0 0 24 24">
            <polygon
              points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
              fill={s <= rating ? 'var(--accent-cyan)' : 'var(--bg-card-hover)'}
              stroke="none"
            />
          </svg>
        </button>
      ))}
    </div>
  )
}

const FALLBACK_GRADIENTS = [
  'linear-gradient(135deg, #1a1f35, #2a1f4a)',
  'linear-gradient(135deg, #2a1a0a, #3a2a1a)',
  'linear-gradient(135deg, #0a1a2a, #1a2a3a)',
  'linear-gradient(135deg, #1a2a1a, #0a1a2a)',
]

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const [activeThumb, setActiveThumb] = useState(0)
  const [selectedColor, setSelectedColor] = useState(0)
  const [selectedStorage, setSelectedStorage] = useState(0)
  const [hovered, setHovered] = useState(false)

  const [reviews, setReviews] = useState([])
const [avgRating, setAvgRating] = useState(0)
const [reviewCount, setReviewCount] = useState(0)
const [myReview, setMyReview] = useState(null)
const [showReviewForm, setShowReviewForm] = useState(false)
const [reviewRating, setReviewRating] = useState(0)
const [reviewHoverRating, setReviewHoverRating] = useState(0)
const [reviewText, setReviewText] = useState('')
const [reviewSubmitting, setReviewSubmitting] = useState(false)
const [reviewError, setReviewError] = useState('')

const fetchReviews = async () => {
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(`http://localhost:5000/api/reviews/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    const data = await res.json()
    if (res.ok) {
      setReviews(data.reviews)
      setAvgRating(data.avgRating)
      setReviewCount(data.reviewCount)
      const mine = data.reviews.find((r) => r.isOwn)
      setMyReview(mine || null)
      if (mine) {
        setReviewRating(mine.rating)
        setReviewText(mine.text)
      }
    }
  } catch (err) {
    console.error('Failed to load reviews:', err)
  }
}

useEffect(() => {
  fetchReviews()
}, [id])

// Auto-open the review form when arriving from "My Orders" (?review=1)
useEffect(() => {
  if (product && searchParams.get('review') === '1') {
    setShowReviewForm(true)
    setTimeout(() => {
      document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 150)
  }
}, [product, searchParams])

const handleSubmitReview = async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    navigate('/login')
    return
  }
  if (reviewRating === 0) {
    setReviewError('Please select a star rating.')
    return
  }
  if (!reviewText.trim()) {
    setReviewError('Please write a short review.')
    return
  }

  setReviewError('')
  setReviewSubmitting(true)
  try {
    const res = await fetch(`http://localhost:5000/api/reviews/${id}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ rating: reviewRating, text: reviewText }),
    })
    const data = await res.json()
    if (res.ok) {
      setShowReviewForm(false)
      fetchReviews() // refresh the list + average with the new/updated review
    } else {
      setReviewError(data.message || 'Failed to submit review.')
    }
  } catch (err) {
    setReviewError('Server error. Please try again.')
  } finally {
    setReviewSubmitting(false)
  }
}

  useEffect(() => {
    const fetchPhone = async () => {
      try {
        setLoading(true)
        const res = await fetch(`${API}/${id}`)
        if (res.status === 404) { setNotFound(true); return }
        const data = await res.json()
        if (res.ok) setProduct(data.phone)
        else setNotFound(true)
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    fetchPhone()
  }, [id])

  const getFinalPrice = () => {
    if (!product) return 0
    const d = product.detail
    const storageMod = d.storageOptions?.[selectedStorage]?.priceModifier || 0
    const colorMod = d.colors?.[selectedColor]?.priceModifier || 0
    return (d.price || 0) + storageMod + colorMod
  }

  // 👇 NEW: finds the stock count for the currently selected storage+color combo.
  // Returns null if the phone has no variant data at all (older listings).
  const getVariantStock = () => {
    if (!product) return null
    const d = product.detail
    if (!d.variants || d.variants.length === 0) return null

    const storageLabel = d.storageOptions?.[selectedStorage]?.label
    const colorName = d.colors?.[selectedColor]?.name
    const variant = d.variants.find(
      (v) => v.storageLabel === storageLabel && v.colorName === colorName
    )
    return variant ? variant.stockCount : 0
  }

  const handleAddToCart = () => {
  const token = localStorage.getItem('token')
  const cartProduct = {
    id: product.id.toString(),
    brand: product.brand,
    name: product.name,
    price: getFinalPrice(),
    image: product.image || null,
    color: d.colors?.[selectedColor]?.name || '',
    storage: d.storageOptions?.[selectedStorage]?.label || '',
    specs: d.specs || [],
  }
  if (!token) {
    localStorage.setItem('pendingCartItem', JSON.stringify(cartProduct))
    navigate('/login')
    return
  }
  addToCart(cartProduct)
  navigate('/cart')
}

const handleBuyNow = () => {
  const token = localStorage.getItem('token')
  const cartProduct = {
    id: product.id.toString(),
    brand: product.brand,
    name: product.name,
    price: getFinalPrice(),
    image: product.image || null,
    color: d.colors?.[selectedColor]?.name || '',
    storage: d.storageOptions?.[selectedStorage]?.label || '',
    specs: d.specs || [],
  }
  if (!token) {
    localStorage.setItem('pendingCartItem', JSON.stringify(cartProduct))
    localStorage.setItem('pendingRedirect', '/checkout')
    navigate('/login')
    return
  }
  addToCart(cartProduct)
  navigate('/checkout')
}

  if (loading) {
    return (
      <div className="pd-page">
        <div className="container products-loading">
          <div className="products-loading__spinner" />
          <p>Loading product...</p>
        </div>
      </div>
    )
  }

  if (notFound || !product) {
    return (
      <div className="pd-not-found">
        <h2>Product not found</h2>
        <button onClick={() => navigate('/products')}>← Back to Products</button>
      </div>
    )
  }

  const d = product.detail
  const imageList = product.images && product.images.length > 0 ? product.images : null
  const activeImage = imageList ? imageList[activeThumb] : null
  const finalPrice = getFinalPrice()
  const variantStock = getVariantStock() // 👈 NEW: null = no variant data, 0 = out of stock, >0 = in stock
  const isOutOfStock = variantStock === 0

  return (
    <div className="pd-page">
      <div className="container">

        <button className="pd-back" onClick={() => navigate('/products')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
          Back to Products
        </button>

        <div className="pd-main">

          {/* ── Left: Image gallery ── */}
          <div className="pd-gallery">

            {/* Main image — hover to slightly enlarge */}
            <div
              className={`pd-main-img ${hovered ? 'pd-main-img--hovered' : ''}`}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              style={activeImage ? {
                backgroundImage: `url(${activeImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              } : {
                background: FALLBACK_GRADIENTS[activeThumb % 4],
              }}
            />

            {/* Thumbnails */}
            <div className="pd-thumbs">
              {imageList
                ? imageList.map((img, i) => (
                    <button
                      key={i}
                      className={`pd-thumb ${activeThumb === i ? 'pd-thumb--active' : ''}`}
                      onClick={() => setActiveThumb(i)}
                      style={{
                        backgroundImage: `url(${img})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                    />
                  ))
                : FALLBACK_GRADIENTS.map((grad, i) => (
                    <button
                      key={i}
                      className={`pd-thumb ${activeThumb === i ? 'pd-thumb--active' : ''}`}
                      onClick={() => setActiveThumb(i)}
                      style={{ background: grad }}
                    />
                  ))
              }
            </div>
          </div>

          {/* ── Right: Info ── */}
          <div className="pd-info">
            {d.badge && <span className="pd-badge">{d.badge}</span>}

            <h1 className="pd-name">{d.name}</h1>
            <p className="pd-desc">{d.description || 'No description available.'}</p>

            <div className="pd-price-row">
              <span className="pd-price">${finalPrice.toLocaleString()}.00</span>
              {d.originalPrice && (
                <span className="pd-original">${d.originalPrice.toLocaleString()}.00</span>
              )}
            </div>

            <hr className="pd-divider" />

            {/* Color selector */}
            {d.colors && d.colors.length > 0 && (
              <div className="pd-option-group">
                <p className="pd-option-label">
                  Finish: <span>{d.colors[selectedColor]?.name}</span>
                  {d.colors[selectedColor]?.priceModifier > 0 && (
                    <span className="pd-option-extra"> (+${d.colors[selectedColor].priceModifier})</span>
                  )}
                </p>
                <div className="pd-colors">
                  {d.colors.map((c, i) => (
                    <button
                      key={i}
                      className={`pd-color-swatch ${selectedColor === i ? 'pd-color-swatch--active' : ''}`}
                      style={{ background: c.hex }}
                      onClick={() => setSelectedColor(i)}
                      title={c.priceModifier > 0 ? `${c.name} (+$${c.priceModifier})` : c.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Storage selector */}
            {d.storageOptions && d.storageOptions.length > 0 && (
              <div className="pd-option-group">
                <p className="pd-option-label">Storage</p>
                <div className="pd-storage">
                  {d.storageOptions.map((s, i) => (
                    <button
                      key={i}
                      className={`pd-storage-btn ${selectedStorage === i ? 'pd-storage-btn--active' : ''}`}
                      onClick={() => setSelectedStorage(i)}
                    >
                      {s.label}
                      {s.priceModifier > 0 && <span className="pd-storage-extra"> (+${s.priceModifier})</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 👇 NEW: stock status for the currently selected storage+color combination */}
            {variantStock !== null && (
              <p className={`pd-stock-indicator ${isOutOfStock ? 'pd-stock-indicator--out' : ''}`}>
                {isOutOfStock
                  ? 'Out of Stock for this combination'
                  : `${variantStock} in stock`}
              </p>
            )}

            {/* CTA buttons */}
            <div className="pd-ctas">
              <button className="pd-btn-cart" onClick={handleAddToCart} disabled={isOutOfStock}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
                Add to Cart
              </button>
              <button className="pd-btn-buy" onClick={handleBuyNow} disabled={isOutOfStock}>
                {isOutOfStock ? 'Out of Stock' : 'Buy Now'}
              </button>
            </div>

            {/* Specs */}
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

        {/* Reviews */}
<div className="pd-reviews" id="reviews">
  <div className="pd-reviews-header">
    <div>
      <h2 className="pd-reviews-title">Customer Reviews</h2>
      {reviewCount > 0 ? (
        <div className="pd-reviews-summary">
          <Stars rating={avgRating} size={18} />
          <span className="pd-reviews-avg">{avgRating}</span>
          <span className="pd-reviews-count">({reviewCount.toLocaleString()} reviews)</span>
        </div>
      ) : (
        <p className="pd-reviews-empty-note">No reviews yet — be the first to share your thoughts.</p>
      )}
    </div>
    <button className="pd-write-review-btn" onClick={() => setShowReviewForm((v) => !v)}>
      {myReview ? 'Edit your review' : 'Write a review'}
    </button>
  </div>

  {showReviewForm && (
    <div className="pd-review-form">
      <p className="pd-review-form__label">Your Rating</p>
      <StarPicker
        rating={reviewHoverRating || reviewRating}
        onHover={setReviewHoverRating}
        onSelect={setReviewRating}
      />
      <textarea
        className="pd-review-form__textarea"
        placeholder="Share your experience with this product..."
        value={reviewText}
        onChange={(e) => setReviewText(e.target.value)}
        rows={4}
      />
      {reviewError && <p className="pd-review-form__error">{reviewError}</p>}
      <div className="pd-review-form__actions">
        <button className="pd-review-form__cancel" onClick={() => setShowReviewForm(false)}>
          Cancel
        </button>
        <button className="pd-review-form__submit" onClick={handleSubmitReview} disabled={reviewSubmitting}>
          {reviewSubmitting ? 'Submitting...' : myReview ? 'Update Review' : 'Submit Review'}
        </button>
      </div>
    </div>
  )}

  {reviews.length > 0 && (
    <div className="pd-review-grid">
      {reviews.map((r) => (
        <div key={r.id} className={`pd-review-card ${r.isOwn ? 'pd-review-card--own' : ''}`}>
          <div className="pd-review-top">
            <div className="pd-reviewer-avatar">{r.initials}</div>
            <div>
              <p className="pd-reviewer-name">{r.name}{r.isOwn && ' (You)'}</p>
              {r.verified && <p className="pd-verified">Verified Buyer</p>}
            </div>
            <Stars rating={r.rating} size={13} />
          </div>
          <p className="pd-review-text">"{r.text}"</p>
        </div>
      ))}
    </div>
  )}
</div>

      </div>
    </div>
  )
}
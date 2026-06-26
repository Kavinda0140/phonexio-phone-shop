import { useNavigate } from 'react-router-dom'
import './ProductCard.css'

// Cart icon SVG
function CartIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
      <line x1="3" y1="6" x2="21" y2="6"/>
      <path d="M16 10a4 4 0 0 1-8 0"/>
    </svg>
  )
}

// Star icon
function StarIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--accent-cyan)" stroke="none">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
    </svg>
  )
}

export default function ProductCard({ product }) {
  const navigate = useNavigate()

  return (
    <div
      className="pcard"
      onClick={() => navigate(`/products/${product.id}`)}
    >
      {/* Badge */}
      {product.badge && (
        <span className={`pcard-badge pcard-badge--${product.badgeColor}`}>
          {product.badge}
        </span>
      )}

      {/* Image */}
      <div className="pcard-image">
        {product.image
          ? <img src={product.image} alt={product.name} />
          : <div className="pcard-image-placeholder" />
        }
      </div>

      {/* Info */}
      <div className="pcard-body">
        <div className="pcard-meta">
          <span className="pcard-brand">{product.brand}</span>
          <span className="pcard-rating">
            <StarIcon /> {product.rating}
          </span>
        </div>

        <h3 className="pcard-name">{product.name}</h3>

        {product.highlight && (
          <p className="pcard-highlight">✦ {product.highlight}</p>
        )}

        <div className="pcard-footer">
          <div className="pcard-price-wrap">
            {product.originalPrice && (
              <span className="pcard-original">
                ${product.originalPrice.toLocaleString()}
              </span>
            )}
            <span
              className={`pcard-price ${
                product.originalPrice ? 'pcard-price--sale' : ''
              }`}
            >
              ${product.price.toLocaleString()}
            </span>
          </div>

          <button
            className="pcard-add-btn"
            onClick={(e) => {
              e.stopPropagation() // Card click එක නවත්වනවා
              alert(`${product.name} added to cart!`)
            }}
          >
            <CartIcon />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  )
}
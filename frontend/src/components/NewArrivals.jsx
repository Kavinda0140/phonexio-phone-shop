import { newArrivals } from '../services/productService'
import './NewArrivals.css'

function ProductCard({ product }) {
  return (
    <div className={`product-card ${product.large ? 'product-card--large' : ''}`}>
      {product.tag && (
        <span className={`product-tag product-tag--${product.tagColor}`}>
          {product.tag}
        </span>
      )}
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
          {product.large
            ? <button className="add-btn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
              </button>
            : <button className="buy-btn">Buy Now</button>
          }
        </div>
      </div>
    </div>
  )
}

export default function NewArrivals() {
  const large = newArrivals.filter(p => p.large)
  const small = newArrivals.filter(p => !p.large)

  return (
    <section className="new-arrivals">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">New Arrivals</h2>
            <p className="section-subtitle">The latest hardware in the Nexus ecosystem.</p>
          </div>
          <a href="#" className="view-all">
            View All Collections
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </a>
        </div>

        <div className="arrivals-grid">
          <div className="arrivals-col-large">
            {large.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
          <div className="arrivals-col-small">
            {small.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </div>
    </section>
  )
}
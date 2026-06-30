import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './Cart.css'

export default function Cart() {
  const { cartItems, removeFromCart, updateQuantity, clearCart, totalPrice } = useCart()
  const navigate = useNavigate()

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <h1 className="cart-title">Your Cart</h1>
          <div className="cart-empty">
            <div className="cart-empty__icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add some devices to get started.</p>
            <button className="cart-shop-btn" onClick={() => navigate('/products')}>
              Browse Products
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <h1 className="cart-title">Your Cart</h1>
          <button className="cart-clear-btn" onClick={clearCart}>
            Clear All
          </button>
        </div>

        <div className="cart-layout">
          {/* Items list */}
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item.id} className="cart-item">
                {/* Image */}
                <div className="cart-item__image">
                  {item.image
                    ? <img src={item.image} alt={item.name} />
                    : <div className="cart-item__placeholder" />
                  }
                </div>

                {/* Info */}
                <div className="cart-item__info">
                  <span className="cart-item__brand">{item.brand}</span>
                  <h3 className="cart-item__name">{item.name}</h3>
                  <p className="cart-item__price">${item.price.toLocaleString()}</p>
                </div>

                {/* Quantity */}
                <div className="cart-item__qty">
                  <button
                    className="qty-btn"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  >−</button>
                  <span className="qty-num">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  >+</button>
                </div>

                {/* Subtotal */}
                <p className="cart-item__subtotal">
                  ${(item.price * item.quantity).toLocaleString()}
                </p>

                {/* Remove */}
                <button
                  className="cart-item__remove"
                  onClick={() => removeFromCart(item.id)}
                  title="Remove"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                    <path d="M10 11v6M14 11v6"/>
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>

          {/* Order summary */}
          <div className="cart-summary">
            <h2 className="summary-title">Order Summary</h2>

            <div className="summary-rows">
              {cartItems.map(item => (
                <div key={item.id} className="summary-row">
                  <span>{item.name} × {item.quantity}</span>
                  <span>${(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="summary-divider" />

            <div className="summary-row summary-row--total">
              <span>Total</span>
              <span>${totalPrice.toLocaleString()}</span>
            </div>

            <div className="summary-shipping">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
                <circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
              </svg>
              Free shipping on orders over $99
            </div>

            <button
              className="summary-checkout-btn"
              onClick={() => alert('Checkout coming soon!')}
            >
              Proceed to Checkout
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>

            <button
              className="summary-continue-btn"
              onClick={() => navigate('/products')}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
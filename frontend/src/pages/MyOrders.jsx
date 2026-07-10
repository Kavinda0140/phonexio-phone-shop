import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import './MyOrders.css'

const API = 'http://localhost:5000/api/orders'

// Order lifecycle the customer is allowed to see progress for.
// completed / cancelled are terminal states handled separately below.
const FLOW_STEPS = [
  { key: 'pending', label: 'Order Placed', bars: 1 },
  { key: 'packed', label: 'Packed', bars: 2 },
  { key: 'delivered', label: 'Delivered', bars: 3 },
]

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Signature element: signal-strength bars instead of a generic numbered
// stepper. Bar count = fulfillment progress, so it reads as real info
// (like phone signal) rather than decoration.
function SignalBars({ activeCount, total = 3, dead = false }) {
  return (
    <span className={`signal-bars ${dead ? 'signal-bars--dead' : ''}`} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`signal-bars__bar ${i < activeCount ? 'signal-bars__bar--lit' : ''}`}
          style={{ height: `${((i + 1) / total) * 100}%` }}
        />
      ))}
    </span>
  )
}

function OrderTimeline({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="my-orders-timeline my-orders-timeline--cancelled">
        <SignalBars activeCount={0} dead />
        <div>
          <p className="my-orders-timeline__title">Order cancelled</p>
          <p className="my-orders-timeline__sub">No signal — this order will not be fulfilled.</p>
        </div>
      </div>
    )
  }

  // "completed" is treated visually the same as fully delivered.
  const currentIndex =
    status === 'completed'
      ? FLOW_STEPS.length - 1
      : FLOW_STEPS.findIndex((s) => s.key === status)

  return (
    <div className="my-orders-timeline">
      {FLOW_STEPS.map((step, i) => {
        const reached = i <= currentIndex
        const isCurrent = i === currentIndex && status !== 'completed'
        return (
          <div key={step.key} className="my-orders-timeline__step">
            <SignalBars activeCount={reached ? step.bars : 0} />
            <div className="my-orders-timeline__text">
              <p className={`my-orders-timeline__title ${reached ? 'is-reached' : ''}`}>
                {step.label}
              </p>
              {isCurrent && <p className="my-orders-timeline__sub">In progress</p>}
              {status === 'completed' && step.key === 'delivered' && (
                <p className="my-orders-timeline__sub">Completed</p>
              )}
            </div>
            {i < FLOW_STEPS.length - 1 && (
              <span className={`my-orders-timeline__connector ${i < currentIndex ? 'is-filled' : ''}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function OrderCard({ order }) {
  const [open, setOpen] = useState(false)

  return (
    <div className={`my-orders-card ${open ? 'is-open' : ''}`}>
      <button className="my-orders-card__summary" onClick={() => setOpen((v) => !v)}>
        <div className="my-orders-card__id-block">
          <span className="my-orders-card__id">#PHX-{order._id.slice(-5).toUpperCase()}</span>
          <span className="my-orders-card__date">{formatDate(order.createdAt)}</span>
        </div>

        <span className={`my-orders-status my-orders-status--${order.status}`}>
          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </span>

        <span className="my-orders-card__items">
          {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
        </span>

        <span className="my-orders-card__total">${order.total.toLocaleString()}</span>

        <span className={`my-orders-card__chevron ${open ? 'is-open' : ''}`}>⌄</span>
      </button>

      {open && (
        <div className="my-orders-card__details">
          <OrderTimeline status={order.status} />

          {/* Delivered — informational only, admin marks it completed */}
          {order.status === 'delivered' && (
            <div className="my-orders-delivery-notice">
              <p className="my-orders-delivery-notice__text">
                📦 Your order is out for delivery — arriving today!
              </p>
            </div>
          )}

          {/* Completed — invite a review per purchased product */}
          {order.status === 'completed' && (
            <div className="my-orders-review-prompt">
              <p className="my-orders-review-prompt__label">Loved it? Leave a review</p>
              <div className="my-orders-review-prompt__items">
                {order.items.map((item, i) => (
                  <Link
                    key={i}
                    to={`/products/${item.productId || item.id}?review=1`}
                    className="my-orders-review-prompt__btn"
                  >
                    ⭐ Review {item.name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="my-orders-card__items-list">
            {order.items.map((item, i) => (
              <div key={i} className="my-orders-item-row">
                <div className="my-orders-item-row__img">
                  {item.image ? <img src={item.image} alt={item.name} /> : <span>📱</span>}
                </div>
                <div className="my-orders-item-row__info">
                  <p className="my-orders-item-row__name">{item.name}</p>
                  <p className="my-orders-item-row__qty">Qty: {item.quantity}</p>
                </div>
                <p className="my-orders-item-row__price">
                  ${(item.price * item.quantity).toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          <div className="my-orders-card__shipping">
            <p className="my-orders-card__label">Shipping to</p>
            <p className="my-orders-card__text">
              {order.shipping.firstName} {order.shipping.lastName}<br />
              {order.shipping.address}, {order.shipping.city} {order.shipping.postalCode}
            </p>
            <p className="my-orders-card__text">
              📞 {order.shipping.phone || 'N/A'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchMyOrders = useCallback(async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/my-orders`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to load orders')
      const data = await res.json()
      // Newest first, so an order placed today always surfaces at the top.
      const sorted = [...data].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      )
      setOrders(sorted)
      setError('')
    } catch (err) {
      setError('Could not load your orders. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMyOrders()
  }, [fetchMyOrders])

  return (
    <div className="my-orders-page">
      <div className="my-orders-header">
        <div>
          <h1 className="my-orders-title">My Orders</h1>
          <p className="my-orders-subtitle">Track every order you've placed with Phonexio.</p>
        </div>
        <button className="my-orders-refresh" onClick={fetchMyOrders} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {loading ? (
        <p className="my-orders-empty">Loading your orders…</p>
      ) : error ? (
        <div className="my-orders-empty my-orders-empty--error">
          <p>{error}</p>
          <button onClick={fetchMyOrders}>Try again</button>
        </div>
      ) : orders.length === 0 ? (
        <div className="my-orders-empty">
          <p>You haven't placed any orders yet.</p>
          <Link to="/products" className="my-orders-empty__cta">Start shopping</Link>
        </div>
      ) : (
        <div className="my-orders-list">
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} />
          ))}
        </div>
      )}
    </div>
  )
}
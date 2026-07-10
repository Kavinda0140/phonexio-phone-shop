import { useState, useEffect, useMemo } from 'react'
import './Orders.css'

const API = 'http://localhost:5000/api/admin'
const PER_PAGE = 10

const TABS = [
  { id: 'all', label: 'All Orders' },
  { id: 'pending', label: 'Pending' },
  { id: 'packed', label: 'Packed' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
]

const STATUS_LABEL = {
  pending: 'Pending',
  packed: 'Packed',
  delivered: 'Delivered',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

// Defines which statuses an order is allowed to move to NEXT, based on its current status
const STATUS_FLOW = {
  pending: ['packed'],
  packed: ['delivered'],
  delivered: ['completed', 'cancelled'],
  completed: [],   // final state — no further changes
  cancelled: [],   // final state — no further changes
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

function ItemIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="5" y="2" width="14" height="20" rx="2" /><line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
  )
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [viewedFromTab, setViewedFromTab] = useState('all')
  const [draftStatus, setDraftStatus] = useState('')
  const [statusUpdating, setStatusUpdating] = useState(false)

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error('Failed to load orders')
      const data = await res.json()
      setOrders(data)
    } catch (err) {
      setError('Could not load orders. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchesTab = activeTab === 'all' || o.status === activeTab
      const idMatch = o._id.toLowerCase().includes(search.toLowerCase())
      const nameMatch = (o.userId?.name || '').toLowerCase().includes(search.toLowerCase())
      const matchesSearch = idMatch || nameMatch
      return matchesTab && matchesSearch
    })
  }, [orders, activeTab, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  // ── Stats ────────────────────────────────────────────────────────────────
  const totalOrders = orders.length
  const lifetimeSpend = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0)

  const handleTabChange = (id) => {
    setActiveTab(id)
    setPage(1)
  }

  const handleStatusChange = async (orderId, newStatus) => {
  setStatusUpdating(true)
  try {
    const token = localStorage.getItem('token')
    const res = await fetch(`${API}/orders/${orderId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: newStatus }),
    })
    const data = await res.json()
    if (res.ok) {
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)))
      setSelectedOrder(null) // 👈 modal eka close karanawa
    }
  } catch (err) {
    console.error('Failed to update status:', err)
  } finally {
    setStatusUpdating(false)
  }
}

  const handlePageChange = (delta) => {
    setPage((p) => Math.min(totalPages, Math.max(1, p + delta)))
  }

  return (
    <div className="orders-page">
      {/* ── Header ── */}
      <div className="orders-header">
        <div>
          <h1 className="orders-title">Orders</h1>
          <p className="orders-subtitle">Manage and track all Phonexio customer orders.</p>
        </div>
        <div className="orders-stats">
          <div className="orders-stat-card">
            <p className="orders-stat-card__label">Total Orders</p>
            <p className="orders-stat-card__value">{loading ? '...' : totalOrders.toLocaleString()}</p>
          </div>
          <div className="orders-stat-card">
            <p className="orders-stat-card__label">Lifetime Spend</p>
            <p className="orders-stat-card__value">
              {loading ? '...' : `$${lifetimeSpend.toLocaleString()}`}
            </p>
          </div>
        </div>
      </div>

      {/* ── Toolbar: tabs + search ── */}
      <div className="orders-toolbar">
        <div className="orders-tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`orders-tab ${activeTab === t.id ? 'orders-tab--active' : ''}`}
              onClick={() => handleTabChange(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="orders-search">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by order ID or customer..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>
      </div>

      {/* ── Table ── */}
      <div className="orders-table-panel">
        {loading ? (
          <p className="orders-empty">Loading orders...</p>
        ) : error ? (
          <p className="orders-empty orders-empty--error">{error}</p>
        ) : filtered.length === 0 ? (
          <p className="orders-empty">No orders found.</p>
        ) : (
          <>
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Items</th>
                  <th>Total Price</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <div className="orders-id-cell">
                        <span className="orders-id-icon"><ItemIcon /></span>
                        #PHX-{order._id.slice(-5).toUpperCase()}
                      </div>
                    </td>
                    <td className="orders-date">{formatDate(order.createdAt)}</td>
                    <td>
                      <span className={`orders-status-badge orders-status-badge--${order.status}`}>
                        {STATUS_LABEL[order.status]}
                      </span>
                    </td>
                    <td className="orders-items-count">
                      {order.items.length} {order.items.length === 1 ? 'Item' : 'Items'}
                    </td>
                    <td className="orders-total">${order.total.toLocaleString()}</td>
                    <td>
                      <button
  className="orders-view-btn"
  onClick={() => {
    setSelectedOrder(order)
    setViewedFromTab(activeTab)
    setDraftStatus(order.status)
  }}
>
  View Details
</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="orders-pagination">
              <span className="orders-pagination__info">
                Showing {(page - 1) * PER_PAGE + 1} to{' '}
                {Math.min(page * PER_PAGE, filtered.length)} of {filtered.length} orders
              </span>
              <div className="orders-pagination__controls">
                <button disabled={page === 1} onClick={() => handlePageChange(-1)}>&lsaquo;</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .slice(Math.max(0, page - 2), Math.max(0, page - 2) + 3)
                  .map((p) => (
                    <button
                      key={p}
                      className={p === page ? 'active' : ''}
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </button>
                  ))}
                <button disabled={page === totalPages} onClick={() => handlePageChange(1)}>&rsaquo;</button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── Order details modal ── */}
      {selectedOrder && (
        <div className="orders-modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="orders-modal" onClick={(e) => e.stopPropagation()}>
            <div className="orders-modal__header">
              <h2>Order #PHX-{selectedOrder._id.slice(-5).toUpperCase()}</h2>
              <button className="orders-modal__close" onClick={() => setSelectedOrder(null)}>✕</button>
            </div>

            <div className="orders-modal__section">
  <p className="orders-modal__label">Status</p>
  {viewedFromTab !== 'all' && STATUS_FLOW[selectedOrder.status].length > 0 ? (
    <>
      <select
        className="orders-status-select"
        value={draftStatus}
        disabled={statusUpdating}
        onChange={(e) => setDraftStatus(e.target.value)}
      >
        <option value={selectedOrder.status}>{STATUS_LABEL[selectedOrder.status]}</option>
        {STATUS_FLOW[selectedOrder.status].map((nextStatus) => (
          <option key={nextStatus} value={nextStatus}>{STATUS_LABEL[nextStatus]}</option>
        ))}
      </select>

      {draftStatus !== selectedOrder.status && (
        <button
          className="orders-status-confirm-btn"
          disabled={statusUpdating}
          onClick={() => handleStatusChange(selectedOrder._id, draftStatus)}
        >
          {statusUpdating ? 'Updating...' : `Update to ${STATUS_LABEL[draftStatus]}`}
        </button>
      )}
    </>
  ) : (
    <span className={`orders-status-badge orders-status-badge--${selectedOrder.status}`}>
      {STATUS_LABEL[selectedOrder.status]}
    </span>
  )}
</div>

            <div className="orders-modal__section">
              <p className="orders-modal__label">Customer</p>
              <p className="orders-modal__text">
                {selectedOrder.userId?.name || 'Unknown'} — {selectedOrder.userId?.email || 'N/A'}
              </p>
              <p className="orders-modal__text">
                {selectedOrder.userId?.phone || 'No phone number provided'}
              </p>
            </div>

            <div className="orders-modal__section">
              <p className="orders-modal__label">Shipping Address</p>
              <p className="orders-modal__text">
                {selectedOrder.shipping.firstName} {selectedOrder.shipping.lastName}<br />
                {selectedOrder.shipping.address}, {selectedOrder.shipping.city} {selectedOrder.shipping.postalCode}
              </p>
              <p className="orders-modal__text">
                📞 {selectedOrder.shipping.phone || 'N/A'}
              </p>
            </div>

            <div className="orders-modal__section">
              <p className="orders-modal__label">Items</p>
              <div className="orders-modal__items">
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="orders-modal__item">
                    <div className="orders-modal__item-img">
                      {item.image ? <img src={item.image} alt={item.name} /> : <span>📱</span>}
                    </div>
                    <div className="orders-modal__item-info">
                      <p className="orders-modal__item-name">{item.name}</p>
                      <p className="orders-modal__item-qty">Qty: {item.quantity}</p>
                    </div>
                    <p className="orders-modal__item-price">
                      ${(item.price * item.quantity).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="orders-modal__totals">
              <div className="orders-modal__row">
                <span>Subtotal</span>
                <span>${selectedOrder.subtotal.toLocaleString()}</span>
              </div>
              <div className="orders-modal__row">
                <span>Shipping</span>
                <span>{selectedOrder.shipping_cost === 0 ? 'FREE' : `$${selectedOrder.shipping_cost}`}</span>
              </div>
              <div className="orders-modal__row">
                <span>Tax</span>
                <span>${selectedOrder.tax}</span>
              </div>
              <div className="orders-modal__row orders-modal__row--total">
                <span>Total</span>
                <span>${selectedOrder.total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
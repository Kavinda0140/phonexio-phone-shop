import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './ManagePhones.css'

const API = 'http://localhost:5000/api/phones'

export default function ManagePhones() {
  const navigate = useNavigate()
  const [phones, setPhones] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState([])
  const [deleteModal, setDeleteModal] = useState(null) // phone to delete
  const [deleting, setDeleting] = useState(false)

  const token = localStorage.getItem('token')

  const fetchPhones = async () => {
    try {
      setLoading(true)
      const res = await fetch(API, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (res.ok) setPhones(data.phones)
    } catch (err) {
      console.error('Failed to fetch phones:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchPhones() }, [])

  // ── Filter by search ───────────────────────────────────────────────────────
  const filtered = phones.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase())
  )

  // ── Stats ──────────────────────────────────────────────────────────────────
  const totalSKU = phones.length
  const inStock = phones.filter(p => (p.stockCount || 0) > 0).length
  const warehouseValue = phones.reduce((sum, p) => sum + (p.price || 0), 0)

  // ── Select / Deselect ──────────────────────────────────────────────────────
  const toggleSelect = (id) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }

  const toggleAll = () => {
    if (selected.length === filtered.length) setSelected([])
    else setSelected(filtered.map(p => p.id))
  }

  // ── Delete single ──────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteModal) return
    setDeleting(true)
    try {
      const res = await fetch(`${API}/${deleteModal.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        setPhones(prev => prev.filter(p => p.id !== deleteModal.id))
        setDeleteModal(null)
      }
    } catch (err) {
      console.error('Delete failed:', err)
    } finally {
      setDeleting(false)
    }
  }

  // ── Bulk delete ────────────────────────────────────────────────────────────
  const handleBulkDelete = async () => {
    if (selected.length === 0) return
    setDeleting(true)
    try {
      await Promise.all(
        selected.map(id =>
          fetch(`${API}/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          })
        )
      )
      setPhones(prev => prev.filter(p => !selected.includes(p.id)))
      setSelected([])
    } catch (err) {
      console.error('Bulk delete failed:', err)
    } finally {
      setDeleting(false)
    }
  }

  // ── Stock status helper ─────────────────────────────────────────────────────
  const getStockStatus = (phone) => {
    const count = Number(phone.stockCount || 0)
    if (count === 0) return { label: 'Out of Stock', count: 0, type: 'out' }
    if (count < 10) return { label: 'Low Stock', count, type: 'low' }
    return { label: 'In Stock', count, type: 'in' }
  }

  // ── SKU helper ─────────────────────────────────────────────────────────────
  const getSKU = (phone) => {
    const prefix = phone.brand.substring(0, 3).toUpperCase()
    const nameCode = phone.name.replace(/\s/g, '').substring(0, 4).toUpperCase()
    const storage = phone.detail?.storageOptions?.[0] || '128'
    return `${prefix}-${nameCode}-${storage}`
  }

  return (
    <div className="mp-page">

      {/* ── Header ── */}
      <div className="mp-header">
        <div>
          <h1 className="mp-title">Inventory Overview</h1>
          <p className="mp-subtitle">Manage your global hardware stock and product listings.</p>
        </div>
        <button className="mp-add-btn" onClick={() => navigate('/admin/add-phone')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add New Phone
        </button>
      </div>

      {/* ── Stat cards ── */}
      <div className="mp-stats">
        <div className="mp-stat-card">
          <p className="mp-stat-label">Total SKU</p>
          <p className="mp-stat-value">{totalSKU.toLocaleString()}</p>
          <p className="mp-stat-sub mp-stat-sub--up">↗ +12% this month</p>
        </div>
        <div className="mp-stat-card">
          <p className="mp-stat-label">In Stock</p>
          <p className="mp-stat-value">{inStock}</p>
          <div className="mp-stat-bar">
            <div className="mp-stat-bar__fill" style={{ width: `${totalSKU ? (inStock / totalSKU) * 100 : 0}%` }} />
          </div>
        </div>
        <div className="mp-stat-card">
          <p className="mp-stat-label">Low Stock Items</p>
          <p className="mp-stat-value mp-stat-value--red">
            {phones.filter(p => (p.detail?.storageOptions?.length || 0) <= 1).length}
          </p>
          <p className="mp-stat-sub">Action required soon</p>
        </div>
        <div className="mp-stat-card">
          <p className="mp-stat-label">Warehouse Value</p>
          <p className="mp-stat-value">
            ${warehouseValue >= 1000000
              ? `${(warehouseValue / 1000000).toFixed(1)}M`
              : warehouseValue >= 1000
              ? `${(warehouseValue / 1000).toFixed(1)}K`
              : warehouseValue.toLocaleString()
            }
          </p>
          <p className="mp-stat-sub">Estimated retail value</p>
        </div>
      </div>

      {/* ── Table panel ── */}
      <div className="mp-panel">

        {/* Search + Filter */}
        <div className="mp-toolbar">
          <div className="mp-search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Search by model name or SKU..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button className="mp-filter-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/>
              <line x1="11" y1="18" x2="13" y2="18"/>
            </svg>
            Filters
          </button>
        </div>

        {/* Bulk actions */}
        <div className="mp-bulk">
          <span className="mp-bulk-label">Bulk Actions:</span>
          <button className="mp-bulk-btn" disabled={selected.length === 0}>Export</button>
          <button
            className="mp-bulk-btn mp-bulk-btn--danger"
            disabled={selected.length === 0 || deleting}
            onClick={handleBulkDelete}
          >
            Delete
          </button>
        </div>

        {/* Table */}
        {loading ? (
          <div className="mp-loading">
            <div className="mp-spinner" />
            <p>Loading phones...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mp-empty">
            <p>No phones found. <button onClick={() => navigate('/admin/add-phone')}>Add one?</button></p>
          </div>
        ) : (
          <table className="mp-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={selected.length === filtered.length && filtered.length > 0}
                    onChange={toggleAll}
                  />
                </th>
                <th>Model Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Stock Level</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(phone => {
                const stock = getStockStatus(phone)
                const sku = getSKU(phone)
                return (
                  <tr key={phone.id} className={selected.includes(phone.id) ? 'mp-row--selected' : ''}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.includes(phone.id)}
                        onChange={() => toggleSelect(phone.id)}
                      />
                    </td>

                    {/* Model name + image */}
                    <td>
                      <div className="mp-model">
                        <div className="mp-model__img">
                          {phone.image
                            ? <img src={phone.image} alt={phone.name} />
                            : <span>📱</span>
                          }
                        </div>
                        <div>
                          <p className="mp-model__name">{phone.name}</p>
                          <p className="mp-model__brand">{phone.brand}</p>
                        </div>
                      </div>
                    </td>

                    <td><span className="mp-sku">{sku}</span></td>

                    {/* Category badge */}
                    <td>
                      <span className={`mp-category mp-category--${
                        phone.price > 1000 ? 'premium' :
                        phone.price > 600 ? 'highend' : 'midrange'
                      }`}>
                        {phone.price > 1000 ? 'Premium' :
                         phone.price > 600 ? 'High-End' : 'Mid-Range'}
                      </span>
                    </td>

                    {/* Stock level */}
                    <td>
                      <div className={`mp-stock mp-stock--${stock.type}`}>
                        <span className="mp-stock__dot" />
                        <span>{stock.label}<br />({stock.count})</span>
                      </div>
                    </td>

                    <td>
                      <span className="mp-price">${phone.price.toLocaleString()}.00</span>
                    </td>

                    {/* Actions */}
                    <td>
                      <div className="mp-actions">
                        <button
                          className="mp-action-btn mp-action-btn--edit"
                          title="Edit"
                          onClick={() => navigate(`/admin/edit-phone/${phone.id}`)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                          </svg>
                        </button>
                        <button
                          className="mp-action-btn mp-action-btn--delete"
                          title="Delete"
                          onClick={() => setDeleteModal(phone)}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                            <path d="M10 11v6M14 11v6"/>
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="mp-pagination">
            <span>Showing <strong>1 – {filtered.length}</strong> of <strong>{filtered.length}</strong> items</span>
            <div className="mp-pages">
              <button className="mp-page-btn" disabled>‹</button>
              <button className="mp-page-btn mp-page-btn--active">1</button>
              <button className="mp-page-btn" disabled>›</button>
            </div>
          </div>
        )}
      </div>

      {/* ── Delete confirm modal ── */}
      {deleteModal && (
        <div className="mp-modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="mp-modal" onClick={e => e.stopPropagation()}>
            <div className="mp-modal__icon">🗑️</div>
            <h3>Delete Phone?</h3>
            <p>
              Are you sure you want to delete <strong>{deleteModal.name}</strong>?
              This action cannot be undone.
            </p>
            <div className="mp-modal__actions">
              <button className="mp-modal__cancel" onClick={() => setDeleteModal(null)}>
                Cancel
              </button>
              <button className="mp-modal__confirm" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
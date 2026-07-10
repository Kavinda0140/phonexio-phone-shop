import { useState, useEffect, useMemo } from 'react'
import './Users.css'

const API = 'http://localhost:5000/api/admin'
const PER_PAGE = 5

const AVATAR_COLORS = [
  'linear-gradient(135deg, #00e5ff, #7c3aed)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
  'linear-gradient(135deg, #10b981, #06b6d4)',
  'linear-gradient(135deg, #ec4899, #8b5cf6)',
  'linear-gradient(135deg, #3b82f6, #10b981)',
]

function getInitials(name = '') {
  const parts = name.trim().split(' ')
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function getAvatarColor(name = '') {
  const sum = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return AVATAR_COLORS[sum % AVATAR_COLORS.length]
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function downloadCSV(users) {
  const header = ['User ID', 'Name', 'Email', 'Phone', 'Role', 'Registration Date', 'Registration Time']
  const rows = users.map((u) => [
    `#PX-${u._id.slice(-4).toUpperCase()}`,
    u.name,
    u.email,
    u.phone || '',
    u.role,
    formatDate(u.createdAt),
    formatTime(u.createdAt),
  ])
  const csv = [header, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `phonexio-users-${Date.now()}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token')
        const res = await fetch(`${API}/users`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) throw new Error('Failed to load users')
        const data = await res.json()
        setUsers(data)
      } catch (err) {
        setError('Could not load users. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchUsers()
  }, [])

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
      const matchesRole = roleFilter === 'all' || u.role === roleFilter
      return matchesSearch && matchesRole
    })
  }, [users, search, roleFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  // ── Derived stats ────────────────────────────────────────────────────────
  const totalUsers = users.length
  const adminCount = users.filter((u) => u.role === 'admin').length
  const customerCount = totalUsers - adminCount
  const customerPercent = totalUsers ? Math.round((customerCount / totalUsers) * 100) : 0

  const now = new Date()
  const thisMonthCount = users.filter((u) => {
    const d = new Date(u.createdAt)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthCount = users.filter((u) => {
    const d = new Date(u.createdAt)
    return d.getMonth() === lastMonthDate.getMonth() && d.getFullYear() === lastMonthDate.getFullYear()
  }).length
  const growthPercent = lastMonthCount
    ? Math.round(((thisMonthCount - lastMonthCount) / lastMonthCount) * 100)
    : thisMonthCount > 0
    ? 100
    : 0

  const handlePageChange = (delta) => {
    setPage((p) => Math.min(totalPages, Math.max(1, p + delta)))
  }

  return (
    <div className="users-page">
      {/* ── Header ── */}
      <div className="users-header">
        <div>
          <h1 className="users-title">Manage Users</h1>
          <p className="users-subtitle">Monitor registrations and adjust access privileges.</p>
        </div>
        <div className="active-now-card">
          <div>
            <p className="active-now-card__label">Active Now</p>
            <p className="active-now-card__value">{loading ? '...' : totalUsers.toLocaleString()}</p>
          </div>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 3v18h18" /><path d="M18.7 8l-5.1 5.1-2.8-2.8L7 14" />
          </svg>
        </div>
      </div>

      {/* ── Toolbar ── */}
      <div className="users-toolbar">
        <div className="users-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />
        </div>

        <select
          className="users-filter-select"
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value)
            setPage(1)
          }}
        >
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">Customer</option>
        </select>

        <button className="users-export-btn" onClick={() => downloadCSV(filtered)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* ── Table ── */}
      <div className="users-table-panel">
        {loading ? (
          <p className="users-empty">Loading users...</p>
        ) : error ? (
          <p className="users-empty users-empty--error">{error}</p>
        ) : filtered.length === 0 ? (
          <p className="users-empty">No users found.</p>
        ) : (
          <>
            <table className="users-table">
              <thead>
                <tr>
                  <th>User ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Registration Date</th>
                  <th>Registration Time</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((u) => (
                  <tr key={u._id}>
                    <td className="users-id">#PX-{u._id.slice(-4).toUpperCase()}</td>
                    <td>
                      <div className="users-name-cell">
                        <span
                          className="users-avatar"
                          style={{ background: getAvatarColor(u.name) }}
                        >
                          {getInitials(u.name)}
                        </span>
                        {u.name}
                      </div>
                    </td>
                    <td className="users-email">{u.email}</td>
                    <td className="users-phone">{u.phone || '—'}</td>
                    <td>
                      <span className={`role-badge role-badge--${u.role}`}>
                        {u.role === 'admin' ? 'Admin' : 'Customer'}
                      </span>
                    </td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td className="users-time">{formatTime(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="users-pagination">
              <span className="users-pagination__info">
                Showing {(page - 1) * PER_PAGE + 1} to{' '}
                {Math.min(page * PER_PAGE, filtered.length)} of {filtered.length} users
              </span>
              <div className="users-pagination__controls">
                <button disabled={page === 1} onClick={() => handlePageChange(-1)}>
                  &lsaquo;
                </button>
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
                <button disabled={page === totalPages} onClick={() => handlePageChange(1)}>
                  &rsaquo;
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ── Bottom stat cards ── */}
      <div className="users-stats-row">
        <div className="mini-stat-card">
          <p className="mini-stat-card__label">Demographics</p>
          <div className="mini-stat-card__body">
            <svg width="48" height="48" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="20" fill="none" stroke="var(--bg-card-hover)" strokeWidth="5" />
              <circle
                cx="24" cy="24" r="20" fill="none" stroke="var(--accent-cyan)" strokeWidth="5"
                strokeDasharray={2 * Math.PI * 20}
                strokeDashoffset={2 * Math.PI * 20 * (1 - customerPercent / 100)}
                strokeLinecap="round"
                transform="rotate(-90 24 24)"
              />
            </svg>
            <div>
              <p className="mini-stat-card__value">{customerPercent}%</p>
              <p className="mini-stat-card__sub">Customer Base</p>
            </div>
          </div>
        </div>

        <div className="mini-stat-card">
          <p className="mini-stat-card__label">Growth Rate</p>
          <div className="mini-stat-card__body">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-cyan)" strokeWidth="2">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
            </svg>
            <div>
              <p className="mini-stat-card__value">
                {growthPercent >= 0 ? '+' : ''}
                {growthPercent}%
              </p>
              <p className="mini-stat-card__sub">Month over Month</p>
            </div>
          </div>
        </div>

        <div className="mini-stat-card">
          <p className="mini-stat-card__label">Admin Accounts</p>
          <div className="mini-stat-card__body">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <div>
              <p className="mini-stat-card__value">{adminCount}</p>
              <p className="mini-stat-card__sub">Active Administrators</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
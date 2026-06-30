import { useState, useEffect } from 'react'
import './Dashboard.css'

const API = 'http://localhost:5000/api/admin'

function StatCard({ icon, label, value, change, changeType }) {
  return (
    <div className="stat-card">
      <div className="stat-card__top">
        <div className="stat-card__icon">{icon}</div>
        <span className={`stat-card__badge stat-card__badge--${changeType}`}>{change}</span>
      </div>
      <p className="stat-card__label">{label}</p>
      <p className="stat-card__value">{value}</p>
    </div>
  )
}

const RECENT_ACTIVITY = [
  { id: 1, icon: '🛍️', title: 'New Order: #88432', desc: 'Phonexio Elite X Pro (Ceramic White) purchased by Sarah J.', time: '2 mins ago' },
  { id: 2, icon: '🤝', title: 'New Retailer Applied', desc: 'Global Tech Solutions requested corporate partnership access.', time: '45 mins ago' },
  { id: 3, icon: '📦', title: 'Stock Alert: Low Inventory', desc: 'Phonexio Air Buds (Sky Blue) is below the threshold of 50 units.', time: '2 hours ago' },
  { id: 4, icon: '🛡️', title: 'Security Audit Complete', desc: 'System-wide security scan completed with 0 vulnerabilities detected.', time: '5 hours ago' },
]

const CATEGORY_DATA = [
  { name: 'Smartphones', percent: 65 },
  { name: 'Accessories', percent: 20 },
  { name: 'Audio', percent: 12 },
  { name: 'Tablets', percent: 3 },
]

export default function Dashboard() {
  const [stats, setStats] = useState({ totalRevenue: 0, ordersProcessed: 0, newCustomers: 0 })
  const [loading, setLoading] = useState(true)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token')
        const res = await fetch(`${API}/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (res.ok) {
          const data = await res.json()
          setStats(data)
        }
      } catch (err) {
        console.error('Failed to load stats:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  return (
    <div className="dashboard">
      {/* ── Header ── */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard Overview</h1>
          <p className="dashboard-subtitle">
            Welcome back. Here's what's happening with PhoneXio today.
          </p>
        </div>
        <button className="dashboard-range-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          Last 30 Days
        </button>
      </div>

      {/* ── Stat cards ── */}
      <div className="stat-grid">
        <StatCard
          icon="💰"
          label="Total Revenue"
          value={loading ? '...' : `$${stats.totalRevenue.toLocaleString()}`}
          change="+12.5%"
          changeType="up"
        />
        <StatCard
          icon="📦"
          label="Orders Processed"
          value={loading ? '...' : stats.ordersProcessed.toLocaleString()}
          change="+5.2%"
          changeType="up"
        />
        <StatCard
          icon="📱"
          label="In-Stock SKUs"
          value="3,480"
          change="-2.1%"
          changeType="down"
        />
        <StatCard
          icon="👥"
          label="New Customers"
          value={loading ? '...' : stats.newCustomers.toLocaleString()}
          change="+18.3%"
          changeType="up"
        />
      </div>

      {/* ── Chart + categories row ── */}
      <div className="dashboard-row">
        <div className="panel panel--chart">
          <div className="panel-header">
            <h2 className="panel-title">Revenue Analytics</h2>
            <div className="chart-legend">
              <span><i className="dot dot--cyan" /> Revenue</span>
              <span><i className="dot dot--muted" /> Target</span>
            </div>
          </div>
          <RevenueChart />
        </div>

        <div className="panel panel--categories">
          <h2 className="panel-title">Orders by Category</h2>
          <div className="category-list">
            {CATEGORY_DATA.map((cat) => (
              <div key={cat.name} className="category-row">
                <div className="category-row__top">
                  <span>{cat.name}</span>
                  <span>{cat.percent}%</span>
                </div>
                <div className="category-bar">
                  <div className="category-bar__fill" style={{ width: `${cat.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
          <button className="panel-link">View Detailed Breakdown</button>
        </div>
      </div>

      {/* ── Activity + Inventory row ── */}
      <div className="dashboard-row">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Recent Activity</h2>
            <button className="panel-more">•••</button>
          </div>
          <div className="activity-list">
            {RECENT_ACTIVITY.map((a) => (
              <div key={a.id} className="activity-item">
                <span className="activity-item__icon">{a.icon}</span>
                <div className="activity-item__body">
                  <p className="activity-item__title">{a.title}</p>
                  <p className="activity-item__desc">{a.desc}</p>
                </div>
                <span className="activity-item__time">{a.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Inventory Health</h2>
            <button className="panel-link panel-link--small">Full Inventory</button>
          </div>

          <div className="inventory-row">
            <div className="inventory-stat">
              <svg width="64" height="64" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="28" fill="none" stroke="var(--bg-card-hover)" strokeWidth="6" />
                <circle
                  cx="32" cy="32" r="28" fill="none" stroke="var(--accent-cyan)" strokeWidth="6"
                  strokeDasharray={2 * Math.PI * 28}
                  strokeDashoffset={2 * Math.PI * 28 * (1 - 0.82)}
                  strokeLinecap="round"
                  transform="rotate(-90 32 32)"
                />
                <text x="32" y="37" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text-primary)">82%</text>
              </svg>
              <p className="inventory-stat__label">Warehouse Efficiency</p>
              <p className="inventory-stat__sub">Optimal turnover rate achieved</p>
            </div>

            <div className="inventory-stat">
              <svg width="64" height="64" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="28" fill="none" stroke="var(--bg-card-hover)" strokeWidth="6" />
                <circle
                  cx="32" cy="32" r="28" fill="none" stroke="#ef4444" strokeWidth="6"
                  strokeDasharray={2 * Math.PI * 28}
                  strokeDashoffset={2 * Math.PI * 28 * (1 - 0.14)}
                  strokeLinecap="round"
                  transform="rotate(-90 32 32)"
                />
                <text x="32" y="37" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text-primary)">14</text>
              </svg>
              <p className="inventory-stat__label">Restock Needed</p>
              <p className="inventory-stat__sub">Critical items below margin</p>
            </div>
          </div>

          <div className="top-sku-card">
            <div className="top-sku-card__img" />
            <div>
              <span className="top-sku-card__label">Top Performing SKU</span>
              <p className="top-sku-card__name">Phonexio Elite X Pro</p>
              <p className="top-sku-card__growth">↗ +24% Sales velocity</p>
            </div>
            <button className="top-sku-card__add">+</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Simple SVG line chart (no external lib needed) ──────────────────────────────
function RevenueChart() {
  const months = ['Jan', 'Mar', 'May', 'Jul', 'Sep', 'Nov']
  const points = [20, 35, 30, 50, 45, 65, 55, 75, 70, 85, 80, 95]

  const w = 600
  const h = 220
  const max = Math.max(...points)
  const stepX = w / (points.length - 1)

  const linePoints = points.map((p, i) => `${i * stepX},${h - (p / max) * (h - 20)}`).join(' ')
  const targetPoints = points.map((p, i) => `${i * stepX},${h - ((p * 0.7) / max) * (h - 20)}`).join(' ')

  return (
    <svg viewBox={`0 0 ${w} ${h + 24}`} className="revenue-chart">
      <polyline points={targetPoints} fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="4 4" />
      <polyline points={linePoints} fill="none" stroke="var(--accent-cyan)" strokeWidth="2.5" />
      {points.map((p, i) => (
        <circle key={i} cx={i * stepX} cy={h - (p / max) * (h - 20)} r="3" fill="var(--accent-cyan)" />
      ))}
      {months.map((m, i) => (
        <text key={m} x={i * stepX * 2} y={h + 18} fontSize="11" fill="var(--text-muted)" textAnchor="middle">{m}</text>
      ))}
    </svg>
  )
}
import { useState, useEffect, useRef } from 'react'
import './Settings.css'

const API = 'http://localhost:5000/api/auth'
const API_ADMIN = 'http://localhost:5000/api/admin'
const SERVER_ORIGIN = 'http://localhost:5000'

const NAV_SECTIONS = [
  { id: 'general', label: 'General', icon: 'sliders' },
  { id: 'security', label: 'Security', icon: 'shield' },
  { id: 'admins', label: 'Add Admin', icon: 'userplus', superAdminOnly: true },
  { id: 'notifications', label: 'Notifications', icon: 'bell' },
  { id: 'preferences', label: 'System Preferences', icon: 'settings' },
]

function Icon({ name }) {
  const icons = {
    sliders: <><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
    bell: <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></>,
    userplus: <><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" /></>,
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

function Toggle({ checked, onChange }) {
  return (
    <button
      className={`toggle-switch ${checked ? 'toggle-switch--on' : ''}`}
      onClick={() => onChange(!checked)}
      type="button"
    >
      <span className="toggle-switch__knob" />
    </button>
  )
}

const DEFAULT_PREFS = {
  storeName: 'Phonexio Global',
  contactEmail: 'admin@phonexio.com',
  region: 'North America (East)',
  twoFactor: true,
  emailNotifications: true,
  smsAlerts: false,
  lowStockWarnings: true,
  currency: 'USD',
  maintenanceMode: false,
}

export default function Settings() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const isSuperAdmin = user?.isSuperAdmin === true
  const visibleNavSections = NAV_SECTIONS.filter((s) => !s.superAdminOnly || isSuperAdmin)
  const [activeSection, setActiveSection] = useState('general')
  const [prefs, setPrefs] = useState(DEFAULT_PREFS)
  const [profileUploadError, setProfileUploadError] = useState('')
  const [profileUploadLoading, setProfileUploadLoading] = useState(false)
  const fileInputRef = useRef(null)

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleProfilePictureChange = async (event) => {
    setProfileUploadError('')
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setProfileUploadError('Please select a valid image file.')
      return
    }

    setProfileUploadLoading(true)
    try {
      const token = localStorage.getItem('token')
      const formData = new FormData()
      formData.append('profilePicture', file)

      const res = await fetch(`${API}/upload-profile-picture`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const data = await res.json()
      if (!res.ok) {
        setProfileUploadError(data.message || 'Failed to upload profile picture.')
      } else {
        const updatedUser = { ...user, profilePicture: data.profilePicture }
        setUser(updatedUser)
        localStorage.setItem('user', JSON.stringify(updatedUser))
        window.dispatchEvent(new Event('userUpdated'))
      }
    } catch (err) {
      setProfileUploadError('Upload failed. Please try again.')
    } finally {
      setProfileUploadLoading(false)
      event.target.value = ''
    }
  }

  // Non-critical preferences persisted locally (no backend model yet)
  useEffect(() => {
    const saved = localStorage.getItem('adminSettings')
    if (saved) setPrefs(JSON.parse(saved))
  }, [])

  const updatePref = (key, value) => {
    const updated = { ...prefs, [key]: value }
    setPrefs(updated)
    localStorage.setItem('adminSettings', JSON.stringify(updated))
  }

  // ── Password change (real backend) ────────────────────────────────────────
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [pwLoading, setPwLoading] = useState(false)
  const [pwMessage, setPwMessage] = useState(null) // { type: 'success' | 'error', text }

  const handleUpdatePassword = async () => {
    setPwMessage(null)
    if (!currentPassword || !newPassword) {
      setPwMessage({ type: 'error', text: 'Please fill in both fields.' })
      return
    }
    setPwLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        setPwMessage({ type: 'error', text: data.message || 'Failed to update password.' })
      } else {
        setPwMessage({ type: 'success', text: 'Password updated successfully.' })
        setCurrentPassword('')
        setNewPassword('')
      }
    } catch (err) {
      setPwMessage({ type: 'error', text: 'Server error. Please try again.' })
    } finally {
      setPwLoading(false)
    }
  }

  // ── Add Admin (real backend) ──────────────────────────────────────────────
  const [adminName, setAdminName] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('')
  const [adminLoading, setAdminLoading] = useState(false)
  const [adminMessage, setAdminMessage] = useState(null)

  const handleAddAdmin = async () => {
    setAdminMessage(null)

    if (!adminName || !adminEmail || !adminPassword || !adminConfirmPassword) {
      setAdminMessage({ type: 'error', text: 'Please fill in all fields.' })
      return
    }
    if (adminPassword !== adminConfirmPassword) {
      setAdminMessage({ type: 'error', text: 'Passwords do not match.' })
      return
    }
    if (adminPassword.length < 6) {
      setAdminMessage({ type: 'error', text: 'Password must be at least 6 characters.' })
      return
    }

    setAdminLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API_ADMIN}/add-admin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: adminName, email: adminEmail, password: adminPassword }),
      })
      const data = await res.json()

      if (!res.ok) {
        setAdminMessage({ type: 'error', text: data.message || 'Failed to create admin.' })
      } else {
        setAdminMessage({ type: 'success', text: `Admin "${data.user.name}" created successfully.` })
        setAdminName('')
        setAdminEmail('')
        setAdminPassword('')
        setAdminConfirmPassword('')
      }
    } catch (err) {
      setAdminMessage({ type: 'error', text: 'Server error. Please try again.' })
    } finally {
      setAdminLoading(false)
    }
  }

  const scrollToSection = (id) => {
    setActiveSection(id)
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1 className="settings-title">System Settings</h1>
        <p className="settings-subtitle">Configure your store preferences, security protocols, and system-wide notifications.</p>
      </div>

      <div className="settings-layout">
        {/* ── Sidebar ── */}
        <div className="settings-sidebar">
          <div className="settings-profile-card">
            <div className="settings-profile-avatar-wrap">
              {user?.profilePicture ? (
                <img
                  src={`${SERVER_ORIGIN}${user.profilePicture}`}
                  alt={user.name || 'Admin'}
                  className="settings-profile-avatar settings-profile-avatar--img"
                />
              ) : (
                <div className="settings-profile-avatar">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
                </div>
              )}
              <button
                type="button"
                className="settings-profile-edit-btn"
                onClick={handleAvatarClick}
                title="Upload profile picture"
                disabled={profileUploadLoading}
              >
                {profileUploadLoading ? (
                  <span className="settings-profile-edit-spinner" />
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 5v14" />
                    <path d="M5 12h14" />
                  </svg>
                )}
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleProfilePictureChange}
              style={{ display: 'none' }}
            />
            <div>
              <p className="settings-profile-name">{user?.name || 'Admin'}</p>
              <p className="settings-profile-role">Super Admin Access</p>
            </div>
          </div>
          {profileUploadError && (
            <p className="settings-picture-error">{profileUploadError}</p>
          )}

          <nav className="settings-nav">
            {visibleNavSections.map((s) => (
              <button
                key={s.id}
                className={`settings-nav__item ${activeSection === s.id ? 'settings-nav__item--active' : ''}`}
                onClick={() => scrollToSection(s.id)}
              >
                <Icon name={s.icon} />
                <span>{s.label}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="settings-nav__chevron">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            ))}
          </nav>

          <div className="storage-card">
            <div className="storage-card__top">
              <span>Cloud Storage</span>
              <span>82% Used</span>
            </div>
            <div className="storage-bar">
              <div className="storage-bar__fill" style={{ width: '82%' }} />
            </div>
            <button className="storage-upgrade-btn">Upgrade Storage</button>
          </div>
        </div>

        {/* ── Content ── */}
        <div className="settings-content">
          {/* General */}
          <div className="settings-panel" id="section-general">
            <div className="settings-panel__header">
              <Icon name="sliders" />
              <h2>General Settings</h2>
            </div>
            <div className="settings-grid">
              <div className="settings-field">
                <label>Store Name</label>
                <input
                  type="text"
                  value={prefs.storeName}
                  onChange={(e) => updatePref('storeName', e.target.value)}
                />
              </div>
              <div className="settings-field">
                <label>Contact Email</label>
                <input
                  type="email"
                  value={prefs.contactEmail}
                  onChange={(e) => updatePref('contactEmail', e.target.value)}
                />
              </div>
            </div>
            <div className="settings-field">
              <label>Store Region</label>
              <select value={prefs.region} onChange={(e) => updatePref('region', e.target.value)}>
                <option>North America (East)</option>
                <option>North America (West)</option>
                <option>Sri Lanka</option>
                <option>Europe</option>
                <option>Asia Pacific</option>
                <option>South Asia</option>
              </select>
            </div>
          </div>

          {/* Security */}
          <div className="settings-panel" id="section-security">
            <div className="settings-panel__header">
              <Icon name="shield" />
              <h2>Security</h2>
            </div>

            <div className="settings-toggle-row">
              <div>
                <p className="settings-toggle-row__title">Two-Factor Authentication</p>
                <p className="settings-toggle-row__desc">Add an extra layer of security to your admin account.</p>
              </div>
              <Toggle checked={prefs.twoFactor} onChange={(v) => updatePref('twoFactor', v)} />
            </div>

            <div className="settings-password-block">
              <p className="settings-subheading">Change Password</p>
              <div className="settings-grid">
                <div className="settings-field">
                  <input
                    type="password"
                    placeholder="Current Password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="settings-field">
                  <input
                    type="password"
                    placeholder="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
              </div>
              {pwMessage && (
                <p className={`settings-pw-message settings-pw-message--${pwMessage.type}`}>
                  {pwMessage.text}
                </p>
              )}
              <button
                className="settings-update-btn"
                onClick={handleUpdatePassword}
                disabled={pwLoading}
              >
                {pwLoading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </div>

          {/* Add Admin — Super Admin only */}
          {isSuperAdmin && (
          <div className="settings-panel" id="section-admins">
            <div className="settings-panel__header">
              <Icon name="userplus" />
              <h2>Add New Admin</h2>
            </div>

            <p className="settings-panel__desc">
              Create a new admin account. The new admin will be able to log in using the email and password below.
            </p>

            <div className="settings-grid">
              <div className="settings-field">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Sarah Lo"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                />
              </div>
              <div className="settings-field">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="e.g. sarah.lo@phonexio.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="settings-grid">
              <div className="settings-field">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
              </div>
              <div className="settings-field">
                <label>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Re-enter password"
                  value={adminConfirmPassword}
                  onChange={(e) => setAdminConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            {adminMessage && (
              <p className={`settings-pw-message settings-pw-message--${adminMessage.type}`}>
                {adminMessage.text}
              </p>
            )}

            <button
              className="settings-update-btn"
              onClick={handleAddAdmin}
              disabled={adminLoading}
            >
              {adminLoading ? 'Creating...' : 'Create Admin Account'}
            </button>
          </div>
          )}

          {/* Notifications */}
          <div className="settings-panel" id="section-notifications">
            <div className="settings-panel__header">
              <Icon name="bell" />
              <h2>Notifications</h2>
            </div>

            <div className="settings-toggle-row">
              <div>
                <p className="settings-toggle-row__title">Email Notifications</p>
                <p className="settings-toggle-row__desc">Receive daily digests and system alerts via email.</p>
              </div>
              <Toggle checked={prefs.emailNotifications} onChange={(v) => updatePref('emailNotifications', v)} />
            </div>

            <div className="settings-toggle-row">
              <div>
                <p className="settings-toggle-row__title">SMS Alerts</p>
                <p className="settings-toggle-row__desc">Critical security alerts sent directly to your phone.</p>
              </div>
              <Toggle checked={prefs.smsAlerts} onChange={(v) => updatePref('smsAlerts', v)} />
            </div>

            <div className="settings-toggle-row">
              <div>
                <p className="settings-toggle-row__title">Low Stock Warnings</p>
                <p className="settings-toggle-row__desc">Notify when product inventory falls below threshold.</p>
              </div>
              <Toggle checked={prefs.lowStockWarnings} onChange={(v) => updatePref('lowStockWarnings', v)} />
            </div>
          </div>

          {/* System Preferences */}
          <div className="settings-panel" id="section-preferences">
            <div className="settings-panel__header">
              <Icon name="settings" />
              <h2>System Preferences</h2>
            </div>

            <div className="settings-grid">
              <div className="settings-field">
                <label>Currency Display</label>
                <div className="currency-toggle">
                  {['USD', 'EUR', 'GBP'].map((c) => (
                    <button
                      key={c}
                      className={prefs.currency === c ? 'currency-toggle__btn currency-toggle__btn--active' : 'currency-toggle__btn'}
                      onClick={() => updatePref('currency', c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-field">
                <label>Maintenance Mode</label>
                <div className="maintenance-row">
                  <Toggle checked={prefs.maintenanceMode} onChange={(v) => updatePref('maintenanceMode', v)} />
                  <p className="maintenance-warning">
                    ⚠ Only Super Admins can access the store during maintenance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
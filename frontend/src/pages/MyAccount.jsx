import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './MyAccount.css'

const API = 'http://localhost:5000/api/auth'
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function MyAccount() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  // ── Avatar upload state ──────────────────────────────────────────────────
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  // ── Password change state ────────────────────────────────────────────────
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [pwSaving, setPwSaving] = useState(false)
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState('')

  const token = localStorage.getItem('token')

  useEffect(() => {
    if (!token) {
      navigate('/login')
      return
    }

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${API}/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()

        if (!res.ok) {
          navigate('/login')
          return
        }

        setUser(data.user)
        setName(data.user.name)
        setEmail(data.user.email)
        setPhone(data.user.phone || '')
      } catch {
        setError('Cannot connect to server.')
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [token, navigate])

  const handleEditClick = () => {
    setError('')
    setSuccess('')
    setEditing(true)
  }

  const handleCancel = () => {
    setName(user.name)
    setEmail(user.email)
    setPhone(user.phone || '')
    setError('')
    setEditing(false)
  }

  const handleSave = async () => {
    setError('')
    setSuccess('')

    if (!name.trim()) return setError('Name is required.')
    if (!email.trim()) return setError('Email is required.')
    if (!phone.trim()) return setError('Phone number is required.')

    setSaving(true)
    try {
      const res = await fetch(`${API}/update-profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), phone: phone.trim() }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || 'Failed to update profile.')
      } else {
        setUser(data.user)
        localStorage.setItem('user', JSON.stringify(data.user))
        window.dispatchEvent(new Event('storage'))
        setSuccess('Profile updated successfully!')
        setEditing(false)
      }
    } catch {
      setError('Cannot connect to server.')
    } finally {
      setSaving(false)
    }
  }

  // ── Avatar upload ────────────────────────────────────────────────────────
  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setUploadError('Only image files are allowed')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Image must be smaller than 2MB')
      return
    }

    setUploadError('')
    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('profilePicture', file)

      const res = await fetch(`${API}/upload-profile-picture`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.message || 'Upload failed')

      const updatedUser = { ...user, profilePicture: data.profilePicture }
      setUser(updatedUser)
      localStorage.setItem('user', JSON.stringify(updatedUser))
      window.dispatchEvent(new Event('storage')) // 👈 keeps Navbar's avatar in sync too
    } catch (err) {
      setUploadError(err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  // ── Password change ──────────────────────────────────────────────────────
  const handleUpdatePassword = async () => {
    setPwError('')
    setPwSuccess('')

    if (!currentPassword || !newPassword) {
      setPwError('Please fill in both fields.')
      return
    }
    if (newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.')
      return
    }

    setPwSaving(true)
    try {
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
        setPwError(data.message || 'Failed to update password.')
      } else {
        setPwSuccess('Password updated successfully.')
        setCurrentPassword('')
        setNewPassword('')
        setShowPasswordForm(false)
      }
    } catch {
      setPwError('Cannot connect to server.')
    } finally {
      setPwSaving(false)
    }
  }

  const avatarImageUrl = user?.profilePicture ? `${API_URL}${user.profilePicture}` : null

  if (loading) {
    return (
      <div className="my-account-page">
        <div className="container my-account-loading">
          <div className="my-account-spinner" />
          <p>Loading your account...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="my-account-page">
      <div className="container my-account-container">
        <h1 className="my-account-title">My Account</h1>
        <p className="my-account-subtitle">View and manage your registered details.</p>

        <div className="my-account-card">
          <div className="my-account-avatar-row">
            <div className="my-account-avatar-wrap">
              <button
                type="button"
                className="my-account-avatar"
                onClick={handleAvatarClick}
                disabled={uploading}
                title="Change profile picture"
              >
                {avatarImageUrl ? (
                  <img src={avatarImageUrl} alt={user.name} />
                ) : (
                  <span>{user.name.charAt(0).toUpperCase()}</span>
                )}
                <span className="my-account-avatar__overlay">
                  {uploading ? (
                    <span className="my-account-avatar__spinner" />
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                      <circle cx="12" cy="13" r="4"/>
                    </svg>
                  )}
                </span>
              </button>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </div>

            {!editing && (
              <button className="my-account-edit-btn" onClick={handleEditClick}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Edit
              </button>
            )}
          </div>

          {uploadError && <div className="my-account-alert my-account-alert--error">{uploadError}</div>}
          {error && <div className="my-account-alert my-account-alert--error">{error}</div>}
          {success && <div className="my-account-alert my-account-alert--success">{success}</div>}

          <div className="my-account-field">
            <label>Full Name</label>
            {editing ? (
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
            ) : (
              <p>{user.name}</p>
            )}
          </div>

          <div className="my-account-field">
            <label>Email Address</label>
            {editing ? (
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            ) : (
              <p>{user.email}</p>
            )}
          </div>

          <div className="my-account-field">
            <label>Phone Number</label>
            {editing ? (
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            ) : (
              <p>{user.phone || '—'}</p>
            )}
          </div>

          <div className="my-account-field">
            <label>Account Type</label>
            <p style={{ textTransform: 'capitalize' }}>{user.role}</p>
          </div>

          {editing && (
            <div className="my-account-actions">
              <button className="my-account-btn my-account-btn--ghost" onClick={handleCancel} disabled={saving}>
                Cancel
              </button>
              <button className="my-account-btn my-account-btn--solid" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </div>

        {/* ── Password section ── */}
        <div className="my-account-card my-account-card--spaced">
          <div className="my-account-password-header">
            <div>
              <p className="my-account-password-title">Password</p>
              <p className="my-account-password-sub">Change your account password.</p>
            </div>
            {!showPasswordForm && (
              <button className="my-account-edit-btn" onClick={() => setShowPasswordForm(true)}>
                Change Password
              </button>
            )}
          </div>

          {showPasswordForm && (
            <>
              <div className="my-account-field">
                <label>Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="my-account-field">
                <label>New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              {pwError && <div className="my-account-alert my-account-alert--error">{pwError}</div>}
              {pwSuccess && <div className="my-account-alert my-account-alert--success">{pwSuccess}</div>}

              <div className="my-account-actions">
                <button
                  className="my-account-btn my-account-btn--ghost"
                  onClick={() => {
                    setShowPasswordForm(false)
                    setCurrentPassword('')
                    setNewPassword('')
                    setPwError('')
                  }}
                  disabled={pwSaving}
                >
                  Cancel
                </button>
                <button
                  className="my-account-btn my-account-btn--solid"
                  onClick={handleUpdatePassword}
                  disabled={pwSaving}
                >
                  {pwSaving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
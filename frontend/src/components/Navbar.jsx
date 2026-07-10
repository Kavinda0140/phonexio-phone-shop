import { useState, useEffect, useRef } from 'react'
import { NavLink, useNavigate, Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import './Navbar.css'

// 👇 IMPORTANT: set this to your backend's base URL (adjust if different)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const navigate = useNavigate()
  const dropdownRef = useRef(null)
  const fileInputRef = useRef(null)
  const { totalItems, fetchCart } = useCart()

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) setUser(JSON.parse(stored))
  }, [])

  useEffect(() => {
    const handleStorage = () => {
      const stored = localStorage.getItem('user')
      setUser(stored ? JSON.parse(stored) : null)
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setDropdownOpen(false)
    fetchCart() // resets cart items to empty since token is gone
    navigate('/')
  }

  const handleCartClick = () => {
    if (!user) {
      navigate('/login')
      return
    }
    navigate('/cart')
  }

  // Opens the hidden file picker when the round avatar in the dropdown is clicked
  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  // Runs when the user selects an image from the file picker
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
      const token = localStorage.getItem('token')
      const formData = new FormData()
      formData.append('profilePicture', file)

      const res = await fetch(`${API_URL}/api/auth/upload-profile-picture`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Upload failed')
      }

      // Update both React state and localStorage so the new picture
      // shows immediately and survives a page refresh
      const updatedUser = { ...user, profilePicture: data.profilePicture }
      setUser(updatedUser)
      localStorage.setItem('user', JSON.stringify(updatedUser))
    } catch (err) {
      console.error('❌ Profile picture upload error:', err.message)
      setUploadError(err.message)
    } finally {
      setUploading(false)
      e.target.value = '' // allows re-selecting the same file again later
    }
  }

  const avatarImageUrl = user?.profilePicture ? `${API_URL}${user.profilePicture}` : null

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <NavLink to="/" className="navbar-logo">PhoneXio</NavLink>

        <ul className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <li><NavLink to="/" end>Home</NavLink></li>
          <li><NavLink to="/products">Products</NavLink></li>
          <li><NavLink to="/contact">Contact</NavLink></li>
          {user && (
            <li><NavLink to="/my-orders">My Orders</NavLink></li>
          )}
          <li>
            {user ? null : (
              <NavLink
                to="/login"
                className={({ isActive }) => isActive ? 'navbar-cta active' : 'navbar-cta'}
              >
                Login/Register
              </NavLink>
            )}
          </li>
        </ul>

        <div className="navbar-actions">
          <div className="search-box">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              placeholder="Search devices..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchTerm.trim()) {
                  navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`)
                }
              }}
            />
          </div>

          {/* Cart icon with badge */}
          <button className="icon-btn navbar-cart-btn" onClick={handleCartClick}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            {totalItems > 0 && (
              <span className="navbar-cart-badge">{totalItems}</span>
            )}
          </button>

          {/* User icon / dropdown */}
          {user ? (
            <div className="navbar-user-wrap" ref={dropdownRef}>
              <button
                className="navbar-avatar-btn"
                onClick={() => setDropdownOpen((prev) => !prev)}
                title={user.name}
              >
                {avatarImageUrl ? (
                  <img src={avatarImageUrl} alt={user.name} className="navbar-avatar-btn__img" />
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                )}
              </button>

              {dropdownOpen && (
                <div className="navbar-dropdown">
                  <div className="navbar-dropdown__header">
                    <button
                      type="button"
                      className="navbar-dropdown__avatar"
                      onClick={handleAvatarClick}
                      disabled={uploading}
                      title="Change profile picture"
                    >
                      {avatarImageUrl ? (
                        <img src={avatarImageUrl} alt={user.name} className="navbar-dropdown__avatar-img" />
                      ) : (
                        user.name.charAt(0).toUpperCase()
                      )}

                      <span className="navbar-dropdown__avatar-overlay">
                        {uploading ? (
                          <span className="navbar-dropdown__spinner" />
                        ) : (
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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

                    {/* 👇 name/email now link to My Account */}
                    <Link
                      to="/my-account"
                      className="navbar-dropdown__identity"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <p className="navbar-dropdown__name">{user.name}</p>
                      <p className="navbar-dropdown__email">{user.email}</p>
                    </Link>
                  </div>

                  {uploadError && (
                    <p className="navbar-dropdown__error">{uploadError}</p>
                  )}

                  <hr className="navbar-dropdown__divider" />

                  {/* 👇 NEW: My Account link */}
                  <Link
                    to="/my-account"
                    className="navbar-dropdown__myaccount"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                    My Account
                  </Link>

                  <button className="navbar-dropdown__logout" onClick={handleLogout}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                      <polyline points="16 17 21 12 16 7"/>
                      <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="icon-btn" onClick={() => navigate('/login')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </button>
          )}
        </div>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span /><span />
        </button>
      </div>
    </nav>
  )
}
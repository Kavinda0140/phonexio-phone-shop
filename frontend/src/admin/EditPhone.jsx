import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './AddPhone.css'

const API = 'http://localhost:5000/api/phones'

const DEFAULT_COLORS = [
  { name: 'Obsidian', hex: '#1a1f2e' },
  { name: 'Titanium', hex: '#e8e8ea' },
  { name: 'Electric', hex: '#2563eb' },
]

const PRESET_STORAGE = ['128GB', '256GB', '512GB', '1TB']

function Icon({ name }) {
  const icons = {
    info: <><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></>,
    dollar: <><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
    trending: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
    'check-shield': <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></>,
    sliders: <><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></>,
    palette: <><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></>,
    cloud: <><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></>,
    'image-plus': <><path d="M21 15V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/><line x1="19" y1="16" x2="19" y2="22"/><line x1="16" y1="19" x2="22" y2="19"/></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></>,
    grid: <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>,
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

export default function EditPhone() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [name, setName] = useState('')
  const [brand, setBrand] = useState('Phonexio Original')
  const [description, setDescription] = useState('')
  const [basePrice, setBasePrice] = useState('')
  const [status, setStatus] = useState('live')
  const [isNewArrival, setIsNewArrival] = useState(false)

  // 👇 CHANGED: storageOptions / colors now carry priceModifier, same as AddPhone.jsx
  const [storageOptions, setStorageOptions] = useState([{ label: '128GB', priceModifier: 0 }])
  const [customStorage, setCustomStorage] = useState('')
  const [showStorageInput, setShowStorageInput] = useState(false)

  const [colors, setColors] = useState([{ ...DEFAULT_COLORS[0], priceModifier: 0 }])
  const [customColorName, setCustomColorName] = useState('')
  const [customColorHex, setCustomColorHex] = useState('#000000')
  const [showColorInput, setShowColorInput] = useState(false)

  // 👇 NEW: per storage+color stock matrix, same as AddPhone.jsx
  const [variants, setVariants] = useState([])

  const [specs, setSpecs] = useState({ processor: '', displayType: '', batteryCapacity: '', osVersion: '' })
  const [images, setImages] = useState([])

  const token = localStorage.getItem('token')

  // ── Load existing phone data ────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API}/${id}`)
        const data = await res.json()
        if (!res.ok) { setError('Phone not found'); return }

        const p = data.phone
        const d = p.detail || {}

        setName(p.name || '')
        setBrand(p.brand || 'Phonexio Original')
        setDescription(d.description || '')
        setBasePrice(p.price || '')
        setStatus(p.status || 'draft') // 👈 FIXED: reads the real status field from the API now
        setIsNewArrival(p.isNewArrival || false)

        // 👇 CHANGED: storageOptions/colors are now objects with priceModifier.
        // Falls back safely if this phone was saved under the old string format.
        const loadedStorage = (d.storageOptions || []).map((s) =>
          typeof s === 'string' ? { label: s, priceModifier: 0 } : s
        )
        const loadedColors = (d.colors || []).map((c) =>
          c.priceModifier === undefined ? { ...c, priceModifier: 0 } : c
        )

        setStorageOptions(loadedStorage.length > 0 ? loadedStorage : [{ label: '128GB', priceModifier: 0 }])
        setColors(loadedColors.length > 0 ? loadedColors : [{ ...DEFAULT_COLORS[0], priceModifier: 0 }])
        setVariants(d.variants || []) // 👈 NEW: existing per-variant stock, if any
        setImages(p.images || [])

        const specArr = d.specs || []
        setSpecs({
          processor: specArr.find(s => s.label === 'Chip')?.value || '',
          displayType: specArr.find(s => s.label === 'Display')?.value || '',
          batteryCapacity: specArr.find(s => s.label === 'Battery')?.value || '',
          osVersion: specArr.find(s => s.label === 'OS')?.value || '',
        })
      } catch {
        setError('Failed to load phone data.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  // 👇 NEW: rebuilds the variant matrix whenever storage/colors change,
  // preserving stock numbers for combinations that still exist
  // (including the ones just loaded from the database above)
  useEffect(() => {
    setVariants((prev) => {
      const next = []
      storageOptions.forEach((s) => {
        colors.forEach((c) => {
          const existing = prev.find(
            (v) => v.storageLabel === s.label && v.colorName === c.name
          )
          next.push({
            storageLabel: s.label,
            colorName: c.name,
            stockCount: existing ? existing.stockCount : 0,
          })
        })
      })
      return next
    })
  }, [storageOptions, colors])

  const updateVariantStock = (storageLabel, colorName, value) => {
    const num = Math.max(0, Number(value) || 0)
    setVariants((prev) =>
      prev.map((v) =>
        v.storageLabel === storageLabel && v.colorName === colorName
          ? { ...v, stockCount: num }
          : v
      )
    )
  }

  const totalStock = variants.reduce((sum, v) => sum + (v.stockCount || 0), 0)

  // ── Storage option toggle ──────────────────────────────────────────────────
  const toggleStorage = (label) => {
    setStorageOptions((prev) => {
      const exists = prev.find((o) => o.label === label)
      return exists ? prev.filter((o) => o.label !== label) : [...prev, { label, priceModifier: 0 }]
    })
  }

  const addCustomStorage = () => {
    const val = customStorage.trim()
    if (val && !storageOptions.some((o) => o.label === val)) {
      setStorageOptions((prev) => [...prev, { label: val, priceModifier: 0 }])
    }
    setCustomStorage('')
    setShowStorageInput(false)
  }

  const updateStoragePrice = (label, value) => {
    setStorageOptions((prev) =>
      prev.map((o) => (o.label === label ? { ...o, priceModifier: Number(value) || 0 } : o))
    )
  }

  // ── Color toggle ────────────────────────────────────────────────────────────
  const isSameColor = (a, b) => a?.name?.trim().toLowerCase() === b?.name?.trim().toLowerCase()
  const isSelectedColor = (color) => colors.some((c) => isSameColor(c, color))
  const customColors = colors.filter((c) =>
    !DEFAULT_COLORS.some((d) => d.name.toLowerCase() === c.name.toLowerCase())
  )

  const toggleColor = (color) => {
    const exists = colors.find((c) => isSameColor(c, color))
    setColors((prev) =>
      exists ? prev.filter((c) => !isSameColor(c, color)) : [...prev, { ...color, priceModifier: 0 }]
    )
  }

  const resolveColorString = (value) => {
    const test = new Option().style
    test.color = value
    return test.color || '#000000'
  }

  const addCustomColor = () => {
    const n = customColorName.trim()
    if (n && !colors.find((c) => isSameColor(c, { name: n }))) {
      const hexSource = customColorHex && customColorHex !== '#000000' ? customColorHex : n
      const hex = resolveColorString(hexSource)
      setColors((prev) => [...prev, { name: n, hex, priceModifier: 0 }])
    }
    setCustomColorName('')
    setCustomColorHex('#000000')
    setShowColorInput(false)
  }

  const updateColorPrice = (name, value) => {
    setColors((prev) =>
      prev.map((c) => (c.name === name ? { ...c, priceModifier: Number(value) || 0 } : c))
    )
  }

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files).slice(0, 4 - images.length)
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = () => setImages(prev => [...prev, reader.result])
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (idx) => setImages(prev => prev.filter((_, i) => i !== idx))

  // ── Save changes ────────────────────────────────────────────────────────────
  const handleSave = async () => {
    setError('')
    setSuccess('')
    if (!name.trim()) return setError('Phone name is required.')
    if (!basePrice || Number(basePrice) <= 0) return setError('Enter a valid base price.')
    if (variants.length === 0) return setError('Select at least one storage option and color.')

    setSaving(true)
    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name, brand, description,
          basePrice: Number(basePrice),
          isNewArrival: Boolean(isNewArrival),
          status, storageOptions, colors, variants, specs, images,
          // 👇 stockCount is recalculated server-side from variants anyway,
          // but sent here too for consistency
          stockCount: totalStock,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.message || 'Failed to update.')
      } else {
        setSuccess('Phone updated successfully!')
        setTimeout(() => navigate('/admin/phones'), 1200)
      }
    } catch {
      setError('Cannot connect to server.')
    } finally {
      setSaving(false)
    }
  }

  const recommendedMin = basePrice ? Math.round(Number(basePrice) * 0.95) : 0
  const recommendedMax = basePrice ? Math.round(Number(basePrice) * 1.1) : 0

  if (loading) {
    return (
      <div className="add-phone">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '80px 0', color: 'var(--text-secondary)' }}>
          <div className="mp-spinner" style={{ width: 36, height: 36, border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-cyan)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          Loading phone data...
        </div>
      </div>
    )
  }

  return (
    <div className="add-phone">
      <div className="ap-header">
        <div>
          <h1 className="ap-title">Edit Phone</h1>
          <p className="ap-subtitle">Update the details for this device listing.</p>
        </div>
        <div className="ap-header-actions">
          <button className="ap-btn ap-btn--ghost" onClick={() => navigate('/admin/phones')}>
            Discard Changes
          </button>
          <button className="ap-btn ap-btn--solid" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {error && <div className="ap-alert ap-alert--error">{error}</div>}
      {success && <div className="ap-alert ap-alert--success">{success}</div>}

      {/* ── Row 1: General info + Media/Assets (left) + Pricing/Status (right) ── */}
      <div className="ap-row">
        <div className="ap-col-wide">
          <div className="ap-card">
            <h2 className="ap-card-title"><Icon name="info" /> General Information</h2>
            <div className="ap-field-row">
              <div className="ap-field">
                <label>Phone Name</label>
                <input type="text" placeholder="e.g. Phonexio Ultra X" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="ap-field">
                <label>Brand</label>
                {/* 👇 FIXED: same brand list as AddPhone.jsx (was completely different before) */}
                <select value={brand} onChange={e => setBrand(e.target.value)}>
                  <option>Phonexio Original</option>
                  <option>Apple</option>
                  <option>Samsung</option>
                  <option>Oppo</option>
                  <option>Redmi</option>
                  <option>Honor</option>
                  <option>Nokia</option>
                  <option>Google Pixel</option>
                  <option>Huawei</option>
                  <option>OnePlus</option>
                  <option>Xiaomi</option>
                </select>
              </div>
            </div>
            <div className="ap-field">
              <label>Marketing Description</label>
              <textarea rows={5} placeholder="Describe the flagship features..." value={description} onChange={e => setDescription(e.target.value)} />
            </div>
          </div>

          {/* 👇 MOVED: Media & Assets now sits below General Information, in the wide column */}
          <div className="ap-card">
            <h2 className="ap-card-title"><Icon name="cloud" /> Media &amp; Assets</h2>
            <label className="ap-dropzone">
              <input type="file" accept="image/*" multiple hidden onChange={handleImageUpload} />
              <Icon name="image-plus" />
              <p>Drag and drop high-res images</p>
              <span>PNG, JPG, or HEIC (Max 10MB)</span>
              <span className="ap-browse-btn">Browse Files</span>
            </label>
            {images.length > 0 && (
              <div className="ap-image-grid">
                {images.map((img, i) => (
                  <div key={i} className="ap-image-thumb">
                    <img src={img} alt={`upload-${i}`} />
                    <button type="button" onClick={() => removeImage(i)}>×</button>
                  </div>
                ))}
                {Array.from({ length: Math.max(0, 3 - images.length) }).map((_, i) => (
                  <div key={`empty-${i}`} className="ap-image-thumb ap-image-thumb--empty"><Icon name="image" /></div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="ap-col-narrow">
          <div className="ap-card">
            <h2 className="ap-card-title"><Icon name="dollar" /> Pricing</h2>
            <div className="ap-field">
              <label>Base Price (USD)</label>
              <div className="ap-price-input">
                <span>$</span>
                <input type="number" placeholder="999.00" value={basePrice} onChange={e => setBasePrice(e.target.value)} />
              </div>
            </div>

            {/* 👇 CHANGED: Stock Count is now read-only, auto-summed from the variant matrix below */}
            <div className="ap-field">
              <label>Total Stock (auto-calculated)</label>
              <div className="ap-price-input ap-price-input--readonly">
                <span>#</span>
                <input type="number" value={totalStock} readOnly />
              </div>
            </div>

            {basePrice > 0 && (
              <div className="ap-msrp-hint">
                <Icon name="trending" />
                Recommended MSRP: ${recommendedMin.toLocaleString()} – ${recommendedMax.toLocaleString()}
              </div>
            )}
          </div>

          <div className="ap-card">
            <h2 className="ap-card-title"><Icon name="check-shield" /> Status</h2>
            <div className="ap-radio-group">
              {[{ val: 'live', label: 'Live on Marketplace' }, { val: 'draft', label: 'Draft Mode' }, { val: 'archived', label: 'Archived' }].map(opt => (
                <label key={opt.val} className="ap-radio">
                  <input type="radio" name="status" checked={status === opt.val} onChange={() => setStatus(opt.val)} />
                  <span className="ap-radio-dot" />{opt.label}
                </label>
              ))}
            </div>
            <div className="ap-field" style={{ marginTop: 12 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={isNewArrival} onChange={e => setIsNewArrival(e.target.checked)} />
                Mark as New Arrival
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* ── Row 2: Technical Specs (now standalone, full width) ── */}
      <div className="ap-card">
        <h2 className="ap-card-title"><Icon name="sliders" /> Technical Specs</h2>
          <label className="ap-section-label">Storage Options</label>
          <div className="ap-chip-row">
            {PRESET_STORAGE.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`ap-chip ${storageOptions.some((o) => o.label === opt) ? 'ap-chip--active' : ''}`}
                onClick={() => toggleStorage(opt)}
              >
                {opt}
              </button>
            ))}
            {storageOptions.filter((o) => !PRESET_STORAGE.includes(o.label)).map((o) => (
              <button key={o.label} type="button" className="ap-chip ap-chip--active" onClick={() => toggleStorage(o.label)}>
                {o.label}
              </button>
            ))}
            {showStorageInput ? (
              <div className="ap-inline-add">
                <input type="text" placeholder="e.g. 2TB" value={customStorage} onChange={e => setCustomStorage(e.target.value)} onKeyDown={e => e.key === 'Enter' && addCustomStorage()} autoFocus />
                <button onClick={addCustomStorage}>Add</button>
              </div>
            ) : (
              <button type="button" className="ap-chip ap-chip--add" onClick={() => setShowStorageInput(true)}>+</button>
            )}
          </div>

          {/* 👇 NEW: price modifier per storage option */}
          {storageOptions.length > 0 && (
            <div className="ap-price-mod-list">
              {storageOptions.map((o) => (
                <div key={o.label} className="ap-price-mod-row">
                  <span className="ap-price-mod-label">{o.label}</span>
                  <div className="ap-price-mod-input">
                    <span>+$</span>
                    <input
                      type="number"
                      value={o.priceModifier}
                      onChange={(e) => updateStoragePrice(o.label, e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <label className="ap-section-label" style={{ marginTop: 28 }}>Available Colors</label>
          <div className="ap-color-row">
            {DEFAULT_COLORS.map(c => {
              const active = colors.find(sel => sel.name === c.name)
              return (
                <button key={c.name} type="button" className="ap-color-item" onClick={() => toggleColor(c)}>
                  <span className={`ap-color-swatch ${active ? 'ap-color-swatch--active' : ''}`} style={{ background: c.hex }} />
                  <span className="ap-color-name">{c.name}</span>
                </button>
              )
            })}
            {customColors.map((c) => (
              <button key={`${c.name.toLowerCase()}-${c.hex}`} type="button" className="ap-color-item" onClick={() => toggleColor(c)}>
                <span
                  className={`ap-color-swatch ${isSelectedColor(c) ? 'ap-color-swatch--active' : ''}`}
                  style={{ backgroundColor: c.hex, borderColor: c.hex }}
                />
                <span className="ap-color-name">{c.name}</span>
              </button>
            ))}
            {showColorInput ? (
              <div className="ap-inline-add ap-inline-add--color">
                <input type="color" value={customColorHex} onChange={e => setCustomColorHex(e.target.value)} />
                <input type="text" placeholder="Color name" value={customColorName} onChange={e => setCustomColorName(e.target.value)} onKeyDown={e => e.key === 'Enter' && addCustomColor()} />
                <button onClick={addCustomColor}>Add</button>
              </div>
            ) : (
              <button type="button" className="ap-color-item ap-color-item--add" onClick={() => setShowColorInput(true)}>
                <span className="ap-color-swatch ap-color-swatch--dashed"><Icon name="palette" /></span>
              </button>
            )}
          </div>

          {/* 👇 NEW: price modifier per color */}
          {colors.length > 0 && (
            <div className="ap-price-mod-list">
              {colors.map((c) => (
                <div key={c.name} className="ap-price-mod-row">
                  <span className="ap-price-mod-label">
                    <span className="ap-price-mod-swatch" style={{ background: c.hex }} />
                    {c.name}
                  </span>
                  <div className="ap-price-mod-input">
                    <span>+$</span>
                    <input
                      type="number"
                      value={c.priceModifier}
                      onChange={(e) => updateColorPrice(c.name, e.target.value)}
                      placeholder="0"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 👇 NEW: stock-by-variant matrix, same as AddPhone.jsx */}
          {storageOptions.length > 0 && colors.length > 0 && (
            <>
              <label className="ap-section-label" style={{ marginTop: 28 }}>
                Stock by Storage &amp; Color
              </label>
              <div className="ap-variant-matrix-wrap">
                <table className="ap-variant-matrix">
                  <thead>
                    <tr>
                      <th>Storage \ Color</th>
                      {colors.map((c) => (
                        <th key={c.name}>
                          <span className="ap-variant-matrix__swatch" style={{ background: c.hex }} />
                          {c.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {storageOptions.map((s) => (
                      <tr key={s.label}>
                        <td className="ap-variant-matrix__row-label">{s.label}</td>
                        {colors.map((c) => {
                          const variant = variants.find(
                            (v) => v.storageLabel === s.label && v.colorName === c.name
                          )
                          return (
                            <td key={c.name}>
                              <input
                                type="number"
                                min="0"
                                value={variant?.stockCount ?? 0}
                                onChange={(e) => updateVariantStock(s.label, c.name, e.target.value)}
                              />
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

      {/* ── Spec matrix ── */}
      <div className="ap-card">
        <h2 className="ap-card-title"><Icon name="grid" /> Detailed Specification Matrix</h2>
        <div className="ap-matrix-row">
          <div className="ap-field">
            <label>Processor</label>
            <input type="text" placeholder="e.g. Phoenix A1 Chip" value={specs.processor} onChange={e => setSpecs({ ...specs, processor: e.target.value })} />
          </div>
          <div className="ap-field">
            <label>Display Type</label>
            <input type="text" placeholder="LTPO OLED 120Hz" value={specs.displayType} onChange={e => setSpecs({ ...specs, displayType: e.target.value })} />
          </div>
          <div className="ap-field">
            <label>Battery Capacity</label>
            <input type="text" placeholder="5000 mAh" value={specs.batteryCapacity} onChange={e => setSpecs({ ...specs, batteryCapacity: e.target.value })} />
          </div>
          <div className="ap-field">
            <label>OS Version</label>
            <input type="text" placeholder="Phonexio OS 12" value={specs.osVersion} onChange={e => setSpecs({ ...specs, osVersion: e.target.value })} />
          </div>
        </div>
      </div>
    </div>
  )
}
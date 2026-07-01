import { useState } from 'react'
import './ProductFilters.css'

const MAX_PRICE = 5000
const featuresList = ['5G Support', 'Foldable', 'OLED Display']

export default function ProductFilters({ filters, onChange, brands = [] }) {
  const toggleBrand = (brand) => {
    const next = filters.brands.includes(brand)
      ? filters.brands.filter((b) => b !== brand)
      : [...filters.brands, brand]
    onChange({ ...filters, brands: next })
  }

  const toggleFeature = (feat) => {
    const next = filters.features.includes(feat)
      ? filters.features.filter((f) => f !== feat)
      : [...filters.features, feat]
    onChange({ ...filters, features: next })
  }

  const clearAll = () => onChange({ brands: [], maxPrice: MAX_PRICE, features: [] })

  return (
    <aside className="product-filters">
      <h2 className="filters-heading">Filters</h2>

      {/* Brand — dynamic from API */}
      {brands.length > 0 && (
        <div className="filter-section">
          <p className="filter-label">Brand</p>
          {brands.map((b) => (
            <label key={b} className="filter-checkbox">
              <input
                type="checkbox"
                checked={filters.brands.includes(b)}
                onChange={() => toggleBrand(b)}
              />
              <span className="checkmark" />
              {b}
            </label>
          ))}
        </div>
      )}

      {/* Price Range */}
      <div className="filter-section">
        <p className="filter-label">Price Range</p>
        <input
          type="range"
          min={0}
          max={MAX_PRICE}
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
          className="price-slider"
        />
        <div className="price-range-labels">
          <span>$0</span>
          <span>${filters.maxPrice.toLocaleString()}+</span>
        </div>
      </div>

      {/* Features */}
      <div className="filter-section">
        <p className="filter-label">Features</p>
        {featuresList.map((f) => (
          <label key={f} className="filter-checkbox">
            <input
              type="checkbox"
              checked={filters.features.includes(f)}
              onChange={() => toggleFeature(f)}
            />
            <span className="checkmark" />
            {f}
          </label>
        ))}
      </div>

      <button className="clear-btn" onClick={clearAll}>Clear All Filters</button>
    </aside>
  )
}
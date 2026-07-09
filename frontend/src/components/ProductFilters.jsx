import { useState } from 'react'
import './ProductFilters.css'

const MAX_PRICE = 5000

export default function ProductFilters({ filters, onChange, brands = [] }) {
  const toggleBrand = (brand) => {
    const next = filters.brands.includes(brand)
      ? filters.brands.filter((b) => b !== brand)
      : [...filters.brands, brand]
    onChange({ ...filters, brands: next })
  }

  const setNewArrival = (value) => {
    onChange({ ...filters, newArrival: value })
  }

  const clearAll = () => onChange({ brands: [], maxPrice: MAX_PRICE, newArrival: 'all' })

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

      {/* New Arrival */}
      <div className="filter-section">
        <p className="filter-label">New Arrival</p>

        <label className="filter-radio">
          <input
            type="radio"
            name="newArrival"
            checked={filters.newArrival === 'all'}
            onChange={() => setNewArrival('all')}
          />
          <span className="radio-dot" />
          All Products
        </label>

        <label className="filter-radio">
          <input
            type="radio"
            name="newArrival"
            checked={filters.newArrival === 'new'}
            onChange={() => setNewArrival('new')}
          />
          <span className="radio-dot" />
          New Arrival Only
        </label>

        <label className="filter-radio">
          <input
            type="radio"
            name="newArrival"
            checked={filters.newArrival === 'not-new'}
            onChange={() => setNewArrival('not-new')}
          />
          <span className="radio-dot" />
          Not New Arrival
        </label>
      </div>

      <button className="clear-btn" onClick={clearAll}>Clear All Filters</button>
    </aside>
  )
}
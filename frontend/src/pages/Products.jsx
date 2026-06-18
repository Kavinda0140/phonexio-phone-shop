import { useState, useMemo } from 'react'
import { allProducts } from '../services/productService'
import ProductFilters from '../components/ProductFilters'
import ProductCard from '../components/ProductCard'
import Pagination from '../components/Pagination'
import './Products.css'

const PER_PAGE = 6

const defaultFilters = {
  brands: [],
  maxPrice: 2000,
  features: [],
}

export default function Products() {
  const [filters, setFilters] = useState(defaultFilters)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    return allProducts.filter((p) => {
      if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false
      if (p.price > filters.maxPrice) return false
      return true
    })
  }, [filters])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const handleFilterChange = (next) => {
    setFilters(next)
    setPage(1)
  }

  return (
    <div className="products-page">
      <div className="container products-layout">
        {/* Left sidebar */}
        <ProductFilters filters={filters} onChange={handleFilterChange} />

        {/* Right content */}
        <div className="products-main">
          <div className="products-header">
            <h1 className="products-title">Explore Devices</h1>
            <span className="products-count">
              Showing {filtered.length} products
            </span>
          </div>

          {paginated.length > 0 ? (
            <div className="products-grid">
              {paginated.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="products-empty">
              <p>No products match your filters.</p>
              <button onClick={() => handleFilterChange(defaultFilters)}>
                Clear Filters
              </button>
            </div>
          )}

          {totalPages > 1 && (
            <Pagination
              current={page}
              total={totalPages}
              onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
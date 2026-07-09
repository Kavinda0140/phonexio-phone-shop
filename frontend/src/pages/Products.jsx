import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductFilters from '../components/ProductFilters'
import ProductCard from '../components/ProductCard'
import Pagination from '../components/Pagination'
import './Products.css'

const API = 'http://localhost:5000/api/phones'
const PER_PAGE = 6

const defaultFilters = {
  brands: [],
  maxPrice: 5000,
  newArrival: 'all',
}

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const searchTerm = searchParams.get('search') || ''

  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState(defaultFilters)
  const [page, setPage] = useState(1)

  // Fetch phones from backend
  useEffect(() => {
    const fetchPhones = async () => {
      try {
        setLoading(true)
        const token = localStorage.getItem('token')
        const res = await fetch(API, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        const data = await res.json()
        if (res.ok) {
          setAllProducts(data.phones)
        } else {
          setError('Failed to load products.')
        }
      } catch (err) {
        setError('Cannot connect to server.')
      } finally {
        setLoading(false)
      }
    }
    fetchPhones()
  }, [])

  // Reset to page 1 whenever the navbar search term changes
  useEffect(() => {
    setPage(1)
  }, [searchTerm])

  const filtered = useMemo(() => {
    return allProducts.filter((p) => {
      if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false
      if (p.price > filters.maxPrice) return false
      if (filters.newArrival === 'new' && !p.isNewArrival) return false
      if (filters.newArrival === 'not-new' && p.isNewArrival) return false

      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase()
        const nameMatch = p.name?.toLowerCase().includes(term)
        const brandMatch = p.brand?.toLowerCase().includes(term)
        if (!nameMatch && !brandMatch) return false
      }

      return true
    })
  }, [allProducts, filters, searchTerm])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const handleFilterChange = (next) => {
    setFilters(next)
    setPage(1)
  }

  const clearSearch = () => {
    setSearchParams({})
  }

  // Get unique brands from fetched phones
  const availableBrands = [...new Set(allProducts.map(p => p.brand))].filter(Boolean)

  return (
    <div className="products-page">
      <div className="container products-layout">
        <ProductFilters
          filters={filters}
          onChange={handleFilterChange}
          brands={availableBrands}
        />

        <div className="products-main">
          <div className="products-header">
            <h1 className="products-title">Explore Devices</h1>
            <span className="products-count">
              {loading ? 'Loading...' : `Showing ${filtered.length} products`}
            </span>
          </div>

          {searchTerm && (
            <div className="products-search-tag">
              Search results for: <strong>"{searchTerm}"</strong>
              <button onClick={clearSearch}>✕ Clear</button>
            </div>
          )}

          {loading ? (
            <div className="products-loading">
              <div className="products-loading__spinner" />
              <p>Loading products...</p>
            </div>
          ) : error ? (
            <div className="products-error">
              <p>{error}</p>
            </div>
          ) : paginated.length > 0 ? (
            <div className="products-grid">
              {paginated.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="products-empty">
              <p>No products match your filters.</p>
              <button onClick={() => { handleFilterChange(defaultFilters); clearSearch() }}>
                Clear Filters
              </button>
            </div>
          )}

          {totalPages > 1 && (
            <Pagination
              current={page}
              total={totalPages}
              onChange={(p) => {
                setPage(p)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
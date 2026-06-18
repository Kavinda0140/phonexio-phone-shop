import './Pagination.css'

export default function Pagination({ current, total, onChange }) {
  const pages = []

  if (total <= 5) {
    for (let i = 1; i <= total; i++) pages.push(i)
  } else {
    pages.push(1)
    if (current > 3) pages.push('...')
    for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
      pages.push(i)
    }
    if (current < total - 2) pages.push('...')
    pages.push(total)
  }

  return (
    <div className="pagination">
      <button
        className="pg-btn pg-arrow"
        onClick={() => onChange(current - 1)}
        disabled={current === 1}
      >
        ‹
      </button>

      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`dot-${i}`} className="pg-dots">…</span>
        ) : (
          <button
            key={p}
            className={`pg-btn ${p === current ? 'pg-btn--active' : ''}`}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        )
      )}

      <button
        className="pg-btn pg-arrow"
        onClick={() => onChange(current + 1)}
        disabled={current === total}
      >
        ›
      </button>
    </div>
  )
}
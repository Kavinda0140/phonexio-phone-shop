import { features } from '../services/productService'
import './Features.css'

export default function Features() {
  return (
    <section className="features">
      <div className="container">
        <div className="features-grid">
          {features.map(f => (
            <div key={f.id} className="feature-item">
              <span className="feature-icon">{f.icon}</span>
              <div>
                <h4 className="feature-title">{f.title}</h4>
                <p className="feature-desc">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
import { ecosystems } from '../services/productService'
import './Categories.css'

export default function Categories() {
  return (
    <section className="categories">
      <div className="container">
        <h2 className="section-title">Shop by Ecosystem</h2>
        <div className="eco-grid">
          {ecosystems.map(eco => (
            <a href="#" key={eco.id} className="eco-card">
              <div className="eco-image">
                <span className="eco-emoji">{eco.emoji}</span>
              </div>
              <div className="eco-info">
                <h3 className="eco-name">{eco.name}</h3>
                <p className="eco-count">{eco.count} Products</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
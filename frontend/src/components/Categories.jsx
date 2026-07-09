import './Categories.css'

// 👇 NEW: static list of free/bundled accessory items shown in this section.
// These aren't real database products — just decorative promo cards —
// so they're kept local here instead of pulling from productService.js
const kitItems = [
  { id: 1, name: 'Earphones', emoji: '🎧', note: 'Free with select purchases' },
  { id: 2, name: 'Charger', emoji: '⚡', note: 'Fast charging included' },
  { id: 3, name: 'Mouse', emoji: '🖱️', note: 'Free with laptops & tablets' },
  { id: 4, name: 'Case', emoji: '🛡️', note: 'Protect your new device' },
]

export default function Categories() {
  return (
    <section className="categories" id="complete-your-kit">
      <div className="container">
        {/* 👇 CHANGED: renamed from "Shop by Ecosystem" */}
        <h2 className="section-title">Complete Your Kit</h2>
        <p className="section-subtitle">Free accessories bundled with select purchases.</p>

        <div className="eco-grid">
          {/* 👇 CHANGED: <a href="#"> → <div>, since these cards are decorative
              and don't navigate anywhere */}
          {kitItems.map(item => (
            <div key={item.id} className="eco-card eco-card--static">
              <div className="eco-image">
                <span className="eco-emoji">{item.emoji}</span>
              </div>
              <div className="eco-info">
                <h3 className="eco-name">{item.name}</h3>
                <p className="eco-count">{item.note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
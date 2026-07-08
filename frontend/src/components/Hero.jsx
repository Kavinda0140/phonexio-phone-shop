import './Hero.css'
import heroPhone from '../assets/Release.png'
import { useNavigate } from 'react-router-dom'

export default function Hero() {
  const navigate = useNavigate()
  return (
    <section className="hero">
      <div className="hero-bg-glow" />
      <div className="container hero-inner">
        <div className="hero-content">
          <span className="hero-badge">
            <span className="badge-dot" />
            New Release
          </span>
          <h1 className="hero-title">
            PhoneXio <span className="hero-title-accent">Ultra</span>
          </h1>
          <p className="hero-desc">
            Experience the pinnacle of mobile engineering. The
Phonexio Ultra X features the world's most advanced 3nm
chip and a revolutionary quad-lens optical system.
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={() => navigate('/products')}>Shop Now</button>
            <button className="btn-outline" onClick={() => navigate('/about')}>Learn More</button>
          </div>
        </div>
        <div className="hero-image-wrap">
          <div className="hero-glow-ring" />
          <img src={heroPhone} alt="Nexus Pro Ultra" className="hero-phone" />
        </div>
      </div>
    </section>
  )
}
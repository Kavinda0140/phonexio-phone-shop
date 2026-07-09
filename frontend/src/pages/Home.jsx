import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Hero from '../components/Hero'
import NewArrivals from '../components/NewArrivals'
import Categories from '../components/Categories'
import Features from '../components/Features'

export default function Home() {
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) return

    const id = location.hash.replace('#', '')
    // Slight delay so the section has time to mount before we scroll to it
    const timer = setTimeout(() => {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)

    return () => clearTimeout(timer)
  }, [location.hash])

  return (
    <>
      <Hero />
      <NewArrivals />
      <Categories />
      <Features />
    </>
  )
}
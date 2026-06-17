import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
      <Routes>
        {/* Main Home Route — render the `Home` component so edits appear */}
        <Route path="/" element={<Home />} />
        
        {/* About Route */}
        <Route path="/about" element={<About />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

// Holding a control on touch devices must not open the context / selection menu.
document.addEventListener('contextmenu', (e) => e.preventDefault())
document.addEventListener('selectstart', (e) => {
  if (e.target instanceof Element && e.target.closest('input, textarea')) return
  e.preventDefault()
})

createRoot(document.getElementById('root')).render(<App />)

// Drop the static loading screen from index.html once the app has painted.
requestAnimationFrame(() => {
  requestAnimationFrame(() => document.getElementById('boot')?.remove())
})

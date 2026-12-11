import { useState } from 'react'

const GOOGLE_PRESENT_BOUNCE = 'https://santatracker.google.com/presentbounce.html'

export default function PresentBounce({ onClose }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="game-overlay present-bounce-overlay" style={{ position: 'fixed', inset: 0, zIndex: 1000, background: '#071a36' }}>
      <iframe
        title="Google Santa Tracker Present Bounce"
        src={GOOGLE_PRESENT_BOUNCE}
        onLoad={() => setLoaded(true)}
        allow="autoplay; fullscreen; gamepad"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        style={{ width: '100%', height: '100%', border: 0, display: 'block', background: '#071a36' }}
      />
      <button
        type="button"
        onClick={onClose}
        aria-label="Close Present Bounce and return to Snow Village"
        style={{
          position: 'absolute', top: 12, left: 12, zIndex: 3,
          border: '2px solid #fff', borderRadius: 24, padding: '10px 17px',
          color: '#fff', background: '#d9433c', font: '700 14px Roboto, Arial, sans-serif',
          cursor: 'pointer', boxShadow: '0 3px 12px #00101e88'
        }}
      >
        ← BACK TO VILLAGE
      </button>
      {!loaded && (
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#fff', font: '700 18px Roboto, Arial, sans-serif', pointerEvents: 'none' }}>
          Loading Google Santa Tracker Present Bounce…
        </div>
      )}
    </div>
  )
}

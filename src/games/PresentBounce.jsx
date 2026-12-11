import { useEffect } from 'react'

export default function PresentBounce({ onClose }) {
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data?.type === 'PRESENT_BOUNCE_CLOSE') onClose?.()
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [onClose])

  return (
    <div className="game-overlay present-bounce-overlay" style={{ position: 'fixed', inset: 0, zIndex: 1000, background: '#071a36' }}>
      <iframe
        title="Rohan's Web Present Bounce"
        src="/present-bounce/"
        allow="autoplay; fullscreen; gamepad"
        allowFullScreen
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
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'

export default function PresentBounce({ onClose }) {
  const frameRef = useRef(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const close = (event) => {
      if (event.data?.type === 'present-bounce-close') onClose?.()
    }
    window.addEventListener('message', close)
    return () => window.removeEventListener('message', close)
  }, [onClose])

  return (
    <div className="game-overlay present-bounce-overlay">
      <iframe
        ref={frameRef}
        title="Present Bounce"
        src="/present-bounce/"
        onLoad={() => setLoaded(true)}
        allow="autoplay; fullscreen"
        allowFullScreen
        style={{ width: '100%', height: '100%', border: 0, display: 'block', background: '#071a36' }}
      />
      {!loaded && <div className="game-loading">Loading Present Bounce…</div>}
    </div>
  )
}

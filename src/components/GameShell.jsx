import { useEffect } from 'react'

export default function GameShell({ title, emoji, badge, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="game-panel">
        <header className="game-head">
          <div className="game-title">
            <span className="game-emoji">{emoji}</span>
            <h2>{title}</h2>
          </div>
          <div className="game-head-right">
            {badge}
            <button className="icon-btn" onClick={onClose} aria-label="Close game">
              ✕
            </button>
          </div>
        </header>
        <div className="game-body">{children}</div>
      </div>
    </div>
  )
}

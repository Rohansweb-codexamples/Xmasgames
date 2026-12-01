import { useState } from 'react'

export default function Hud({
  stars, prompt, onEnter, worldRef, worldName = 'Snow Village',
  musicOn, onToggleMusic, fullscreen, onToggleFullscreen,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const hold = (code) => ({
    onPointerDown: (e) => { e.preventDefault(); worldRef.current?.setInput(code, true) },
    onPointerUp: () => worldRef.current?.setInput(code, false),
    onPointerLeave: () => worldRef.current?.setInput(code, false),
    onPointerCancel: () => worldRef.current?.setInput(code, false),
  })

  return (
    <div className="hud">
      <div className="hud-row">
        <div className="glass stars">
          <span className="stars-icon">⭐</span><b>{stars}</b><span className="stars-label">stars</span>
        </div>
        <div className="snow-menu-wrap">
          {menuOpen && (
            <div className="glass snow-menu" role="dialog" aria-label="Game settings">
              <div className="snow-menu-heading">
                <span className="snow-menu-mark">❄</span>
                <div><strong>Santa's Snow Village</strong><small>{worldName}</small></div>
              </div>
              <div className="snow-menu-divider" />
              <button className="snow-menu-option" onClick={onToggleMusic}>
                <span className="snow-menu-option-icon">{musicOn ? '♫' : '♪'}</span>
                <span>{musicOn ? 'Music on' : 'Music off'}</span>
                <span className={'snow-switch' + (musicOn ? ' is-on' : '')}><i /></span>
              </button>
              <button className="snow-menu-option" onClick={onToggleFullscreen}>
                <span className="snow-menu-option-icon">{fullscreen ? '⤢' : '⛶'}</span>
                <span>{fullscreen ? 'Exit full screen' : 'Full screen'}</span>
                <span className="snow-menu-chevron">↗</span>
              </button>
            </div>
          )}
          <button className={'snow-menu-trigger glass' + (menuOpen ? ' is-open' : '')}
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close game menu' : 'Open game menu'} aria-expanded={menuOpen}>
            <span>❄</span>
          </button>
        </div>
      </div>

      <div className="hud-row bottom">
        <div className="glass hint"><span><b>WASD</b> walk</span><span><b>drag</b> look</span><span><span className="key">E</span> play</span></div>
        <div className="glass hint-touch"><span><b>Drag</b> to look</span><span><b>Tap</b> a station</span></div>
        <div className="dpad">
          <button className="dpad-btn up" aria-label="Walk forward" {...hold('KeyW')}>▲</button>
          <button className="dpad-btn left" aria-label="Walk left" {...hold('KeyA')}>◀</button>
          <button className="dpad-btn down" aria-label="Walk back" {...hold('KeyS')}>▼</button>
          <button className="dpad-btn right" aria-label="Walk right" {...hold('KeyD')}>▶</button>
        </div>
      </div>

      {prompt && <button className="prompt" onClick={() => {
        if (worldRef.current) worldRef.current.enterStation(prompt)
        else onEnter(prompt.id)
      }}>
        <span className="prompt-emoji">{prompt.emoji}</span>
        <span className="prompt-copy"><strong>{prompt.label}</strong><small>Press E or tap to {prompt.kind === 'portal' ? 'travel' : 'play'}</small></span>
        <span className="prompt-go">{prompt.kind === 'portal' ? 'Travel' : 'Play'}</span>
      </button>}
    </div>
  )
}

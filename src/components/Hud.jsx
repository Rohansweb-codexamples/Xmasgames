export default function Hud({
  stars, prompt, onEnter, worldRef, worldName = 'Snow Village',
  musicOn, onToggleMusic, fullscreen, onToggleFullscreen,
}) {
  const hold = (code) => ({
    onPointerDown: (e) => {
      e.preventDefault()
      worldRef.current?.setInput(code, true)
    },
    onPointerUp: () => worldRef.current?.setInput(code, false),
    onPointerLeave: () => worldRef.current?.setInput(code, false),
    onPointerCancel: () => worldRef.current?.setInput(code, false),
  })

  return (
    <div className="hud">
      <div className="hud-row">
        <div className="glass brand">
          <span className="brand-mark">❄️</span>
          <div>
            <h1>Santa's Snow Village</h1>
            <small>{worldName}</small>
          </div>
        </div>
        <div className="hud-actions">
          <button className="glass hud-action" onClick={onToggleMusic} aria-label={musicOn ? 'Pause Christmas music' : 'Play Christmas music'}>
            <span>{musicOn ? '♫' : '♪'}</span>
            <span>{musicOn ? 'Music on' : 'Play music'}</span>
          </button>
          <button className="glass hud-action" onClick={onToggleFullscreen} aria-label={fullscreen ? 'Exit full screen' : 'Enter full screen'}>
            <span>{fullscreen ? '⤢' : '⛶'}</span>
            <span>{fullscreen ? 'Exit full screen' : 'Full screen'}</span>
          </button>
          <div className="glass stars">
            <span className="stars-icon">⭐</span>
            <b>{stars}</b>
            <span className="stars-label">stars</span>
          </div>
        </div>
      </div>

      <div className="hud-row bottom">
        <div className="glass hint">
          <span><b>WASD</b> walk</span>
          <span><b>drag</b> look</span>
          <span><span className="key">E</span> play</span>
        </div>
        <div className="glass hint-touch">
          <span><b>Drag</b> to look</span>
          <span><b>Tap</b> a station</span>
        </div>
        <div className="dpad">
          <button className="dpad-btn up" aria-label="Walk forward" {...hold('KeyW')}>▲</button>
          <button className="dpad-btn left" aria-label="Walk left" {...hold('KeyA')}>◀</button>
          <button className="dpad-btn down" aria-label="Walk back" {...hold('KeyS')}>▼</button>
          <button className="dpad-btn right" aria-label="Walk right" {...hold('KeyD')}>▶</button>
        </div>
      </div>

      {prompt && (
        <button
          className="prompt"
          onClick={() => {
            if (worldRef.current) worldRef.current.enterStation(prompt)
            else onEnter(prompt.id)
          }}
        >
          <span className="prompt-emoji">{prompt.emoji}</span>
          <span className="prompt-copy">
            <strong>{prompt.label}</strong>
            <small>Press E or tap to {prompt.kind === 'portal' ? 'travel' : 'play'}</small>
          </span>
          <span className="prompt-go">{prompt.kind === 'portal' ? 'Travel' : 'Play'}</span>
        </button>
      )}
    </div>
  )
}

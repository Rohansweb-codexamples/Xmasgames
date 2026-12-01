export default function ResultCard({ emoji, title, subtitle, stars, onReplay, onDone }) {
  return (
    <div className="result">
      <div className="result-card">
        <div className="result-emoji">{emoji}</div>
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
        <div className="result-reward">
          <span>⭐</span>
          <b>+{stars}</b>
          <span>stars</span>
        </div>
        <div className="result-actions">
          {onReplay && (
            <button className="btn ghost" onClick={onReplay}>
              Play again
            </button>
          )}
          <button className="btn primary" onClick={onDone}>
            Back to the village
          </button>
        </div>
      </div>
    </div>
  )
}

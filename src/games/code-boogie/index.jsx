import { useMemo, useState } from 'react'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const ART = 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/img/scenes/'
const SPRITES = 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/codeboogie/img/steps/green/'
const MOVES = ['Step left', 'Clap', 'Step right', 'Jump']

const shared = {
  panel: {
    position: 'absolute',
    inset: 0,
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 20,
    background: 'radial-gradient(circle at 50% 15%,rgba(65,115,190,.55),rgba(5,12,31,.96) 72%)',
  },
  card: {
    width: 'min(760px,96%)',
    padding: 'clamp(16px,3vw,28px)',
    borderRadius: 22,
    background: 'rgba(7,17,39,.84)',
    border: '1px solid rgba(255,255,255,.18)',
    boxShadow: '0 18px 60px #0008',
    textAlign: 'center',
  },
  button: {
    border: '1px solid #ffffff35',
    borderRadius: 14,
    padding: '12px 18px',
    background: 'linear-gradient(135deg,#ffcf5a,#f08d36)',
    color: '#251300',
    fontWeight: 900,
    fontSize: 15,
    cursor: 'pointer',
    minHeight: 46,
  },
  secondary: {
    border: '1px solid #ffffff38',
    borderRadius: 14,
    padding: '11px 16px',
    background: '#ffffff12',
    color: '#fff',
    fontWeight: 800,
    fontSize: 14,
    cursor: 'pointer',
    minHeight: 44,
  },
  muted: { color: '#c5d7f2', fontSize: 13 },
}

function SceneArt({ name }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `linear-gradient(180deg,#07132944,#071329dd),url(${ART}${name}_2x.png)`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        opacity: 0.48,
        pointerEvents: 'none',
      }}
    />
  )
}

function Layout({ scene, children }) {
  return (
    <div style={shared.panel}>
      <SceneArt name={scene} />
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        {children}
      </div>
      <small
        style={{
          position: 'absolute',
          bottom: 8,
          right: 12,
          zIndex: 1,
          color: '#b7c7df88',
          fontSize: 9,
        }}
      >
        Artwork: Google Santa Tracker · CC BY 4.0
      </small>
    </div>
  )
}

function Badge({ children }) {
  return <span className="chip">{children}</span>
}

export function CodeBoogie({ onClose, onFinish }) {
  const sequence = useMemo(() => ['Step left', 'Clap', 'Step right', 'Jump'], [])
  const [moves, setMoves] = useState([])
  const [done, setDone] = useState(false)
  const [message, setMessage] = useState('Build the dance routine in the right order.')

  const add = (move) => {
    if (done || moves.length >= 4) return
    const next = [...moves, move]
    setMoves(next)
    if (next.length === 4) {
      if (next.every((value, index) => value === sequence[index])) {
        setDone(true)
        setMessage('Perfect routine! The elves are dancing!')
      } else {
        setMessage('Not quite — clear the blocks and try again.')
      }
    }
  }

  const reset = () => {
    setMoves([])
    setDone(false)
    setMessage('Build the dance routine in the right order.')
  }

  return (
    <GameShell
      title="Code Boogie"
      emoji=""
      onClose={onClose}
      badge={<Badge>Dance code · {moves.length}/4</Badge>}
    >
      <Layout scene="codeboogie">
        {done ? (
          <ResultCard
            emoji=""
            title="Dance floor superstar!"
            subtitle="You programmed the perfect elf dance."
            stars={3}
            onReplay={reset}
            onDone={() => onFinish(3)}
          />
        ) : (
          <div style={shared.card}>
            <h2 style={{ fontSize: 32, margin: 0 }}>CODE BOOGIE</h2>
            <img src={SPRITES + "idle_0.png"} alt="Original Google Santa Tracker Code Boogie dancer" style={{height:150,width:130,objectFit:"contain",margin:"8px auto"}} />
            <p style={shared.muted}>Build a dance routine with the original Code Boogie move blocks.</p>
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 8,
                flexWrap: 'wrap',
                margin: '18px 0',
              }}
            >
              {moves.map((move, index) => (
                <span
                  key={index}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 12,
                    background: '#315a91',
                    fontWeight: 800,
                  }}
                >
                  {index + 1}. {move}
                </span>
              ))}
              {Array.from({ length: 4 - moves.length }, (_, index) => (
                <span
                  key={`empty-${index}`}
                  style={{
                    padding: '12px 20px',
                    border: '1px dashed #ffffff55',
                    borderRadius: 12,
                    color: '#a9bbd3',
                  }}
                >
                  ?
                </span>
              ))}
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
                gap: 10,
              }}
            >
              {MOVES.map((move, index) => (
                <button
                  key={move}
                  type="button"
                  style={shared.secondary}
                  onClick={() => add(move)}
                >
                  <img src={SPRITES + ['stepLeft_0.png', 'clap_0.png', 'stepRight_0.png', 'jump_0.png'][index]} alt="" style={{height:46,width:42,objectFit:'contain',verticalAlign:'middle',marginRight:8}} /> {move}
                </button>
              ))}
            </div>
            <p style={shared.muted}>{message}</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button type="button" style={shared.secondary} onClick={reset}>
                Clear blocks
              </button>
              <button
                type="button"
                style={shared.button}
                disabled={moves.length !== 4}
                onClick={() => {
                  if (moves.every((value, index) => value === sequence[index])) {
                    setDone(true)
                  } else {
                    setMessage('That routine missed a beat. Try again!')
                  }
                }}
              >
                Run code
              </button>
            </div>
          </div>
        )}
      </Layout>
    </GameShell>
  )
}

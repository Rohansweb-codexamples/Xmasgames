import { useEffect, useMemo, useRef, useState } from 'react'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const EMOJIS = ['🎁', '⛄', '🔔', '🍪', '🦌', '🎄', '⭐', '🧦']

function buildDeck() {
  const deck = []
  EMOJIS.forEach((emoji, i) => {
    deck.push({ id: `${emoji}-a`, emoji })
    deck.push({ id: `${emoji}-b`, emoji })
  })
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export default function GiftMatch({ onClose, onFinish }) {
  const [deck, setDeck] = useState(buildDeck)
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [moves, setMoves] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [result, setResult] = useState(null)
  const lockRef = useRef(false)

  const won = matched.length === deck.length && deck.length > 0

  useEffect(() => {
    if (won || result) return
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [won, result])

  useEffect(() => {
    if (!won) return
    const stars = moves <= 12 ? 5 : moves <= 16 ? 4 : moves <= 22 ? 3 : 2
    setResult({ stars })
  }, [won, moves])

  const restart = () => {
    setDeck(buildDeck())
    setFlipped([])
    setMatched([])
    setMoves(0)
    setSeconds(0)
    setResult(null)
    lockRef.current = false
  }

  const flip = (index) => {
    if (lockRef.current || flipped.includes(index) || matched.includes(index) || result) return
    const next = [...flipped, index]
    setFlipped(next)
    if (next.length < 2) return

    setMoves((m) => m + 1)
    lockRef.current = true
    const [a, b] = next
    if (deck[a].emoji === deck[b].emoji) {
      setTimeout(() => {
        setMatched((prev) => [...prev, a, b])
        setFlipped([])
        lockRef.current = false
      }, 320)
    } else {
      setTimeout(() => {
        setFlipped([])
        lockRef.current = false
      }, 720)
    }
  }

  const movesLabel = useMemo(() => `${moves} move${moves === 1 ? '' : 's'}`, [moves])

  return (
    <GameShell
      title="Gift Match"
      emoji="🎁"
      onClose={onClose}
      badge={
        <span className="chip">
          {movesLabel} · ⏱ {seconds}s
        </span>
      }
    >
      <div className="memory-wrap">
        <div className="memory-grid">
          {deck.map((card, index) => {
            const isOpen = flipped.includes(index) || matched.includes(index)
            return (
              <button
                key={card.id}
                className={`mcard ${isOpen ? 'flipped' : ''} ${matched.includes(index) ? 'matched' : ''}`}
                onClick={() => flip(index)}
                aria-label={isOpen ? `Gift ${card.emoji}` : 'Hidden gift'}
              >
                <span className="mcard-inner">
                  <span className="mcard-face mcard-back">❄</span>
                  <span className="mcard-face mcard-front">{card.emoji}</span>
                </span>
              </button>
            )
          })}
        </div>
        <p className="memory-tip">Flip two cards to find a matching pair of gifts.</p>
      </div>

      {result && (
        <ResultCard
          emoji="🎁"
          title="All pairs matched!"
          subtitle={`You did it in ${movesLabel} and ${seconds} seconds.`}
          stars={result.stars}
          onReplay={restart}
          onDone={() => onFinish(result.stars)}
        />
      )}
    </GameShell>
  )
}

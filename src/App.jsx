import { useCallback, useEffect, useRef, useState } from 'react'
import { World } from './world/World'
import Hud from './components/Hud'
import DecorateTree from './games/DecorateTree'
import SleighRun from './games/SleighRun'
import SnowballToss from './games/SnowballToss'
import GiftMatch from './games/GiftMatch'
import BuildASnowman from './games/BuildASnowman'
import ToyDesigner from './games/ToyDesigner'
import VillageBuilder from './games/VillageBuilder'
import CandyCatch from './games/CandyCatch'
import GumdropPairs from './games/GumdropPairs'
import ElfJamBand from './games/ElfJamBand'
import PresentBounce from './games/PresentBounce'
import { addStars, loadStars } from './lib/storage'

const MUSIC_URL = 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/fallback-audio/village_retro_music_r2.mp3'

const GAMES = {
  tree: { Component: DecorateTree },
  sleigh: { Component: SleighRun },
  snowball: { Component: SnowballToss },
  match: { Component: GiftMatch },
  snowman: { Component: BuildASnowman },
  toy: { Component: ToyDesigner },
  builder: { Component: VillageBuilder },
  candycatch: { Component: CandyCatch },
  gumdrops: { Component: GumdropPairs },
  jamband: { Component: ElfJamBand },
  presentbounce: { Component: PresentBounce },
}

export default function App() {
  const mountRef = useRef(null)
  const worldRef = useRef(null)
  const audioRef = useRef(null)
  const resumeVillageMusicRef = useRef(false)
  const [prompt, setPrompt] = useState(null)
  const [active, setActive] = useState(null)
  const [stars, setStars] = useState(0)
  const [toast, setToast] = useState(null)
  const [worldName, setWorldName] = useState('Snow Village')
  const [started, setStarted] = useState(false)
  const [musicOn, setMusicOn] = useState(false)
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement))
  const [characterStyle, setCharacterStyle] = useState(() => { try { return JSON.parse(localStorage.getItem('northPoleCharacter') || '{}') } catch { return {} } })

  useEffect(() => {
    setStars(loadStars())
  }, [])

  useEffect(() => {
    const updateFullscreen = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', updateFullscreen)
    return () => document.removeEventListener('fullscreenchange', updateFullscreen)
  }, [])

  // If the player leaves full screen using the browser controls or Escape,
  // the next click/tap inside the game asks to enter it again. This must run
  // from the pointer gesture because browsers only allow gesture-triggered
  // full-screen requests.
  useEffect(() => {
    if (!started) return
    const restoreFullscreen = () => {
      if (document.fullscreenElement || !document.documentElement.requestFullscreen) return
      document.documentElement.requestFullscreen().catch(() => {})
    }
    document.addEventListener('pointerdown', restoreFullscreen, true)
    return () => document.removeEventListener('pointerdown', restoreFullscreen, true)
  }, [started])

  // Both requests are made directly inside the start-button gesture.
  // Browsers require a user gesture before audible playback/fullscreen.
  const startAdventure = useCallback(async () => {
    const audio = audioRef.current
    let musicPromise = Promise.resolve()
    let fullscreenPromise = Promise.resolve()

    if (audio) {
      audio.volume = 0.3
      musicPromise = audio.play()
    }
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      fullscreenPromise = document.documentElement.requestFullscreen()
    }

    setStarted(true)
    try {
      await musicPromise
      setMusicOn(true)
    } catch {
      setMusicOn(false)
    }
    try {
      await fullscreenPromise
    } catch {
      setToast('Full screen was blocked by your browser. You can use the full screen button.')
    }
  }, [])

  const toggleMusic = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      try {
        await audio.play()
        setMusicOn(true)
      } catch {
        setMusicOn(false)
      }
    } else {
      audio.pause()
      setMusicOn(false)
    }
  }, [])

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setToast('Your browser could not enter full screen')
    }
  }, [])

  useEffect(() => {
    const world = new World(mountRef.current, {
      onPrompt: setPrompt,
      onEnter: (id) => setActive(id),
      onWorldChange: setWorldName,
    })
    worldRef.current = world
    return () => {
      world.dispose()
      worldRef.current = null
    }
  }, [])

  useEffect(() => {
    worldRef.current?.setCharacter(characterStyle)
  }, [characterStyle])

  useEffect(() => {
    worldRef.current?.setPaused(!started || Boolean(active))
    if (active) setPrompt(null)
  }, [active, started])

  // Pause the village soundtrack while a station game is open. Only resume
  // it on return if it was playing before the player entered the game.
  useEffect(() => {
    const audio = audioRef.current
    if (active) {
      resumeVillageMusicRef.current = Boolean(audio && !audio.paused)
      if (audio && !audio.paused) {
        audio.pause()
        setMusicOn(false)
      }
      return
    }

    if (resumeVillageMusicRef.current && started && audio) {
      resumeVillageMusicRef.current = false
      audio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
    }
  }, [active, started])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(t)
  }, [toast])

  const finish = useCallback((gained) => {
    if (gained > 0) {
      const total = addStars(gained)
      setStars(total)
      setToast(`⭐ +${gained} stars earned!`)
    }
    setActive(null)
  }, [])

  const game = active ? GAMES[active] : null

  return (
    <>
      <audio ref={audioRef} src={MUSIC_URL} loop preload="auto" />
      <div className="world" ref={mountRef} />
      {!started && (
        <div className="welcome-screen">
          <div className="welcome-snow welcome-snow-one">✦</div>
          <div className="welcome-snow welcome-snow-two">❄</div>
          <div className="welcome-art" aria-hidden="true">
            <img className="welcome-village-sky" src="https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/modvil/img/village/1.svg" alt="" />
            <img className="welcome-village-mid" src="https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/modvil/img/village/2.svg" alt="" />
            <img className="welcome-village-front" src="https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/modvil/img/village/3.svg" alt="" />
            <img className="welcome-sleigh" src="https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/glider/img/santas-sleigh.svg" alt="" />
          </div>
          <div className="welcome-content">
            <div className="welcome-kicker">WELCOME TO THE NORTH POLE</div>
            <div className="welcome-emblem">❄</div>
            <h1>Santa's Snow Village</h1>
            <p>A little Christmas magic is waiting for you.</p>
            <button className="start-adventure" onClick={startAdventure}>
              <span className="start-icon">▶</span>
              Click to enter
            </button>
            <div className="welcome-note">Enter full screen · Start the game · Play Christmas music</div>
          </div>
        </div>
      )}
      {started && (
        <Hud
          stars={stars}
          prompt={prompt}
          onEnter={setActive}
          worldRef={worldRef}
          worldName={worldName}
      onCharacterChange={(style) => setCharacterStyle((previous) => { const next = { ...previous, ...style }; localStorage.setItem('northPoleCharacter', JSON.stringify(next)); return next })}
          musicOn={musicOn}
          onToggleMusic={toggleMusic}
          fullscreen={fullscreen}
          onToggleFullscreen={toggleFullscreen}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
      {game && (
        <game.Component
          key={active}
          onClose={() => setActive(null)}
          onFinish={finish}
        />
      )}
    </>
  )
}

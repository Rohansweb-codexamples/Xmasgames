import { useCallback, useEffect, useRef, useState } from 'react'
import { World } from './world/World'
import Hud from './components/Hud'
import DecorateTree from './games/decorate-tree'
import SleighRun from './games/deliver-presents'
import SnowballToss from './games/snowball-toss'
import GiftMatch from './games/gift-match'
import WrapPresents from './games/wrap-presents'
import BuildASnowman from './games/build-a-snowman'
import ToyDesigner from './games/toy-designer'
import VillageBuilder from './games/village-builder'
import ElfJamBand from './games/elf-jam-band'
import { RapBattle } from './games/rap-battle'
import RailroadRide from './games/railroad-ride'
import { CodeBoogie } from './games/code-boogie'
import { CodeLab } from './games/code-lab'
import { addStars, loadStars } from './lib/storage'

const VILLAGE_MUSIC = [
  '/santa-audio/13662_e6c0afaf321aaabf55f4f835eddd1cb3_music_village_lounge_r5.mp3',
  '/santa-audio/13622_ef4150253f4a07622dc8cb79b83d10b4_music_game_lounge_r6.mp3',
]

const GAME_MUSIC = {
  tree: '/santa-audio/13622_ef4150253f4a07622dc8cb79b83d10b4_music_game_lounge_r6.mp3',
  wrapshop: '/santa-audio/13622_ef4150253f4a07622dc8cb79b83d10b4_music_game_lounge_r6.mp3',
  sleigh: '/santa-audio/13622_ef4150253f4a07622dc8cb79b83d10b4_music_game_lounge_r6.mp3',
  snowball: '/santa-audio/10433_83bd43b698e1b4a0e305af1f4fb7340a_wrapbattle_87_2_loop.mp3',
  rapbattle: '/santa-audio/10439_074aeed2b4feb9b73bafdf705ffb2156_wrapbattle_110_loop.mp3',
  codeboogie: '/santa-audio/13612_f56cb5a3cdda76eb2e7cf4d786d3a94a_music_game.mp3',
  match: '/santa-audio/14779_1a5908255de69f38e185128a176851ae_st_snowboxmusic_r2_2400ms.mp3',
  snowman: '/santa-audio/13662_e6c0afaf321aaabf55f4f835eddd1cb3_music_village_lounge_r5.mp3',
  toy: '/santa-audio/13612_f56cb5a3cdda76eb2e7cf4d786d3a94a_music_game.mp3',
  builder: '/santa-audio/14858_1410dcdf90601f23172295a901ed0c51_buildandbolt_music_r6.mp3',
}

const HURRY_UP_MUSIC = {
  snowball: '/santa-audio/13628_f0db4b8dd9272a0a98f1a414cb6f5e9b_music_game_hurryup_r2.mp3',
  sleigh: '/santa-audio/13628_f0db4b8dd9272a0a98f1a414cb6f5e9b_music_game_hurryup_r2.mp3',
}

const GAMES = {
  tree: { Component: DecorateTree, slug: 'decorate-tree' },
  wrapshop: { Component: WrapPresents, slug: 'wrap-presents' },
  sleigh: { Component: SleighRun, slug: 'deliver-presents' },
  snowball: { Component: SnowballToss, slug: 'snowball-toss' },
  match: { Component: GiftMatch, slug: 'gift-match' },
  snowman: { Component: BuildASnowman, slug: 'build-a-snowman' },
  toy: { Component: ToyDesigner, slug: 'toy-designer' },
  builder: { Component: VillageBuilder, slug: 'village-builder' },
  jamband: { Component: ElfJamBand, slug: 'elf-jam-band' },
  rapbattle: { Component: RapBattle, slug: 'rap-battle' },
  railroad: { Component: RailroadRide, slug: 'railroad-ride' },
  codeboogie: { Component: CodeBoogie, slug: 'code-boogie' },
  codelab: { Component: CodeLab, slug: 'code-lab' },
}

const GAME_BY_SLUG = Object.fromEntries(
  Object.entries(GAMES).map(([id, game]) => [game.slug, id])
)

function gameFromLocation() {
  const requestedPath = new URLSearchParams(window.location.search).get('route')
  const path = requestedPath || window.location.pathname
  return GAME_BY_SLUG[path.replace(/^\/+|\/+$/g, '')] || null
}

function isKnownLocation() {
  const requestedPath = new URLSearchParams(window.location.search).get('route')
  const path = requestedPath || window.location.pathname
  const normalized = path.replace(/^\/+|\/+$/g, '')
  return normalized === '' || Boolean(GAME_BY_SLUG[normalized])
}

export default function App() {
  const mountRef = useRef(null)
  const worldRef = useRef(null)
  const audioRef = useRef(null)
  const gameAudioRef = useRef(null)
  const hurryUpPlayedRef = useRef(false)
  const resumeVillageMusicRef = useRef(false)
  const villageTrackRef = useRef(0)
  const [prompt, setPrompt] = useState(null)
  const [active, setActive] = useState(() => gameFromLocation())
  const [notFound, setNotFound] = useState(() => !isKnownLocation())
  const [stars, setStars] = useState(0)
  const [toast, setToast] = useState(null)
  const [worldName, setWorldName] = useState('Snow Village')
  const [started, setStarted] = useState(() => Boolean(gameFromLocation()))
  const [musicOn, setMusicOn] = useState(false)
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement))
  const [characterStyle, setCharacterStyle] = useState(() => { try { return JSON.parse(localStorage.getItem('northPoleCharacter') || '{}') } catch { return {} } })

  useEffect(() => {
    setStars(loadStars())
    // GitHub Pages serves 404.html for direct game links. That page sends
    // visitors back here with ?route=..., which we convert to a clean URL.
    const requestedPath = new URLSearchParams(window.location.search).get('route')
    if (requestedPath) window.history.replaceState({}, '', requestedPath)
  }, [])

  const openGame = useCallback((id) => {
    if (id && GAMES[id]) {
      window.history.pushState({}, '', `/${GAMES[id].slug}`)
      setActive(id)
      setNotFound(false)
    } else {
      window.history.pushState({}, '', '/')
      setActive(null)
      setNotFound(false)
    }
  }, [])

  useEffect(() => {
    const syncRoute = () => {
      setActive(gameFromLocation())
      setNotFound(!isKnownLocation())
    }
    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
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
      villageTrackRef.current = 0
      audio.src = VILLAGE_MUSIC[0]
      audio.volume = 0.48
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
    const audio = active ? gameAudioRef.current : audioRef.current
    if (!audio) return
    if (audio.paused) {
      try {
        await audio.play()
        setMusicOn(true)
        if (active) resumeVillageMusicRef.current = true
      } catch {
        setMusicOn(false)
      }
    } else {
      audio.pause()
      setMusicOn(false)
      resumeVillageMusicRef.current = false
    }
  }, [active])

  const playHurryUp = useCallback(() => {
    const audio = gameAudioRef.current
    const hurryTrack = active ? HURRY_UP_MUSIC[active] : null
    if (!audio || !hurryTrack || audio.paused || hurryUpPlayedRef.current) return
    hurryUpPlayedRef.current = true
    audio.pause()
    audio.src = hurryTrack
    audio.loop = false
    audio.currentTime = 0
    audio.onended = () => {
      if (gameAudioRef.current !== audio || !active) return
      audio.onended = null
      audio.src = GAME_MUSIC[active] || GAME_MUSIC.tree
      audio.loop = true
      audio.currentTime = 0
      audio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
    }
    audio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
  }, [active])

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
      onEnter: (id) => openGame(id),
      onWorldChange: setWorldName,
    })
    worldRef.current = world
    return () => {
      world.dispose()
      worldRef.current = null
    }
  }, [openGame])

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
    const villageAudio = audioRef.current
    const gameAudio = gameAudioRef.current
    if (active) {
      hurryUpPlayedRef.current = false
      if (gameAudio) { gameAudio.onended = null; gameAudio.loop = true }
      const shouldPlay = Boolean(villageAudio && !villageAudio.paused)
      resumeVillageMusicRef.current = shouldPlay
      if (villageAudio && !villageAudio.paused) villageAudio.pause()

      if (gameAudio) {
        gameAudio.pause()
        if (active === 'jamband') {
          gameAudio.removeAttribute('src')
          gameAudio.load()
          setMusicOn(false)
        } else if (active === 'codeboogie') {
          // Code Boogie owns its own stage idle and dance tracks.
          // Do not start the global station soundtrack over those tracks.
          gameAudio.removeAttribute('src')
          gameAudio.load()
          setMusicOn(false)
        } else if (shouldPlay) {
          gameAudio.src = GAME_MUSIC[active] || GAME_MUSIC.tree
          gameAudio.volume = 0.58
          gameAudio.currentTime = 0
          gameAudio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
        } else {
          setMusicOn(false)
        }
      }
      return
    }

    if (gameAudio && !gameAudio.paused) gameAudio.pause()
    if (resumeVillageMusicRef.current && started && villageAudio) {
      resumeVillageMusicRef.current = false
      villageAudio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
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
    openGame(null)
  }, [openGame])

  const game = active ? GAMES[active] : null

  return (
    <>
      <audio ref={audioRef} src={VILLAGE_MUSIC[0]} preload="auto" volume="0.48" onEnded={() => {
        const audio = audioRef.current
        if (!audio || !started || active) return
        villageTrackRef.current = (villageTrackRef.current + 1) % VILLAGE_MUSIC.length
        audio.src = VILLAGE_MUSIC[villageTrackRef.current]
        audio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
      }} />
      <audio ref={gameAudioRef} loop preload="auto" />
      <div className="world" ref={mountRef} />
      {notFound && (
        <div className="welcome-screen">
          <div className="welcome-content">
            <div className="welcome-kicker">NORTH POLE DELIVERY SERVICE</div>
            <div className="welcome-emblem">404</div>
            <h1>This snowy path ends here</h1>
            <p>That page doesn't exist, but the village is still waiting.</p>
            <button className="start-adventure" onClick={() => openGame(null)}>
              <span className="start-icon">⌂</span>
              Back to the village
            </button>
          </div>
        </div>
      )}
      {!notFound && !started && (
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
      {!notFound && started && (
        <Hud
          stars={stars}
          prompt={prompt}
          onEnter={openGame}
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
          onClose={() => openGame(null)}
          onFinish={finish}
          onHurryUp={playHurryUp}
        />
      )}
    </>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { World } from './world/World'
import Hud from './components/Hud'
import DecorateTree from './games/DecorateTree'
import SleighRun from './games/SleighRun'
import SnowballToss from './games/SnowballToss'
import GiftMatch from './games/GiftMatch'
import BuildASnowman from './games/BuildASnowman'
import { addStars, loadStars } from './lib/storage'

const MUSIC_URL = 'https://projects.rohansweb.co.uk/viacheslavstarostin-we-wish-you-a-merry-christmas-444573.mp3'

const GAMES = {
  tree: { Component: DecorateTree },
  sleigh: { Component: SleighRun },
  snowball: { Component: SnowballToss },
  match: { Component: GiftMatch },
  snowman: { Component: BuildASnowman },
}

export default function App() {
  const mountRef = useRef(null)
  const worldRef = useRef(null)
  const audioRef = useRef(null)
  const [prompt, setPrompt] = useState(null)
  const [active, setActive] = useState(null)
  const [stars, setStars] = useState(0)
  const [toast, setToast] = useState(null)
  const [worldName, setWorldName] = useState('Snow Village')
  const [musicOn, setMusicOn] = useState(false)
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement))

  useEffect(() => {
    setStars(loadStars())
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = 0.3
    audio.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
  }, [])

  useEffect(() => {
    const updateFullscreen = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', updateFullscreen)
    return () => document.removeEventListener('fullscreenchange', updateFullscreen)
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
    worldRef.current?.setPaused(Boolean(active))
    if (active) setPrompt(null)
  }, [active])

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
      <Hud
        stars={stars}
        prompt={prompt}
        onEnter={setActive}
        worldRef={worldRef}
        worldName={worldName}
        musicOn={musicOn}
        onToggleMusic={toggleMusic}
        fullscreen={fullscreen}
        onToggleFullscreen={toggleFullscreen}
      />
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

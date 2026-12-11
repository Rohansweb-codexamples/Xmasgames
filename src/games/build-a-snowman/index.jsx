import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Stage, makeSky, makeSnow } from '../../three/helpers'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const DECOR = [
  { id: 'hat', label: 'Hat', emoji: '🎩' },
  { id: 'scarf', label: 'Scarf', emoji: '🧣' },
  { id: 'nose', label: 'Nose', emoji: '🥕' },
  { id: 'eyes', label: 'Eyes', emoji: '👀' },
  { id: 'arms', label: 'Arms', emoji: '🌿' },
  { id: 'buttons', label: 'Buttons', emoji: '⚫' },
]

export default function BuildASnowman({ onClose, onFinish }) {
  const mountRef = useRef(null)
  const meshesRef = useRef(null)
  const spinRef = useRef({ dir: 0 })
  const [parts, setParts] = useState([])
  const [result, setResult] = useState(null)

  const balls = parts.filter((p) => p === 'ball').length
  const ready = balls >= 3
  const has = (id) => parts.includes(id)

  useEffect(() => {
    const stage = new Stage(mountRef.current, {
      fov: 46,
      position: [0, 2.9, 8.6],
      lookAt: [0, 1.7, 0],
    })
    const { scene, camera, renderer } = stage
    scene.background = makeSky('#050b1e', '#3d6bb8')
    scene.fog = new THREE.Fog(0x2b4f8c, 22, 48)

    scene.add(new THREE.HemisphereLight(0xd6e6ff, 0xffffff, 1.1))
    const key = new THREE.DirectionalLight(0xfff0d0, 1.5)
    key.position.set(7, 15, 9)
    scene.add(key)
    const warm = new THREE.PointLight(0xffb35c, 22, 22)
    warm.position.set(3, 5, 5)
    scene.add(warm)

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(17, 60),
      new THREE.MeshStandardMaterial({ color: 0xeaf3ff, roughness: 0.95 }),
    )
    ground.rotation.x = -Math.PI / 2
    scene.add(ground)

    const snow = makeSnow({ count: 420, area: 22, height: 15, size: 0.14 })
    scene.add(snow.points)

    const root = new THREE.Group()
    scene.add(root)

    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.85 })
    const meshes = {}

    const ball = (radius, y, name) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 18), snowMat)
      m.position.y = y
      meshes[name] = m
      root.add(m)
    }
    ball(0.82, 0.82, 'ball0')
    ball(0.58, 1.78, 'ball1')
    ball(0.42, 2.48, 'ball2')

    const eyes = new THREE.Group()
    eyes.position.set(0, 2.56, 0.36)
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x14161f }),
      )
      eye.position.set(sx * 0.14, 0, 0)
      eyes.add(eye)
    }
    meshes.eyes = eyes
    root.add(eyes)

    const nose = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.36, 10),
      new THREE.MeshStandardMaterial({ color: 0xff8c1a, roughness: 0.6 }),
    )
    nose.rotation.x = Math.PI / 2
    nose.position.set(0, 2.46, 0.46)
    meshes.nose = nose
    root.add(nose)

    const hat = new THREE.Group()
    hat.position.set(0, 2.86, 0)
    const hatTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.32, 16),
      new THREE.MeshStandardMaterial({ color: 0x22283c }),
    )
    hatTop.position.y = 0.08
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 0.07, 18),
      new THREE.MeshStandardMaterial({ color: 0x22283c }),
    )
    brim.position.y = -0.09
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.245, 0.245, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0xe63946 }),
    )
    band.position.y = -0.04
    hat.add(hatTop, brim, band)
    meshes.hat = hat
    root.add(hat)

    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.35, 0.1, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.8 }),
    )
    scarf.rotation.x = Math.PI / 2
    scarf.position.y = 2.16
    meshes.scarf = scarf
    root.add(scarf)

    const arms = new THREE.Group()
    arms.position.set(0, 1.85, 0)
    const stickMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 })
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.8, 6), stickMat)
      arm.position.set(sx * 0.62, 0, 0)
      arm.rotation.z = sx * 1.05
      arms.add(arm)
    }
    meshes.arms = arms
    root.add(arms)

    const buttons = new THREE.Group()
    buttons.position.set(0, 1.6, 0.5)
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 8),
        new THREE.MeshStandardMaterial({ color: 0x1b1f2e }),
      )
      b.position.set(0, i * 0.22, i * 0.04)
      buttons.add(b)
    }
    meshes.buttons = buttons
    root.add(buttons)

    Object.values(meshes).forEach((m) => {
      m.visible = false
    })

    meshesRef.current = meshes

    const fit = () => {
      const a = Math.max(camera.aspect || 1, 0.35)
      const need = 3.6 / (2 * Math.tan(THREE.MathUtils.degToRad(23)) * a)
      const z = Math.min(15, Math.max(8.6, need))
      camera.position.set(0, 2.9 * (z / 8.6), z)
      camera.lookAt(0, 1.7, 0)
    }
    fit()

    const el = renderer.domElement
    let down = null
    let moved = 0
    const onDown = (e) => {
      down = { x: e.clientX }
      moved = 0
    }
    const onMove = (e) => {
      if (!down) return
      const dx = e.clientX - down.x
      moved += Math.abs(dx)
      root.rotation.y += dx * 0.012
      down = { x: e.clientX }
    }
    const onUp = () => {
      down = null
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    let raf = 0
    let t = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(stage.clock.getDelta(), 0.05)
      t += dt
      fit()
      const spin = spinRef.current
      if (spin.dir) root.rotation.y += spin.dir * 1.8 * dt
      else if (!down) root.rotation.y += dt * 0.14
      for (const m of Object.values(meshes)) {
        if (m.userData.grow && m.visible) {
          const s = m.scale.x + (1 - m.scale.x) * Math.min(1, dt * 12)
          m.scale.setScalar(s)
          if (s > 0.98) {
            m.scale.setScalar(1)
            m.userData.grow = false
          }
        }
      }
      snow.update(dt)
      stage.render()
    }
    loop()

    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      meshesRef.current = null
      stage.dispose()
    }
  }, [])

  useEffect(() => {
    const meshes = meshesRef.current
    if (!meshes) return
    let ballCount = 0
    for (const [key, mesh] of Object.entries(meshes)) {
      let on
      if (key.startsWith('ball')) {
        on = ballCount < balls
        ballCount += 1
      } else {
        on = has(key)
      }
      if (on && !mesh.visible) {
        mesh.visible = true
        mesh.scale.setScalar(0.05)
        mesh.userData.grow = true
      } else if (!on && mesh.visible) {
        mesh.visible = false
        mesh.userData.grow = false
        mesh.scale.setScalar(1)
      }
    }
  }, [parts, balls])

  const add = (id) => setParts((p) => [...p, id])
  const undo = () => setParts((p) => p.slice(0, -1))
  const restart = () => {
    setParts([])
    setResult(null)
  }

  const spin = (dir, active) => {
    spinRef.current.dir = active ? dir : 0
  }
  const hold = (dir) => ({
    onPointerDown: (e) => {
      e.preventDefault()
      spin(dir, true)
    },
    onPointerUp: () => spin(dir, false),
    onPointerLeave: () => spin(dir, false),
    onPointerCancel: () => spin(dir, false),
  })

  return (
    <GameShell
      title="Build a Snowman"
      emoji="☃️"
      onClose={onClose}
      badge={<span className="chip">☃️ {parts.length} parts</span>}
    >
      <div className="stage" ref={mountRef} />
      <button className="edge-btn left" aria-label="Turn left" {...hold(-1)}>
        ◀
      </button>
      <button className="edge-btn right" aria-label="Turn right" {...hold(1)}>
        ▶
      </button>
      <div className="stage-hint">
        {ready ? 'Add a hat, scarf, nose, eyes, arms or buttons' : 'Roll three snowballs to start your snowman'}
      </div>

      <div className="palette-bar">
        <div className="palette-group">
          <button className="pill" onClick={() => add('ball')} disabled={ready}>
            <span>⚪</span> Snowball {balls}/3
          </button>
          {DECOR.map((d) => (
            <button
              key={d.id}
              className={`pill ${has(d.id) ? 'on' : ''}`}
              onClick={() => add(d.id)}
              disabled={!ready || has(d.id)}
            >
              <span>{d.emoji}</span> {d.label}
            </button>
          ))}
        </div>
        <div className="palette-group right">
          <button className="btn ghost small" onClick={undo} disabled={!parts.length}>
            Undo
          </button>
          <button
            className="btn primary small"
            onClick={() => setResult({ stars: Math.min(9, parts.length) })}
            disabled={!ready}
          >
            Finish
          </button>
        </div>
      </div>

      {result && (
        <ResultCard
          emoji="☃️"
          title="Your snowman is perfect!"
          subtitle={`Built with ${parts.length} parts.`}
          stars={result.stars}
          onReplay={restart}
          onDone={() => onFinish(result.stars)}
        />
      )}
    </GameShell>
  )
}

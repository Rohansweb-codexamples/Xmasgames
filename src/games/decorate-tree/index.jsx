import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Stage, makeSky, makeSnow, makeStarSprite } from '../../three/helpers'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const COLORS = ['#e63946', '#ffc857', '#4aa8ff', '#ff8fb1', '#7ee081', '#ffffff']
const SHAPES = [
  { id: 'bauble', label: 'Bauble', emoji: '🔴' },
  { id: 'star', label: 'Star', emoji: '⭐' },
  { id: 'candy', label: 'Candy', emoji: '🍬' },
]
const STORE_KEY = 'xmas.tree.v1'

export default function DecorateTree({ onClose, onFinish }) {
  const mountRef = useRef(null)
  const apiRef = useRef(null)
  const spinRef = useRef({ dir: 0 })
  const styleRef = useRef({ shape: 'bauble', color: COLORS[0] })
  const [shape, setShape] = useState('bauble')
  const [color, setColor] = useState(COLORS[0])
  const [count, setCount] = useState(0)
  const [result, setResult] = useState(null)

  useEffect(() => {
    styleRef.current = { shape, color }
  }, [shape, color])

  useEffect(() => {
    const stage = new Stage(mountRef.current, {
      fov: 46,
      position: [0, 3.5, 9.6],
      lookAt: [0, 2.7, 0],
    })
    const { scene, camera, renderer } = stage
    scene.background = makeSky('#050b1e', '#3d6bb8')
    scene.fog = new THREE.Fog(0x2b4f8c, 22, 48)

    scene.add(new THREE.HemisphereLight(0xd6e6ff, 0xffffff, 1.1))
    const key = new THREE.DirectionalLight(0xfff0d0, 1.5)
    key.position.set(7, 15, 9)
    scene.add(key)
    const warm = new THREE.PointLight(0xffb35c, 24, 22)
    warm.position.set(3.5, 5, 4.5)
    scene.add(warm)

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(17, 60),
      new THREE.MeshStandardMaterial({ color: 0xeaf3ff, roughness: 0.95 }),
    )
    ground.rotation.x = -Math.PI / 2
    scene.add(ground)

    const snow = makeSnow({ count: 420, area: 22, height: 15, size: 0.14 })
    scene.add(snow.points)

    // ---- tree ----
    const tree = new THREE.Group()
    scene.add(tree)

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.44, 1.1, 12),
      new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.9 }),
    )
    trunk.position.y = 0.55
    tree.add(trunk)

    const tiers = [
      { base: 0.9, r: 2.3, h: 2.4 },
      { base: 1.9, r: 1.75, h: 2.0 },
      { base: 2.9, r: 1.2, h: 1.6 },
      { base: 3.8, r: 0.7, h: 1.4 },
    ]
    const greenMat = new THREE.MeshStandardMaterial({ color: 0x1c6b46, roughness: 0.85 })
    const treeMeshes = []
    for (const t of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 24), greenMat)
      cone.position.y = t.base + t.h / 2
      tree.add(cone)
      treeMeshes.push(cone)
      const snowRing = new THREE.Mesh(
        new THREE.ConeGeometry(t.r * 0.99, t.h * 0.13, 24),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }),
      )
      snowRing.position.y = t.base + t.h * 0.055
      tree.add(snowRing)
    }

    const radiusAt = (y) => {
      let r = 0
      for (const t of tiers) {
        if (y < t.base || y > t.base + t.h) continue
        r = Math.max(r, t.r * (1 - (y - t.base) / t.h))
      }
      return r
    }

    // string lights spiralling up the tree
    const bulbColors = [0xff4d4d, 0xffd45c, 0x6be3ff, 0x9dff6b, 0xff8fd1]
    const bulbGeo = new THREE.SphereGeometry(0.07, 8, 6)
    const bulbs = []
    for (let i = 0; i < 78; i++) {
      const k = i / 78
      const y = 1.15 + k * 3.75
      const angle = k * Math.PI * 2 * 5.5
      const r = Math.max(0.12, radiusAt(y)) + 0.03
      const c = bulbColors[i % bulbColors.length]
      const bulb = new THREE.Mesh(
        bulbGeo,
        new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5, roughness: 0.4 }),
      )
      bulb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r)
      bulb.userData.phase = i * 0.7
      tree.add(bulb)
      bulbs.push(bulb)
    }

    const candyCanvas = document.createElement('canvas')
    candyCanvas.width = candyCanvas.height = 64
    const cc = candyCanvas.getContext('2d')
    cc.fillStyle = '#ffffff'
    cc.fillRect(0, 0, 64, 64)
    cc.strokeStyle = '#e63946'
    cc.lineWidth = 13
    for (let i = -64; i < 128; i += 26) {
      cc.beginPath()
      cc.moveTo(i, 0)
      cc.lineTo(i + 64, 64)
      cc.stroke()
    }
    const candyTex = new THREE.CanvasTexture(candyCanvas)
    candyTex.colorSpace = THREE.SRGBColorSpace
    const candyMat = new THREE.MeshStandardMaterial({ map: candyTex, roughness: 0.5 })

    const ornaments = []
    const persist = () => {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(ornaments.map((o) => o.data)))
      } catch {
        /* ignore */
      }
      setCount(ornaments.length)
      window.dispatchEvent(new Event('xmas-tree-updated'))
    }

    const buildOrnament = (data) => {
      if (data.s === 'topper') {
        const mesh = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.32),
          new THREE.MeshStandardMaterial({
            color: 0xffd45c,
            emissive: 0xffa726,
            emissiveIntensity: 1.2,
            metalness: 0.7,
            roughness: 0.25,
          }),
        )
        const glow = makeStarSprite('#ffd45c', 2.8)
        mesh.add(glow)
        return mesh
      }
      if (data.s === 'star') {
        return new THREE.Mesh(
          new THREE.OctahedronGeometry(0.2),
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(data.c),
            emissive: new THREE.Color(data.c),
            emissiveIntensity: 0.35,
            metalness: 0.7,
            roughness: 0.3,
          }),
        )
      }
      if (data.s === 'candy') {
        return new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.46, 10), candyMat)
      }
      return new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 16, 12),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(data.c),
          metalness: 0.55,
          roughness: 0.22,
        }),
      )
    }

    const addOrnament = (data) => {
      const mesh = buildOrnament(data)
      mesh.position.set(data.p[0], data.p[1], data.p[2])
      mesh.userData.phase = Math.random() * 6.28
      tree.add(mesh)
      ornaments.push({ mesh, data })
      return mesh
    }

    try {
      const stored = JSON.parse(localStorage.getItem(STORE_KEY) || '[]')
      if (Array.isArray(stored)) {
        stored.forEach((d) => {
          if (d && Array.isArray(d.p) && d.p.length === 3) addOrnament(d)
        })
      }
    } catch {
      /* ignore */
    }
    setCount(ornaments.length)

    const undo = () => {
      const last = ornaments.pop()
      if (!last) return
      tree.remove(last.mesh)
      last.mesh.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        if (o.material && o.material !== candyMat) o.material.dispose()
      })
      persist()
    }

    const topper = () => {
      if (ornaments.some((o) => o.data.s === 'topper')) return
      addOrnament({ s: 'topper', c: '#ffd45c', p: [0, 5.36, 0] })
      persist()
    }

    apiRef.current = { undo, topper }

    // ---- input ----
    const el = renderer.domElement
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    let down = null
    let moved = 0
    let spinning = false

    const placeAt = (clientX, clientY) => {
      const rect = el.getBoundingClientRect()
      ndc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      )
      raycaster.setFromCamera(ndc, camera)
      const hits = raycaster.intersectObjects(treeMeshes, false)
      if (!hits.length) return
      tree.updateMatrixWorld()
      const local = tree.worldToLocal(hits[0].point.clone())
      const y = Math.min(5.05, Math.max(1.15, local.y))
      const hitRadius = Math.hypot(local.x, local.z)
      let radius = 0
      let bestDiff = Infinity
      for (const tier of tiers) {
        if (y < tier.base || y > tier.base + tier.h) continue
        const r = tier.r * (1 - (y - tier.base) / tier.h)
        const diff = Math.abs(r - hitRadius)
        if (diff < bestDiff) {
          bestDiff = diff
          radius = r
        }
      }
      if (!radius) radius = Math.max(0.2, hitRadius)
      radius += 0.11
      const angle = Math.atan2(local.z, local.x)
      const style = styleRef.current
      const mesh = addOrnament({
        s: style.shape,
        c: style.color,
        p: [Math.cos(angle) * radius, y, Math.sin(angle) * radius],
      })
      mesh.scale.setScalar(0.2)
      mesh.userData.pop = 0
      persist()
    }

    const onDown = (e) => {
      down = { x: e.clientX, y: e.clientY }
      moved = 0
      spinning = true
    }
    const onMove = (e) => {
      if (!down) return
      const dx = e.clientX - down.x
      moved += Math.abs(dx)
      if (spinning) tree.rotation.y += dx * 0.01
      down = { x: e.clientX, y: e.clientY }
    }
    const onUp = (e) => {
      if (down && moved < 8) placeAt(e.clientX, e.clientY)
      down = null
      spinning = false
    }

    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)

    const fit = () => {
      const a = Math.max(camera.aspect || 1, 0.35)
      const need = 6.4 / (2 * Math.tan(THREE.MathUtils.degToRad(23)) * a)
      const z = Math.min(17, Math.max(9.6, need))
      camera.position.set(0, 3.5 * (z / 9.6), z)
      camera.lookAt(0, 2.7, 0)
    }
    fit()

    let raf = 0
    let t = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(stage.clock.getDelta(), 0.05)
      t += dt
      fit()
      const spin = spinRef.current
      if (spin.dir) tree.rotation.y += spin.dir * 1.7 * dt
      else if (!down) tree.rotation.y += dt * 0.14
      for (const bulb of bulbs) {
        bulb.material.emissiveIntensity = 1.1 + Math.sin(t * 3 + bulb.userData.phase) * 0.7
      }
      for (const o of ornaments) {
        const phase = o.mesh.userData.phase || 0
        const target = 1 + Math.sin(t * 2 + phase) * 0.05
        o.mesh.scale.setScalar(o.mesh.scale.x + (target - o.mesh.scale.x) * Math.min(1, dt * 8))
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
      apiRef.current = null
      stage.dispose()
    }
  }, [])

  return (
    <GameShell
      title="Decorate the Tree"
      emoji="🎄"
      onClose={onClose}
      badge={<span className="chip">🎄 {count} ornaments</span>}
    >
      <div className="stage" ref={mountRef} />
      <button
        className="edge-btn left"
        aria-label="Turn tree left"
        onPointerDown={(e) => {
          e.preventDefault()
          spinRef.current.dir = -1
        }}
        onPointerUp={() => (spinRef.current.dir = 0)}
        onPointerLeave={() => (spinRef.current.dir = 0)}
        onPointerCancel={() => (spinRef.current.dir = 0)}
      >
        ◀
      </button>
      <button
        className="edge-btn right"
        aria-label="Turn tree right"
        onPointerDown={(e) => {
          e.preventDefault()
          spinRef.current.dir = 1
        }}
        onPointerUp={() => (spinRef.current.dir = 0)}
        onPointerLeave={() => (spinRef.current.dir = 0)}
        onPointerCancel={() => (spinRef.current.dir = 0)}
      >
        ▶
      </button>
      <div className="stage-hint">Tap the tree to hang an ornament · drag or use ◀ ▶ to spin it</div>

      <div className="palette-bar">
        <div className="palette-group">
          {SHAPES.map((s) => (
            <button
              key={s.id}
              className={`pill ${shape === s.id ? 'on' : ''}`}
              onClick={() => setShape(s.id)}
            >
              <span>{s.emoji}</span>
              {s.label}
            </button>
          ))}
        </div>
        <div className="palette-group">
          {COLORS.map((c) => (
            <button
              key={c}
              className={`swatch ${color === c ? 'on' : ''}`}
              style={{ background: c }}
              onClick={() => setColor(c)}
              aria-label={`Colour ${c}`}
            />
          ))}
        </div>
        <div className="palette-group right">
          <button className="btn ghost small" onClick={() => apiRef.current?.undo()}>
            Undo
          </button>
          <button className="btn ghost small" onClick={() => apiRef.current?.topper()}>
            ⭐ Topper
          </button>
          <button
            className="btn primary small"
            onClick={() => setResult({ stars: Math.min(20, count) })}
          >
            Finish
          </button>
        </div>
      </div>

      {result && (
        <ResultCard
          emoji="🎄"
          title="What a beautiful tree!"
          subtitle={`You hung ${count} ornaments.`}
          stars={result.stars}
          onDone={() => onFinish(result.stars)}
        />
      )}
    </GameShell>
  )
}

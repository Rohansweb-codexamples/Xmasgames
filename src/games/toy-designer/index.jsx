import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Stage, makeSky, makeSnow } from '../../three/helpers'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const TOYS = [
  { id: 'robot', label: 'Robot', icon: '🤖' },
  { id: 'teddy', label: 'Teddy', icon: '🧸' },
  { id: 'rocket', label: 'Rocket', icon: '🚀' },
]
const COLORS = [
  { id: 'red', label: 'Ruby', color: 0xe64b55 },
  { id: 'blue', label: 'Ice blue', color: 0x54b9e9 },
  { id: 'green', label: 'Evergreen', color: 0x36a879 },
  { id: 'purple', label: 'Violet', color: 0x9b75dc },
  { id: 'gold', label: 'Gold', color: 0xf2bd48 },
  { id: 'pink', label: 'Candy pink', color: 0xf28ab7 },
]
const EXTRAS = [
  { id: 'star', label: 'Star', icon: '⭐' },
  { id: 'bow', label: 'Bow', icon: '🎀' },
  { id: 'wheels', label: 'Wheels', icon: '🛞' },
  { id: 'none', label: 'No extra', icon: '—' },
]

function buildToy(type, color, extra) {
  const group = new THREE.Group()
  const main = new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.12 })
  const light = new THREE.MeshStandardMaterial({ color: 0xffe6a3, emissive: 0x6b4210, emissiveIntensity: 0.35 })
  const dark = new THREE.MeshStandardMaterial({ color: 0x26334c, roughness: 0.55 })
  const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 })
  const add = (geometry, material, x, y, z, scale) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    if (scale) mesh.scale.set(...scale)
    group.add(mesh)
    return mesh
  }

  if (type === 'robot') {
    add(new THREE.BoxGeometry(1.45, 1.25, 0.85), main, 0, 1.45, 0)
    add(new THREE.BoxGeometry(1.05, 0.72, 0.72), main, 0, 2.55, 0)
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 12), light, 0, 3.15, 0)
    for (const x of [-0.25, 0.25]) add(new THREE.SphereGeometry(0.1, 12, 10), light, x, 2.62, 0.38)
    add(new THREE.BoxGeometry(0.5, 0.09, 0.08), dark, 0, 2.35, 0.39)
    for (const x of [-0.95, 0.95]) {
      add(new THREE.CylinderGeometry(0.17, 0.17, 0.95, 12), main, x, 1.42, 0)
      add(new THREE.SphereGeometry(0.2, 12, 10), light, x, 0.9, 0)
    }
    for (const x of [-0.42, 0.42]) {
      add(new THREE.CylinderGeometry(0.2, 0.2, 0.85, 12), main, x, 0.48, 0)
      add(new THREE.BoxGeometry(0.5, 0.2, 0.7), dark, x, 0.08, 0)
    }
  } else if (type === 'teddy') {
    add(new THREE.SphereGeometry(0.82, 24, 18), main, 0, 1.15, 0)
    add(new THREE.SphereGeometry(0.57, 24, 18), main, 0, 2.12, 0.02)
    for (const x of [-0.48, 0.48]) add(new THREE.SphereGeometry(0.27, 18, 14), main, x, 2.55, 0)
    for (const x of [-0.2, 0.2]) add(new THREE.SphereGeometry(0.07, 12, 10), dark, x, 2.2, 0.49)
    add(new THREE.SphereGeometry(0.13, 12, 10), dark, 0, 1.98, 0.53)
    for (const x of [-0.92, 0.92]) add(new THREE.SphereGeometry(0.32, 18, 14), main, x, 1.45, 0)
    for (const x of [-0.42, 0.42]) add(new THREE.SphereGeometry(0.38, 18, 14), main, x, 0.43, 0)
    add(new THREE.SphereGeometry(0.28, 18, 14), white, 0, 1.0, 0.67, [1.1, 0.7, 0.3])
  } else {
    const body = add(new THREE.ConeGeometry(0.78, 2.5, 18), main, 0, 1.65, 0)
    body.rotation.z = Math.PI
    add(new THREE.SphereGeometry(0.78, 18, 14), main, 0, 0.42, 0)
    add(new THREE.ConeGeometry(0.48, 0.8, 18), light, 0, 3.28, 0)
    for (const x of [-0.62, 0.62]) {
      const fin = add(new THREE.BoxGeometry(0.72, 0.16, 0.62), main, x, 0.8, 0)
      fin.rotation.z = x < 0 ? -0.28 : 0.28
    }
    add(new THREE.CylinderGeometry(0.27, 0.27, 0.35, 18), light, 0, 0.05, 0)
  }

  if (extra === 'star') {
    add(new THREE.OctahedronGeometry(0.38), light, 0, type === 'rocket' ? 3.9 : 3.35, 0)
  } else if (extra === 'bow') {
    for (const x of [-0.22, 0.22]) {
      const loop = add(new THREE.TorusGeometry(0.2, 0.07, 8, 16), light, x, type === 'teddy' ? 2.82 : 3.05, 0.12)
      loop.scale.set(1, 0.75, 0.55)
    }
    add(new THREE.SphereGeometry(0.11, 12, 10), light, 0, type === 'teddy' ? 2.82 : 3.05, 0.2)
  } else if (extra === 'wheels') {
    for (const x of [-0.7, 0.7]) {
      const wheel = add(new THREE.TorusGeometry(0.28, 0.09, 10, 20), dark, x, 0.2, 0.42)
      wheel.rotation.y = Math.PI / 2
    }
  }
  group.traverse((o) => { if (o.isMesh) o.castShadow = true })
  return group
}

export default function ToyDesigner({ onClose, onFinish }) {
  const mountRef = useRef(null)
  const toyRef = useRef(null)
  const [type, setType] = useState('robot')
  const [colorId, setColorId] = useState('red')
  const [extra, setExtra] = useState('star')
  const [result, setResult] = useState(null)
  const selectedColor = COLORS.find((c) => c.id === colorId) || COLORS[0]

  useEffect(() => {
    const stage = new Stage(mountRef.current, { fov: 42, position: [0, 3.4, 9], lookAt: [0, 1.8, 0] })
    const { scene } = stage
    scene.background = makeSky('#101a39', '#547eb0')
    scene.add(new THREE.HemisphereLight(0xdceaff, 0x38415d, 1.35))
    const key = new THREE.DirectionalLight(0xffe8c4, 2)
    key.position.set(5, 9, 7)
    scene.add(key)
    const fill = new THREE.PointLight(0x82caff, 18, 18)
    fill.position.set(-4, 4, 4)
    scene.add(fill)
    const floor = new THREE.Mesh(new THREE.CircleGeometry(10, 48), new THREE.MeshStandardMaterial({ color: 0xdcecff, roughness: 0.9 }))
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.04
    scene.add(floor)
    const snow = makeSnow({ count: 260, area: 18, height: 12, size: 0.12 })
    scene.add(snow.points)
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.7, 0.24, 48), new THREE.MeshStandardMaterial({ color: 0x253c63, metalness: 0.55, roughness: 0.35 }))
    pedestal.position.y = 0.02
    scene.add(pedestal)
    let raf = 0
    let current = null
    let t = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(stage.clock.getDelta(), 0.05)
      t += dt
      if (current) {
        current.rotation.y += dt * 0.42
        current.position.y = 0.18 + Math.sin(t * 1.5) * 0.06
      }
      snow.update(dt)
      stage.render()
    }
    toyRef.current = { scene, setToy: (next) => {
      if (current) {
        scene.remove(current)
        current.traverse((o) => {
          if (o.geometry) o.geometry.dispose()
          if (o.material) {
            if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose())
            else o.material.dispose()
          }
        })
      }
      current = buildToy(next.type, next.color, next.extra)
      current.position.y = 0.18
      scene.add(current)
    } }
    loop()
    return () => {
      cancelAnimationFrame(raf)
      toyRef.current = null
      stage.dispose()
    }
  }, [])

  useEffect(() => {
    toyRef.current?.setToy({ type, color: selectedColor.color, extra })
  }, [type, selectedColor.color, extra])

  return (
    <GameShell title="Toy Designer" emoji="🧸" onClose={onClose}
      badge={<span className="chip">✨ Create your own toy</span>}>
      <div className="toy-designer">
        <div className="toy-preview" ref={mountRef}>
          <div className="toy-preview-label">YOUR TOY • 3D PREVIEW</div>
        </div>
        <div className="toy-controls">
          <section className="toy-control-section">
            <h3>Choose a toy</h3>
            <div className="toy-choice-row">
              {TOYS.map((item) => <button key={item.id} className={'toy-choice' + (type === item.id ? ' selected' : '')} onClick={() => setType(item.id)}>
                <span>{item.icon}</span>{item.label}
              </button>)}
            </div>
          </section>
          <section className="toy-control-section">
            <h3>Pick a colour</h3>
            <div className="toy-colours">
              {COLORS.map((c) => <button key={c.id} className={'toy-colour' + (colorId === c.id ? ' selected' : '')} style={{ '--toy-colour': '#' + c.color.toString(16).padStart(6, '0') }} onClick={() => setColorId(c.id)} aria-label={c.label} title={c.label} />)}
            </div>
            <p className="toy-selected-colour">{selectedColor.label}</p>
          </section>
          <section className="toy-control-section">
            <h3>Add a finishing touch</h3>
            <div className="toy-choice-row extras">
              {EXTRAS.map((item) => <button key={item.id} className={'toy-choice extra-choice' + (extra === item.id ? ' selected' : '')} onClick={() => setExtra(item.id)}>
                <span>{item.icon}</span>{item.label}
              </button>)}
            </div>
          </section>
          <button className="btn primary toy-finish" onClick={() => setResult({ stars: 5 })}>Finish my toy</button>
        </div>
      </div>
      {result && <ResultCard emoji="🧸" title="Toy completed!" subtitle={'Your ' + TOYS.find((t) => t.id === type).label.toLowerCase() + ' is ready for Santa’s workshop.'} stars={result.stars} onReplay={() => setResult(null)} onDone={() => onFinish(result.stars)} />}
    </GameShell>
  )
}

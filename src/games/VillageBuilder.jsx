import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Stage, makeSky, makeSnow } from '../three/helpers'
import GameShell from '../components/GameShell'

const TOOLS = [
  ['Path', 'path', 'Draw a route for your villagers'],
  ['House', 'house', 'Place a cosy cottage'],
  ['Santa', 'santa', 'Santa Claus'],
  ['Elf', 'elf', 'A walking village elf'],
  ['Reindeer', 'deer', 'A four-legged reindeer'],
  ['Dog', 'dog', 'A little four-legged dog'],
  ['Tree', 'tree', 'A decorated fir tree'],
  ['Snowman', 'snowman', 'A snowy friend'],
  ['Lamp', 'lamp', 'A warm street lamp'],
]
const mat = (colour, roughness = .82, extra = {}) => new THREE.MeshStandardMaterial({ color: colour, roughness, ...extra })
const sphere = new THREE.SphereGeometry(1, 20, 14)
function part(group, geometry, colour, pos, scale = [1, 1, 1], materialOptions = {}) {
  const mesh = new THREE.Mesh(geometry, mat(colour, .78, materialOptions))
  mesh.position.set(...pos)
  mesh.scale.set(...scale)
  mesh.castShadow = true
  mesh.receiveShadow = true
  group.add(mesh)
  return mesh
}
function limb(group, colour, from, to, radius = .11) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to)
  const direction = new THREE.Vector3().subVectors(b, a)
  const mesh = part(group, new THREE.CylinderGeometry(radius * .82, radius, direction.length(), 10), colour, [0, 0, 0])
  mesh.position.copy(a).add(b).multiplyScalar(.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
  return mesh
}
function makeHouse() {
  const g = new THREE.Group()
  part(g, new THREE.BoxGeometry(3.2, 2.25, 2.8), '#ead0ae', [0, 1.18, 0])
  const roof = part(g, new THREE.ConeGeometry(2.45, 1.65, 4), '#8f3541', [0, 3.05, 0])
  roof.rotation.y = Math.PI / 4
  part(g, new THREE.BoxGeometry(.7, 1.25, .12), '#68402d', [0, .65, 1.43])
  for (const x of [-1, 1]) {
    part(g, new THREE.BoxGeometry(.58, .62, .12), '#ffd777', [x, 1.55, 1.44], [1, 1, .2], { emissive: '#9b5c13', emissiveIntensity: .25 })
    part(g, new THREE.BoxGeometry(.07, .7, .08), '#805638', [x, 1.55, 1.52])
    part(g, new THREE.BoxGeometry(.65, .07, .08), '#805638', [x, 1.55, 1.52])
  }
  part(g, new THREE.BoxGeometry(3.35, .16, 2.95), '#fff8e9', [0, 2.1, 0])
  const chimney = part(g, new THREE.BoxGeometry(.42, .95, .42), '#865b4b', [1, 3.15, -.55])
  chimney.rotation.z = -.08
  return g
}
function makeTree() {
  const g = new THREE.Group()
  part(g, new THREE.CylinderGeometry(.19, .26, 1.1, 10), '#79502f', [0, .55, 0])
  for (let i = 0; i < 4; i++) part(g, new THREE.ConeGeometry(1.15 - i * .18, 1.45, 12), i % 2 ? '#176342' : '#20784c', [0, 1.15 + i * .72, 0])
  part(g, new THREE.OctahedronGeometry(.3), '#ffd45d', [0, 4.05, 0], [1, 1.2, 1], { emissive: '#d78b19', emissiveIntensity: .4 })
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4, y = 1.25 + (i % 4) * .62, radius = 1.02 - (i % 4) * .19
    part(g, sphere, ['#df4b50', '#f5c84e', '#66b9e8'][i % 3], [Math.cos(a) * radius, y, Math.sin(a) * radius], [.105, .105, .105], { emissive: '#ffffff', emissiveIntensity: .12 })
  }
  return g
}
function makeSanta() {
  const g = new THREE.Group()
  // Boots, legs, broad coat and belt
  for (const x of [-.28, .28]) {
    part(g, new THREE.BoxGeometry(.32, .48, .48), '#302b2c', [x, .26, .1])
    limb(g, '#25242a', [x, .48, 0], [x, .9, 0], .14)
  }
  part(g, new THREE.CylinderGeometry(.53, .58, 1.05, 20), '#bd2634', [0, 1.42, 0])
  part(g, new THREE.CylinderGeometry(.57, .57, .14, 20), '#f4eee3', [0, .93, 0])
  part(g, new THREE.BoxGeometry(1.12, .16, 1.04), '#29262a', [0, 1.34, 0])
  part(g, new THREE.BoxGeometry(.22, .23, .08), '#f3c65b', [0, 1.34, .55])
  part(g, new THREE.SphereGeometry(.38, 20, 16), '#e7b995', [0, 2.22, 0])
  part(g, sphere, '#fffaf0', [0, 1.98, .22], [.42, .3, .32])
  part(g, sphere, '#fffaf0', [0, 1.82, .2], [.32, .26, .3])
  part(g, sphere, '#fffaf0', [-.28, 2.16, .06], [.18, .3, .2])
  part(g, sphere, '#fffaf0', [.28, 2.16, .06], [.18, .3, .2])
  for (const x of [-.13, .13]) part(g, sphere, '#30242a', [x, 2.28, .33], [.045, .055, .04])
  part(g, sphere, '#d88e72', [0, 2.13, .38], [.09, .075, .08])
  part(g, new THREE.CylinderGeometry(.4, .4, .12, 20), '#fffaf0', [0, 2.58, 0])
  const hat = part(g, new THREE.ConeGeometry(.34, .82, 20), '#c52c3a', [0, 2.98, 0])
  hat.rotation.z = -.12
  part(g, sphere, '#fffaf0', [0, 3.4, 0], [.14, .14, .14])
  for (const side of [-1, 1]) {
    limb(g, '#bd2634', [side * .48, 1.8, 0], [side * .66, 1.22, .18], .17)
    part(g, sphere, '#fffaf0', [side * .66, 1.18, .2], [.16, .15, .16])
  }
  return g
}
function makeElf() {
  const g = new THREE.Group()
  for (const x of [-.22, .22]) {
    part(g, new THREE.BoxGeometry(.22, .42, .28), '#513b2e', [x, .22, .08])
    limb(g, '#267b50', [x, .42, 0], [x, .85, 0], .105)
  }
  part(g, new THREE.CylinderGeometry(.34, .42, .75, 16), '#238653', [0, 1.22, 0])
  part(g, new THREE.CylinderGeometry(.35, .35, .1, 16), '#f3d36a', [0, .9, 0])
  part(g, sphere, '#e6b28d', [0, 1.85, 0], [.29, .34, .27])
  for (const x of [-.13, .13]) part(g, sphere, '#25252b', [x, 1.91, .23], [.04, .05, .035])
  part(g, new THREE.ConeGeometry(.25, .75, 12), '#238653', [0, 2.35, 0])
  part(g, sphere, '#f2d16d', [0, 2.73, 0], [.09, .09, .09])
  for (const side of [-1, 1]) {
    limb(g, '#238653', [side * .3, 1.55, 0], [side * .48, 1.05, .12], .09)
    part(g, sphere, '#e6b28d', [side * .48, 1.04, .13], [.1, .1, .1])
    part(g, new THREE.ConeGeometry(.09, .3, 8), '#e6b28d', [side * .29, 1.86, 0], [1, .7, .6]).rotation.z = side * -.7
  }
  return g
}
function makeAnimal(type) {
  const g = new THREE.Group()
  const deer = type === 'deer'
  const coat = deer ? '#9a633e' : '#c18a55'
  // Four separate legs, with visible feet
  for (const x of [-.34, .34]) for (const z of [-.35, .38]) {
    limb(g, deer ? '#805032' : '#a36e42', [x, .78, z], [x, .22, z], .095)
    part(g, new THREE.SphereGeometry(.12, 12, 8), deer ? '#3d3029' : '#49352b', [x, .12, z + .035], [1.25, .65, 1.5])
  }
  part(g, sphere, coat, [0, .92, 0], deer ? [.56, .48, .94] : [.62, .52, .85])
  const neck = part(g, sphere, coat, [0, 1.32, .58], deer ? [.32, .58, .34] : [.34, .4, .34])
  neck.rotation.x = -.22
  part(g, sphere, coat, [0, 1.68, .82], deer ? [.39, .4, .4] : [.37, .34, .38])
  part(g, sphere, '#28252a', [-.14, 1.75, 1.15], [.055, .06, .045])
  part(g, sphere, '#28252a', [.14, 1.75, 1.15], [.055, .06, .045])
  part(g, sphere, deer ? '#4a2820' : '#30231b', [0, 1.56, 1.17], [.15, .11, .13])
  for (const x of [-.3, .3]) {
    const ear = part(g, new THREE.ConeGeometry(.12, .42, 8), deer ? '#805032' : '#9b5d48', [x, 1.94, .65])
    ear.rotation.z = x < 0 ? .55 : -.55
  }
  if (deer) {
    for (const x of [-.2, .2]) {
      limb(g, '#6d492e', [x, 1.94, .72], [x * 1.2, 2.32, .72], .055)
      limb(g, '#6d492e', [x * 1.2, 2.25, .72], [x * 1.65, 2.48, .72], .045)
      limb(g, '#6d492e', [x * 1.2, 2.22, .72], [x * .65, 2.43, .72], .045)
    }
    part(g, sphere, '#f2d5ae', [0, .95, .78], [.24, .28, .12])
  } else {
    part(g, sphere, '#fff0dc', [0, .96, .76], [.38, .28, .15])
    part(g, sphere, '#6d4432', [0, 2.02, .65], [.17, .1, .14])
    const tail = part(g, new THREE.ConeGeometry(.1, .48, 8), coat, [0, 1.02, -.83])
    tail.rotation.x = -Math.PI / 2
  }
  return g
}
function makeSnowman() {
  const g = new THREE.Group()
  part(g, sphere, '#fffdf7', [0, .62, 0], [.68, .66, .62])
  part(g, sphere, '#fffdf7', [0, 1.48, 0], [.48, .48, .44])
  part(g, sphere, '#fffdf7', [0, 2.08, 0], [.32, .34, .31])
  for (const x of [-.12, .12]) part(g, sphere, '#252b36', [x, 2.15, .28], [.045, .05, .04])
  const nose = part(g, new THREE.ConeGeometry(.09, .42, 8), '#ef8d32', [0, 2.02, .4]); nose.rotation.x = Math.PI / 2
  part(g, new THREE.CylinderGeometry(.29, .29, .16, 16), '#252b36', [0, 2.42, 0])
  part(g, new THREE.CylinderGeometry(.2, .24, .42, 16), '#252b36', [0, 2.68, 0])
  return g
}
function makeLamp() {
  const g = new THREE.Group()
  part(g, new THREE.CylinderGeometry(.08, .12, 2.8, 10), '#26364a', [0, 1.4, 0])
  part(g, new THREE.BoxGeometry(.75, .12, .12), '#26364a', [0, 2.75, 0])
  part(g, new THREE.BoxGeometry(.38, .48, .38), '#e2b75b', [0, 2.48, 0], [1, 1, 1], { emissive: '#ffc95c', emissiveIntensity: .75 })
  part(g, new THREE.ConeGeometry(.34, .3, 8), '#26364a', [0, 2.88, 0])
  return g
}
function makeItem(type) {
  if (type === 'house') return makeHouse()
  if (type === 'tree') return makeTree()
  if (type === 'santa') return makeSanta()
  if (type === 'elf') return makeElf()
  if (type === 'deer' || type === 'dog') return makeAnimal(type)
  if (type === 'snowman') return makeSnowman()
  if (type === 'lamp') return makeLamp()
  return new THREE.Group()
}
function makePathTile() {
  const g = new THREE.Group()
  part(g, new THREE.BoxGeometry(1.9, .12, 1.9), '#b9a18b', [0, .02, 0])
  part(g, new THREE.BoxGeometry(1.7, .025, 1.7), '#d6c4ad', [0, .09, 0])
  return g
}
export default function VillageBuilder({ onClose, onFinish }) {
  const mount = useRef(null), stageRef = useRef(null), objects = useRef([]), walkers = useRef([]), routeRef = useRef([]), pathMapRef = useRef(null)
  const selectedRef = useRef('path'), drawing = useRef(false), lastCell = useRef('')
  const [selected, setSelected] = useState('path')
  const [count, setCount] = useState(0)
  const [pathCount, setPathCount] = useState(0)
  const [message, setMessage] = useState('Choose Path and drag across the snow to draw a walking route.')
  selectedRef.current = selected

  useEffect(() => {
    const stage = new Stage(mount.current, { fov: 43, position: [18, 23, 25], lookAt: [0, 0, 0] })
    stageRef.current = stage
    stage.scene.background = makeSky('#12294d', '#b8d9ed')
    stage.scene.fog = new THREE.Fog('#b8d9ed', 32, 75)
    stage.scene.add(new THREE.HemisphereLight(0xeaf5ff, 0x7b8790, 2))
    const sun = new THREE.DirectionalLight(0xffe7c4, 2.5)
    sun.position.set(-12, 22, 14)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    stage.scene.add(sun)
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), mat('#e9f3f8'))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -.08
    ground.receiveShadow = true
    stage.scene.add(ground)
    // Soft snowbanks around the buildable area
    for (let i = 0; i < 34; i++) {
      const x = (Math.random() - .5) * 38, z = (Math.random() - .5) * 38
      const mound = new THREE.Mesh(new THREE.SphereGeometry(.8 + Math.random() * 1.6, 12, 8), mat('#f7fbff'))
      mound.position.set(x, -.2, z); mound.scale.y = .18; stage.scene.add(mound)
    }
    const snow = makeSnow({ count: 420, area: 48, height: 20, size: .11 })
    stage.scene.add(snow.points)
    const ray = new THREE.Raycaster(), pointer = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3()
    const el = stage.renderer.domElement
    const route = routeRef.current
    route.length = 0
    const placedPaths = new Map()
    pathMapRef.current = placedPaths
    const walkersLocal = []
    walkers.current = walkersLocal
    const getCell = (event) => {
      const rect = el.getBoundingClientRect()
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      ray.setFromCamera(pointer, stage.camera)
      if (!ray.ray.intersectPlane(plane, hit) || Math.abs(hit.x) > 19 || Math.abs(hit.z) > 19) return null
      const x = Math.round(hit.x / 1.9), z = Math.round(hit.z / 1.9)
      return { x, z, key: x + ',' + z }
    }
    const paintPath = (cell) => {
      if (!cell || placedPaths.has(cell.key)) return
      const tile = makePathTile()
      tile.position.set(cell.x * 1.9, 0, cell.z * 1.9)
      stage.scene.add(tile); objects.current.push(tile); placedPaths.set(cell.key, tile)
      route.push({ x: tile.position.x, z: tile.position.z })
      setPathCount(route.length)
      setMessage('Lovely! Keep dragging to extend the path. Villagers will follow it.')
    }
    const placeObject = (cell) => {
      if (!cell) return
      const item = selectedRef.current
      if (item === 'path') { paintPath(cell); return }
      const object = makeItem(item)
      object.position.set(cell.x * 1.9, 0, cell.z * 1.9)
      object.rotation.y = item === 'house' ? 0 : Math.random() * Math.PI * 2
      stage.scene.add(object); objects.current.push(object)
      setCount(v => v + 1)
      if (item === 'santa' || item === 'elf' || item === 'deer' || item === 'dog') walkersLocal.push({ object, offset: Math.random() })
      setMessage(item === 'santa' || item === 'elf' || item === 'deer' || item === 'dog' ? 'Your character will walk along your paths.' : 'Placed! Add more decorations to your village.')
    }
    const pointerDown = (event) => {
      const cell = getCell(event)
      if (selectedRef.current === 'path') { drawing.current = true; el.setPointerCapture?.(event.pointerId); lastCell.current = cell?.key || ''; paintPath(cell) }
      else placeObject(cell)
    }
    const pointerMove = (event) => {
      if (!drawing.current || selectedRef.current !== 'path') return
      const cell = getCell(event)
      if (cell && cell.key !== lastCell.current) { lastCell.current = cell.key; paintPath(cell) }
    }
    const pointerUp = () => { drawing.current = false; lastCell.current = '' }
    el.addEventListener('pointerdown', pointerDown)
    el.addEventListener('pointermove', pointerMove)
    window.addEventListener('pointerup', pointerUp)
    let frame = 0, alive = true
    const animate = () => {
      if (!alive) return
      frame = requestAnimationFrame(animate)
      const dt = Math.min(stage.clock.getDelta(), .05)
      snow.update(dt)
      if (route.length > 1) {
        walkersLocal.forEach((walker, index) => {
          const travel = ((stage.clock.elapsedTime * .22 + walker.offset) % 1) * route.length
          const a = Math.floor(travel) % route.length, b = (a + 1) % route.length, t = travel - Math.floor(travel)
          const from = route[a], to = route[b]
          walker.object.position.set(THREE.MathUtils.lerp(from.x, to.x, t), 0, THREE.MathUtils.lerp(from.z, to.z, t))
          const dx = to.x - from.x, dz = to.z - from.z
          if (dx || dz) walker.object.rotation.y = Math.atan2(dx, dz)
          walker.object.position.y = Math.abs(Math.sin(stage.clock.elapsedTime * 7 + index)) * .035
        })
      }
      stage.render()
    }
    animate()
    return () => {
      alive = false; cancelAnimationFrame(frame)
      el.removeEventListener('pointerdown', pointerDown); el.removeEventListener('pointermove', pointerMove)
      window.removeEventListener('pointerup', pointerUp)
      stage.dispose(); stageRef.current = null; objects.current = []; walkers.current = []
    }
  }, [])

  const clear = () => {
    const stage = stageRef.current
    objects.current.forEach(object => {
      stage?.scene.remove(object)
      object.traverse(node => { node.geometry?.dispose(); if (node.material) (Array.isArray(node.material) ? node.material : [node.material]).forEach(m => m.dispose()) })
    })
    objects.current = []; walkers.current = []; routeRef.current.length = 0; pathMapRef.current?.clear()
    setCount(0); setPathCount(0); setMessage('Village cleared. Draw a fresh path to get started.')
  }
  const activeTool = TOOLS.find(item => item[1] === selected)
  return (
    <GameShell title="Build your Christmas Village" emoji="🏘️" onClose={onClose} badge={<span className="chip">{count} items · {pathCount} path tiles</span>}>
      <div className="village-builder-v2">
        <div className="village-canvas" ref={mount} />
        <aside className="village-toolbar">
          <div className="village-toolbar-heading"><strong>Village workshop</strong><small>BUILD YOUR OWN NORTH POLE</small></div>
          <div className="village-tool-grid">
            {TOOLS.map(([label, id]) => <button key={id} className={selected === id ? 'selected' : ''} onClick={() => { setSelected(id); setMessage(id === 'path' ? 'Drag across the snow to draw a path for your villagers.' : 'Tap the snowy ground to place ' + label.toLowerCase() + '.') }}><span>{id === 'path' ? '↗' : id === 'house' ? '⌂' : id === 'santa' ? '🎅' : id === 'elf' ? '🧝' : id === 'deer' ? '🦌' : id === 'dog' ? '🐕' : id === 'tree' ? '🎄' : id === 'snowman' ? '☃' : '✧'}</span>{label}</button>)}
          </div>
          <div className="village-instructions"><span className="village-instruction-icon">✦</span><div><strong>{activeTool?.[0]}</strong><p>{message}</p></div></div>
          <div className="village-toolbar-actions"><button onClick={clear}>Clear build</button><button className="village-finish" onClick={() => onFinish(Math.min(10, Math.max(1, Math.floor((count + pathCount) / 3))))}>Finish village</button></div>
        </aside>
      </div>
    </GameShell>
  )
}

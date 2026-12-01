import * as THREE from 'three'
import { Stage, makeSky, makeLabel, makeSnow } from '../three/helpers'

export const STATIONS = [
  { id: 'tree', label: 'DECORATE THE TREE', emoji: '🎄', pos: [0, 0, -12], radius: 3.8, accent: 0x3ddc84 },
  { id: 'sleigh', label: 'DELIVER THE PRESENTS', emoji: '🛷', pos: [-15, 0, -2], radius: 3.4, accent: 0xff6b6b },
  { id: 'snowball', label: 'SNOWBALL TOSS', emoji: '⛄', pos: [15, 0, -2], radius: 3.4, accent: 0x5bb8ff },
  { id: 'match', label: 'GIFT MATCH', emoji: '🎁', pos: [0, 0, 24], radius: 3.4, accent: 0xffc857 },
]

const BOUNDS = 28
const SPEED = 6.6
const MOVE_KEYS = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
])

const _forward = new THREE.Vector3()
const _right = new THREE.Vector3()
const _move = new THREE.Vector3()
const _target = new THREE.Vector3()
const _desired = new THREE.Vector3()
const _ndc = new THREE.Vector2()

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...opts })
}

function makeTree(height = 4.6, tint = 0x1d6b45) {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, height * 0.28, 8), mat(0x6b4226))
  trunk.position.y = height * 0.14
  g.add(trunk)
  const green = mat(tint)
  const tiers = [
    { base: 0.18, r: 0.46, h: 0.5 },
    { base: 0.42, r: 0.36, h: 0.42 },
    { base: 0.64, r: 0.26, h: 0.36 },
  ]
  for (const t of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r * height, t.h * height, 12), green)
    cone.position.y = t.base * height + (t.h * height) / 2
    g.add(cone)
  }
  const snow = new THREE.Mesh(new THREE.ConeGeometry(0.17 * height, 0.16 * height, 10), mat(0xffffff, { roughness: 1 }))
  snow.position.y = height * 0.94
  g.add(snow)
  return g
}

function makeHouse({ width = 3, depth = 2.8, height = 2.2, wall = 0xf1e4cf, roof = 0x8b3030 } = {}) {
  const g = new THREE.Group()
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat(wall, { roughness: 0.9 }))
  body.position.y = height / 2
  g.add(body)

  const roofMesh = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(width, depth) * 0.78, 1.6, 4),
    mat(roof, { roughness: 0.8 }),
  )
  roofMesh.rotation.y = Math.PI / 4
  roofMesh.position.y = height + 0.8
  g.add(roofMesh)

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(width, depth) * 0.6, 0.55, 4),
    mat(0xffffff, { roughness: 1 }),
  )
  cap.rotation.y = Math.PI / 4
  cap.position.y = height + 1.42
  g.add(cap)

  const winMat = mat(0xffd79a, { emissive: 0xffb347, emissiveIntensity: 1.1 })
  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.08), winMat)
    w.position.set(sx * width * 0.26, height * 0.56, depth / 2 + 0.02)
    g.add(w)
  }
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.1, 0.08), mat(0x5b3a29))
  door.position.set(0, 0.55, depth / 2 + 0.02)
  g.add(door)

  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 0.5), mat(0x7a3b2e))
  chimney.position.set(width * 0.3, height + 1.1, -depth * 0.2)
  g.add(chimney)

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(Math.max(width, depth) * 0.78, 20),
    new THREE.MeshBasicMaterial({ color: 0x2a4a7a, transparent: true, opacity: 0.16, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.02
  g.add(shadow)
  return g
}

function makeSnowman({ scarfColor = 0xe63946 } = {}) {
  const g = new THREE.Group()
  const snow = mat(0xf8fbff, { roughness: 0.9 })
  const bottom = new THREE.Mesh(new THREE.SphereGeometry(0.78, 20, 16), snow)
  bottom.position.y = 0.74
  g.add(bottom)
  const mid = new THREE.Mesh(new THREE.SphereGeometry(0.54, 20, 16), snow)
  mid.position.y = 1.58
  g.add(mid)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 16), snow)
  head.position.y = 2.16
  g.add(head)

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 8), mat(0xff8c1a))
  nose.rotation.x = Math.PI / 2
  nose.position.set(0, 2.16, 0.42)
  g.add(nose)

  const eyeMat = mat(0x14161f)
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), eyeMat)
    eye.position.set(sx * 0.13, 2.26, 0.31)
    g.add(eye)
  }

  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.09, 8, 18), mat(scarfColor))
  scarf.rotation.x = Math.PI / 2
  scarf.position.y = 1.92
  g.add(scarf)

  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 14), mat(0x22283c))
  hat.position.y = 2.5
  g.add(hat)
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.06, 16), mat(0x22283c))
  brim.position.y = 2.37
  g.add(brim)

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.9, 18),
    new THREE.MeshBasicMaterial({ color: 0x2a4a7a, transparent: true, opacity: 0.16, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.02
  g.add(shadow)
  return g
}

function makeSleigh() {
  const g = new THREE.Group()
  const red = mat(0xd6342f, { roughness: 0.5 })
  const gold = mat(0xffc857, { metalness: 0.7, roughness: 0.3 })

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 1.15), red)
  body.position.y = 0.86
  g.add(body)

  const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 0.18), red)
  back.position.set(0, 1.24, -0.48)
  g.add(back)

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 1.0), red)
  nose.position.set(1.02, 1.15, 0)
  g.add(nose)

  for (const sz of [-0.52, 0.52]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.09, 0.1), gold)
    runner.position.set(0, 0.16, sz)
    g.add(runner)
    for (const sx of [-0.75, 0.75]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.5, 0.09), gold)
      strut.position.set(sx, 0.44, sz)
      g.add(strut)
    }
  }

  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 14), mat(0xc9a227, { roughness: 0.75 }))
  sack.position.set(-0.25, 1.42, 0)
  sack.scale.set(1.15, 1, 1)
  g.add(sack)

  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 8),
    mat(0xffd45c, { emissive: 0xffa726, emissiveIntensity: 1.6 }),
  )
  lantern.position.set(1.15, 1.45, 0)
  g.add(lantern)

  const light = new THREE.PointLight(0xffb35c, 8, 7)
  light.position.set(1.15, 1.5, 0)
  g.add(light)
  return g
}

function makeGiftPile() {
  const g = new THREE.Group()
  const colors = [0xe63946, 0x2f9e6e, 0x4aa8ff, 0xffc857, 0xb06bd6]
  const boxes = [
    [-0.6, 0.35, 0.1, 0.7, 0x0],
    [0.55, 0.3, -0.15, 0.6, 0x1],
    [0.0, 0.32, 0.55, 0.62, 0x2],
    [-0.15, 0.9, 0.0, 0.6, 0x3],
    [0.85, 0.8, 0.45, 0.5, 0x4],
  ]
  boxes.forEach(([x, y, z, size, ci]) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat(colors[ci], { roughness: 0.6 }))
    box.position.set(x, y, z)
    box.rotation.y = Math.random() * 0.8
    g.add(box)
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(size * 0.16, size * 1.02, size * 1.02), mat(0xffe9a8, { metalness: 0.4, roughness: 0.35 }))
    ribbon.position.copy(box.position)
    ribbon.rotation.copy(box.rotation)
    g.add(ribbon)
  })
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.5, 22),
    new THREE.MeshBasicMaterial({ color: 0x2a4a7a, transparent: true, opacity: 0.16, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.02
  g.add(shadow)
  return g
}

function makeBigTree() {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.2, 12), mat(0x6b4226))
  trunk.position.y = 0.6
  g.add(trunk)

  const tiers = [
    { base: 0.8, r: 2.4, h: 2.4 },
    { base: 1.9, r: 1.85, h: 2.1 },
    { base: 2.9, r: 1.3, h: 1.8 },
    { base: 3.8, r: 0.78, h: 1.5 },
  ]
  const green = mat(0x1c6b46, { roughness: 0.85 })
  tiers.forEach((t, i) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 20), green)
    cone.position.y = t.base + t.h / 2
    g.add(cone)
    if (i > 0) {
      const snowRing = new THREE.Mesh(
        new THREE.ConeGeometry(t.r * 0.98, t.h * 0.16, 20),
        mat(0xffffff, { roughness: 1 }),
      )
      snowRing.position.y = t.base + t.h * 0.06
      g.add(snowRing)
    }
  })

  const ornamentColors = [0xe63946, 0xffc857, 0x4aa8ff, 0xff8fb1, 0xffffff]
  for (let i = 0; i < 34; i++) {
    const tier = tiers[i % tiers.length]
    const t = 0.25 + Math.random() * 0.65
    const y = tier.base + tier.h * t
    const radius = tier.r * (1 - t) * 0.94
    const angle = Math.random() * Math.PI * 2
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 10, 8),
      mat(ornamentColors[i % ornamentColors.length], { metalness: 0.55, roughness: 0.25, emissive: 0x1a1206, emissiveIntensity: 0.4 }),
    )
    ball.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
    g.add(ball)
  }

  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.34),
    mat(0xffd45c, { emissive: 0xffa726, emissiveIntensity: 1.4, metalness: 0.6, roughness: 0.2 }),
  )
  star.position.y = 5.5
  g.add(star)
  const glow = new THREE.PointLight(0xffc061, 14, 9)
  glow.position.y = 5.4
  g.add(glow)

  return g
}

export class World {
  constructor(container, { onPrompt, onEnter } = {}) {
    this.onPrompt = onPrompt
    this.onEnter = onEnter
    this.stage = new Stage(container, { fov: 52, position: [0, 9, 17], lookAt: [0, 1.4, 0] })
    this.scene = this.stage.scene
    this.camera = this.stage.camera

    this.scene.background = makeSky('#050b1e', '#8fc0ff')
    this.scene.fog = new THREE.Fog(0x9dc2ff, 44, 100)

    this.azimuth = 0
    this.heading = 0
    this.time = 0
    this.paused = false
    this.keys = new Set()
    this.nearest = null
    this.stationGroups = []
    this.rings = []
    this.raycaster = new THREE.Raycaster()
    this.pointer = new THREE.Vector2()

    this.buildLights()
    this.buildGround()
    this.buildScenery()
    this.buildStations()
    this.player = this.buildPlayer()
    this.snow = makeSnow({ count: 1500, area: 84, height: 26 })
    this.scene.add(this.snow.points)

    this.bindInput()
    this.updateCamera(1)
    this.loop = this.loop.bind(this)
    this.raf = requestAnimationFrame(this.loop)
  }

  buildLights() {
    this.scene.add(new THREE.HemisphereLight(0xd6e6ff, 0xffffff, 1.15))
    const dir = new THREE.DirectionalLight(0xfff0d0, 1.5)
    dir.position.set(16, 26, 12)
    this.scene.add(dir)
    const fill = new THREE.DirectionalLight(0x9cc4ff, 0.5)
    fill.position.set(-14, 10, -18)
    this.scene.add(fill)
  }

  buildGround() {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.5)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.7, '#eef6ff')
    g.addColorStop(1, '#cfe3ff')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(46, 80),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0 }),
    )
    ground.rotation.x = -Math.PI / 2
    this.scene.add(ground)

    const pond = new THREE.Mesh(
      new THREE.CircleGeometry(4.4, 44),
      new THREE.MeshStandardMaterial({
        color: 0x9fd4ff,
        roughness: 0.12,
        metalness: 0.35,
        transparent: true,
        opacity: 0.92,
      }),
    )
    pond.rotation.x = -Math.PI / 2
    pond.position.set(9, 0.03, 10)
    this.scene.add(pond)

    const rim = new THREE.Mesh(
      new THREE.RingGeometry(4.4, 4.9, 44),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }),
    )
    rim.rotation.x = -Math.PI / 2
    rim.position.set(9, 0.02, 10)
    this.scene.add(rim)
  }

  buildScenery() {
    const forest = new THREE.Group()
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + Math.random() * 0.12
      const r = 23 + Math.random() * 6
      const tree = makeTree(4 + Math.random() * 2.6, Math.random() > 0.5 ? 0x1d6b45 : 0x227a4d)
      tree.position.set(Math.cos(a) * r, 0, Math.sin(a) * r)
      tree.rotation.y = Math.random() * Math.PI
      forest.add(tree)
    }
    const inner = [
      [-8, -15],
      [9, -14],
      [-19, -6],
      [19, -9],
      [-7, 19],
      [8, 20],
      [-22, 12],
    ]
    for (const [x, z] of inner) {
      const tree = makeTree(3.4 + Math.random() * 1.4, 0x1f7a4d)
      tree.position.set(x, 0, z)
      forest.add(tree)
    }
    this.scene.add(forest)

    const houses = [
      [-19, 16, 0.5],
      [18, 17, -0.6],
      [-21, -14, 1.1],
      [20, -16, -1.2],
      [-9, 21, 0.2],
    ]
    for (const [x, z, ry] of houses) {
      const house = makeHouse({ roof: Math.random() > 0.5 ? 0x8b3030 : 0x2f5d8a })
      house.position.set(x, 0, z)
      house.rotation.y = ry
      this.scene.add(house)
    }

    const friends = [
      [6, -4, 0.3],
      [-5, 9, -0.6],
      [22, 6, 0.9],
    ]
    for (const [x, z, ry] of friends) {
      const man = makeSnowman({ scarfColor: Math.random() > 0.5 ? 0xe63946 : 0x2f9e6e })
      man.position.set(x, 0, z)
      man.rotation.y = ry
      this.scene.add(man)
    }

    const mountains = new THREE.Group()
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.2
      const r = 62 + Math.random() * 16
      const peak = new THREE.Mesh(
        new THREE.ConeGeometry(13 + Math.random() * 6, 24 + Math.random() * 14, 6),
        new THREE.MeshStandardMaterial({ color: 0xc3d8f5, roughness: 1, flatShading: true }),
      )
      peak.position.set(Math.cos(a) * r, 6, Math.sin(a) * r)
      mountains.add(peak)
    }
    this.scene.add(mountains)
  }

  buildStations() {
    for (const station of STATIONS) {
      const group = new THREE.Group()
      group.position.set(station.pos[0], station.pos[1], station.pos[2])

      let prop
      if (station.id === 'tree') prop = makeBigTree()
      else if (station.id === 'sleigh') prop = makeSleigh()
      else if (station.id === 'snowball') prop = makeSnowman({ scarfColor: 0x4aa8ff })
      else prop = makeGiftPile()
      group.add(prop)

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(2.1, 2.65, 56),
        new THREE.MeshBasicMaterial({
          color: station.accent,
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      )
      ring.rotation.x = -Math.PI / 2
      ring.position.y = 0.06
      group.add(ring)
      this.rings.push(ring)

      const label = makeLabel(station.label)
      label.position.y = station.id === 'tree' ? 7.8 : 4.9
      group.add(label)

      group.userData = { station, ring }
      this.scene.add(group)
      this.stationGroups.push(group)
    }
  }

  buildPlayer() {
    const g = new THREE.Group()
    const red = mat(0xd83a3a, { roughness: 0.65 })
    const green = mat(0x1f7a4d, { roughness: 0.7 })
    const skin = mat(0xf2c9a0, { roughness: 0.8 })
    const dark = mat(0x2b2b3a)

    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.5, 6, 14), red)
    body.position.y = 0.88
    g.add(body)

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 16), dark)
    belt.position.y = 0.8
    g.add(belt)

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 14), skin)
    head.position.y = 1.46
    g.add(head)

    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), dark)
      eye.position.set(sx * 0.09, 1.5, -0.24)
      g.add(eye)
    }

    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.64, 16), green)
    hat.position.y = 1.86
    g.add(hat)
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), mat(0xffffff))
    pom.position.set(0.06, 2.18, 0.02)
    g.add(pom)

    const armGeo = new THREE.BoxGeometry(0.12, 0.46, 0.12)
    const armL = new THREE.Mesh(armGeo, green)
    armL.position.set(-0.41, 0.96, 0)
    const armR = new THREE.Mesh(armGeo, green)
    armR.position.set(0.41, 0.96, 0)
    g.add(armL, armR)

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.55, 24),
      new THREE.MeshBasicMaterial({ color: 0x22406e, transparent: true, opacity: 0.22, depthWrite: false }),
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.position.y = 0.02
    g.add(shadow)

    g.userData.armL = armL
    g.userData.armR = armR
    g.position.set(0, 0, 10)
    this.scene.add(g)
    return g
  }

  bindInput() {
    this.el = this.stage.renderer.domElement
    this.pointerDown = null
    this.dragging = false

    this.onKeyDown = (e) => {
      if (MOVE_KEYS.has(e.code)) {
        if (!this.paused) this.keys.add(e.code)
        e.preventDefault()
        return
      }
      if (e.code === 'KeyE' && this.nearest && !this.paused) {
        this.onEnter?.(this.nearest.id)
      }
    }
    this.onKeyUp = (e) => {
      this.keys.delete(e.code)
    }
    this.onBlur = () => this.keys.clear()

    this.onPointerDown = (e) => {
      if (this.paused) return
      this.pointerDown = { x: e.clientX, y: e.clientY }
      this.dragging = false
    }
    this.onPointerMove = (e) => {
      if (!this.pointerDown || this.paused) return
      const dx = e.clientX - this.pointerDown.x
      const dy = e.clientY - this.pointerDown.y
      if (Math.hypot(dx, dy) > 6) this.dragging = true
      if (this.dragging) {
        this.azimuth -= dx * 0.008
        this.pointerDown = { x: e.clientX, y: e.clientY }
      }
    }
    this.onPointerUp = (e) => {
      if (this.paused) {
        this.pointerDown = null
        return
      }
      if (this.pointerDown && !this.dragging) this.tryClickStation(e)
      this.pointerDown = null
      this.dragging = false
    }

    window.addEventListener('keydown', this.onKeyDown)
    window.addEventListener('keyup', this.onKeyUp)
    window.addEventListener('blur', this.onBlur)
    this.el.addEventListener('pointerdown', this.onPointerDown)
    this.el.addEventListener('pointermove', this.onPointerMove)
    this.el.addEventListener('pointerup', this.onPointerUp)
    this.el.addEventListener('pointercancel', this.onPointerUp)
  }

  tryClickStation(e) {
    const rect = this.el.getBoundingClientRect()
    _ndc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1,
    )
    this.raycaster.setFromCamera(_ndc, this.camera)
    const hits = this.raycaster.intersectObjects(this.stationGroups, true)
    if (!hits.length) return
    let node = hits[0].object
    while (node && !node.userData?.station) node = node.parent
    if (node?.userData?.station) this.onEnter?.(node.userData.station.id)
  }

  setInput(code, down) {
    if (down && !this.paused) this.keys.add(code)
    else this.keys.delete(code)
  }

  setPaused(paused) {
    this.paused = paused
    if (paused) this.keys.clear()
  }

  updateCamera(dt) {
    const p = this.player.position
    const aspect = this.camera.aspect || 1
    const scale = Math.min(1.45, Math.max(1, 1.2 / aspect))
    _target.set(p.x, 1.5, p.z)
    _desired.set(
      p.x + Math.sin(this.azimuth) * 11.5 * scale,
      7.6 * scale,
      p.z + Math.cos(this.azimuth) * 11.5 * scale,
    )
    this.camera.position.lerp(_desired, Math.min(1, dt * 5))
    this.camera.lookAt(_target)
  }

  loop() {
    this.raf = requestAnimationFrame(this.loop)
    const dt = Math.min(this.stage.clock.getDelta(), 0.05)
    this.time += dt

    if (!this.paused) {
      const keys = this.keys
      let ix = 0
      let iz = 0
      if (keys.has('KeyW') || keys.has('ArrowUp')) iz += 1
      if (keys.has('KeyS') || keys.has('ArrowDown')) iz -= 1
      if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1
      if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1

      _forward.set(-Math.sin(this.azimuth), 0, -Math.cos(this.azimuth))
      _right.set(Math.cos(this.azimuth), 0, -Math.sin(this.azimuth))
      _move.set(0, 0, 0).addScaledVector(_forward, iz).addScaledVector(_right, ix)

      const moving = _move.lengthSq() > 0.0001
      if (moving) {
        _move.normalize()
        const p = this.player.position
        p.addScaledVector(_move, SPEED * dt)
        const len = Math.hypot(p.x, p.z)
        if (len > BOUNDS) {
          p.x *= BOUNDS / len
          p.z *= BOUNDS / len
        }
        const targetHeading = Math.atan2(-_move.x, -_move.z)
        let diff = ((targetHeading - this.heading + Math.PI) % (Math.PI * 2)) - Math.PI
        if (diff < -Math.PI) diff += Math.PI * 2
        this.heading += diff * Math.min(1, dt * 12)
        this.player.rotation.y = this.heading
        this.player.position.y = Math.abs(Math.sin(this.time * 9)) * 0.06
        const swing = Math.sin(this.time * 9) * 0.5
        this.player.userData.armL.rotation.x = swing
        this.player.userData.armR.rotation.x = -swing
      } else {
        this.player.position.y += (0 - this.player.position.y) * Math.min(1, dt * 8)
        this.player.userData.armL.rotation.x *= 0.9
        this.player.userData.armR.rotation.x *= 0.9
      }

      this.updateCamera(dt)

      let best = null
      let bestDist = Infinity
      for (const group of this.stationGroups) {
        const s = group.userData.station
        const d = Math.hypot(
          this.player.position.x - group.position.x,
          this.player.position.z - group.position.z,
        )
        if (d < s.radius && d < bestDist) {
          best = s
          bestDist = d
        }
      }
      if (best !== this.nearest) {
        this.nearest = best
        this.onPrompt?.(best)
      }
    }

    this.rings.forEach((ring, i) => {
      const active = this.stationGroups[i]?.userData.station === this.nearest
      const pulse = 0.5 + Math.sin(this.time * 2.2 + i) * 0.5
      ring.material.opacity = active ? 0.55 + pulse * 0.35 : 0.18 + pulse * 0.12
      const s = active ? 1.04 + pulse * 0.06 : 1
      ring.scale.setScalar(s)
    })

    this.snow.update(dt)
    this.stage.render()
  }

  dispose() {
    cancelAnimationFrame(this.raf)
    window.removeEventListener('keydown', this.onKeyDown)
    window.removeEventListener('keyup', this.onKeyUp)
    window.removeEventListener('blur', this.onBlur)
    if (this.el) {
      this.el.removeEventListener('pointerdown', this.onPointerDown)
      this.el.removeEventListener('pointermove', this.onPointerMove)
      this.el.removeEventListener('pointerup', this.onPointerUp)
      this.el.removeEventListener('pointercancel', this.onPointerUp)
    }
    this.stage.dispose()
  }
}

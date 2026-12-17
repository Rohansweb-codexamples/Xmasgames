import * as THREE from 'three'
import { Stage, makeSky, makeLabel, makeSnow, disposeObject } from '../three/helpers'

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

function stripeTexture(a = '#e63946', b = '#ffffff', size = 64) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = b
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = a
  ctx.lineWidth = size / 5
  for (let i = -size; i < size * 2; i += size / 2.5) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + size, size)
    ctx.stroke()
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

function addSantaTrackerVillageArt(group) {
  // Original Google Santa Tracker artwork, hosted locally in this game.
  const loader = new THREE.TextureLoader()
  const root = '/google-santa-village/'
  const moving = []
  const addSprite = (file, x, z, height, aspect, motion = null) => {
    const texture = loader.load(root + file, undefined, undefined, (error) => {
      console.warn('Santa Tracker artwork failed to load:', file, error)
    })
    texture.colorSpace = THREE.SRGBColorSpace
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, transparent: true, alphaTest: 0.035, depthWrite: false,
    }))
    sprite.position.set(x, height / 2, z)
    sprite.scale.set(height * aspect, height, 1)
    group.add(sprite)
    if (motion) {
      sprite.userData.motion = { ...motion, x, z, baseY: height / 2 }
      moving.push(sprite)
    }
    return sprite
  }

  // A much fuller ring of Google's illustrated trees and decorated elf trees.
  const trees = [
    [-25,-23,8.4],[-19,-27,7.1],[-12,-29,6.5],[0,-29,7.6],[13,-28,7.2],[21,-24,8.2],[27,-14,7.5],
    [-28,-9,7.2],[-28,3,7.6],[28,4,7.8],[-27,17,7.4],[-18,25,7.2],[-8,28,6.5],[8,28,7.1],[19,25,7.8],[27,17,7.2],
    [-22,-17,5.3],[-16,-25,5.1],[16,-25,5.1],[22,-17,5.4],[-24,12,5.2],[24,12,5.2],
  ]
  trees.forEach(([x,z,h],i) => addSprite(
    i % 5 === 0 ? 'tree-elf.svg' : 'tree.svg',
    x,z,h,
    i % 5 === 0 ? 69.21/95.9 : 96/161.9,
  ))

  // Elves travel around the paths in little loops. Different original poses
  // make the village feel busy rather than repeating one character everywhere.
  const elves = [
    ['elfbike1.svg',-10,1,3.2,80/94,2.7,1.1],
    ['elfbike2.svg',-4,-10,3.0,80/94,2.1,1.0],
    ['elfbike3.svg',8,-8,3.1,80/94,2.6,1.15],
    ['elfbike4.svg',13,2,3.0,80/94,2.0,1.0],
    ['elfbike5.svg',-13,12,3.0,80/94,2.5,1.2],
    ['elfbike6.svg',5,14,3.2,80/94,2.2,1.0],
    ['elfboard1.svg',10,-16,3.3,71/105,2.4,1.0],
    ['elfboard2.svg',-8,-18,3.3,71/105,2.0,1.1],
    ['elfski1.svg',-17,5,3.1,58/67,2.3,1.0],
    ['elfski2.svg',17,12,3.1,58/67,2.5,1.15],
    ['elfchair.svg',0,20,3.1,1,2.2,1.0],
    ['elfbike2.svg',2,4,2.9,80/94,1.8,1.2],
    ['elfboard1.svg',-17,-5,3.2,71/105,2.1,1.0],
    ['elfski2.svg',18,-12,3.0,58/67,2.4,1.0],
  ]
  elves.forEach(([file,x,z,h,aspect,radius,speed],i) => {
    addSprite(file,x,z,h,aspect,{
      radius, speed, phase:i*0.83, stretch:0.72,
    })
  })

  return moving
}


function addVillageBackdrop(group) {
  // Use the same four full-width illustrated scene layers as Santa Tracker's
  // Modvil homepage, rather than scattering unrelated primitive buildings.
  const loader = new THREE.TextureLoader()
  loader.setCrossOrigin('anonymous')
  const base = 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/modvil/img/village/'
  const layers = [
    { file: '1.svg', z: -47, y: 16.2, width: 118, height: 63 },
    { file: '2.svg', z: -46.7, y: 15.7, width: 118, height: 63 },
    { file: '3.svg', z: -46.4, y: 14.8, width: 118, height: 57 },
    { file: '4.svg', z: -46.1, y: 13.8, width: 118, height: 57 },
  ]
  for (const layer of layers) {
    const texture = loader.load(base + layer.file, undefined, undefined, (error) => {
      console.warn('Santa Tracker village layer failed to load:', layer.file, error)
    })
    texture.colorSpace = THREE.SRGBColorSpace
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, transparent: true, depthWrite: false,
    }))
    sprite.position.set(0, layer.y, layer.z)
    sprite.scale.set(layer.width, layer.height, 1)
    group.add(sprite)
  }
}

function addWorkshopScene(group) {
  // A complete illustrated Elf Express workshop vignette: room, sorting
  // chutes and real Santa Tracker elves. This is a scene, not a floating sign.
  const loader = new THREE.TextureLoader()
  loader.setCrossOrigin('anonymous')
  const root = 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/'
  const addArt = (url, x, y, z, width, height, name) => {
    const texture = loader.load(url, undefined, undefined, (error) => {
      console.warn('Santa Tracker workshop artwork failed to load:', name, error)
    })
    texture.colorSpace = THREE.SRGBColorSpace
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, transparent: true, alphaTest: 0.025, depthWrite: false,
    }))
    sprite.position.set(x, y, z)
    sprite.scale.set(width, height, 1)
    group.add(sprite)
    return sprite
  }

  addArt('/google-santa-village/workshop-bg.svg', -19, 7.2, -17.5, 17.2, 13.4, 'workshop room')
  const chutes = [
    ['chute-books.svg', -24.5, 9.4],
    ['chute-plush.svg', -20.2, 9.4],
    ['chute-sports.svg', -15.9, 9.4],
    ['chute-treats.svg', -24.5, 7.3],
    ['chute-vehicles.svg', -20.2, 7.3],
    ['chute-locked.svg', -15.9, 7.3],
  ]
  for (const [file, x, y] of chutes) {
    addArt(root + file, x, y, -17.1, 4.05, 1.12, file)
  }
  const elves = [
    ['elf-1-front.svg', -24.8, 3.2, 2.65, 1.28],
    ['elf-3-front.svg', -20.5, 3.2, 2.65, 1.55],
    ['elf-5-front.svg', -16.2, 3.2, 2.65, 1.48],
  ]
  for (const [file, x, y, h, aspect] of elves) {
    addArt(root + file, x, y, -16.8, h * aspect, h, file)
  }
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
    [-0.6, 0.35, 0.1, 0.7, 0],
    [0.55, 0.3, -0.15, 0.6, 1],
    [0.0, 0.32, 0.55, 0.62, 2],
    [-0.15, 0.9, 0.0, 0.6, 3],
    [0.85, 0.8, 0.45, 0.5, 4],
  ]
  boxes.forEach(([x, y, z, size, ci]) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), mat(colors[ci], { roughness: 0.6 }))
    box.position.set(x, y, z)
    box.rotation.y = Math.random() * 0.8
    g.add(box)
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(size * 0.16, size * 1.02, size * 1.02),
      mat(0xffe9a8, { metalness: 0.4, roughness: 0.35 }),
    )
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

const BIG_TREE_TIERS = [
  { base: 0.8, r: 2.4, h: 2.4 },
  { base: 1.9, r: 1.85, h: 2.1 },
  { base: 2.9, r: 1.3, h: 1.8 },
  { base: 3.8, r: 0.78, h: 1.5 },
]

function canopyRadius(tiers, y) {
  let r = 0
  for (const t of tiers) {
    if (y < t.base || y > t.base + t.h) continue
    r = Math.max(r, t.r * (1 - (y - t.base) / t.h))
  }
  return r
}

function makeBigTree() {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.2, 12), mat(0x6b4226))
  trunk.position.y = 0.6
  g.add(trunk)

  const green = mat(0x1c6b46, { roughness: 0.85 })
  BIG_TREE_TIERS.forEach((t, i) => {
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
    const y = 1.2 + Math.random() * 3.8
    const radius = Math.max(0.2, canopyRadius(BIG_TREE_TIERS, y)) + 0.08
    const angle = Math.random() * Math.PI * 2
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 10, 8),
      mat(ornamentColors[i % ornamentColors.length], {
        metalness: 0.55,
        roughness: 0.25,
        emissive: 0x1a1206,
        emissiveIntensity: 0.4,
      }),
    )
    ball.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
    g.add(ball)
  }

  const bulbGeo = new THREE.SphereGeometry(0.075, 8, 6)
  const bulbColors = [0xff4d4d, 0xffd45c, 0x6be3ff, 0x9dff6b, 0xff8fd1]
  for (let i = 0; i < 84; i++) {
    const t = i / 84
    const y = 1.15 + t * 3.85
    const angle = t * Math.PI * 2 * 5.5
    const radius = Math.max(0.15, canopyRadius(BIG_TREE_TIERS, y)) + 0.04
    const c = bulbColors[i % bulbColors.length]
    const bulb = new THREE.Mesh(bulbGeo, mat(c, { emissive: c, emissiveIntensity: 1.5, roughness: 0.4 }))
    bulb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
    g.add(bulb)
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

function makeCandyCane(height = 3.4, scale = 1) {
  const g = new THREE.Group()
  const tex = stripeTexture()
  tex.repeat.set(1, Math.max(1, Math.round(height / 1.2)))
  const matC = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, height, 12), matC)
  pole.position.y = height / 2
  g.add(pole)
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.17, 10, 18, Math.PI), matC)
  hook.position.set(0, height, 0)
  g.add(hook)
  g.scale.setScalar(scale)
  return g
}

function makeGingerbreadHouse() {
  const g = new THREE.Group()
  const dough = mat(0x9c5f37, { roughness: 0.95 })
  const body = new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, 2.8), dough)
  body.position.y = 1.2
  g.add(body)

  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.7, 4), mat(0x6f3d24, { roughness: 0.9 }))
  roof.rotation.y = Math.PI / 4
  roof.position.y = 3.25
  g.add(roof)

  const icing = mat(0xfff7ef, { roughness: 0.7 })
  for (const sz of [-1, 1]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.16, 0.16), icing)
    trim.position.set(0, 2.38, sz * 1.42)
    g.add(trim)
  }

  const candyColors = [0xe63946, 0x2f9e6e, 0x4aa8ff, 0xffc857]
  for (let i = 0; i < 8; i++) {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 6),
      mat(candyColors[i % candyColors.length], { roughness: 0.4 }),
    )
    dot.position.set(-1.1 + (i % 4) * 0.73, 0.55 + Math.floor(i / 4) * 1.15, 1.44)
    g.add(dot)
  }

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.2, 0.1), icing)
  door.position.set(0, 0.6, 1.42)
  g.add(door)

  const winMat = mat(0xffd79a, { emissive: 0xffb347, emissiveIntensity: 1.2 })
  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.08), winMat)
    w.position.set(sx * 0.95, 1.55, 1.43)
    g.add(w)
  }
  return g
}

function makeGumdrop(color) {
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    mat(color, { roughness: 0.45 }),
  )
  const sugar = new THREE.Mesh(
    new THREE.SphereGeometry(0.92, 14, 8, 0, Math.PI * 2, 0, Math.PI / 3),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16 }),
  )
  const g = new THREE.Group()
  g.add(dome, sugar)
  return g
}

function makeCandyTree() {
  const g = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 1.1, 10), mat(0xfff0f8))
  trunk.position.y = 0.55
  g.add(trunk)
  const tiers = [
    { base: 0.7, r: 2.2, h: 2.2, c: 0xff9ad5 },
    { base: 1.7, r: 1.7, h: 2.0, c: 0xffc857 },
    { base: 2.7, r: 1.2, h: 1.7, c: 0xff9ad5 },
    { base: 3.6, r: 0.7, h: 1.4, c: 0x8fe3ff },
  ]
  for (const t of tiers) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 18), mat(t.c, { roughness: 0.5 }))
    cone.position.y = t.base + t.h / 2
    g.add(cone)
  }
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.3),
    mat(0xfff0a0, { emissive: 0xffc857, emissiveIntensity: 1.3 }),
  )
  star.position.y = 5.3
  g.add(star)
  return g
}

function makePortal(accent) {
  const g = new THREE.Group()
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2, 0.28, 26), mat(0xeaf4ff, { roughness: 0.9 }))
  base.position.y = 0.14
  g.add(base)

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.15, 12, 40),
    mat(accent, { emissive: accent, emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.25 }),
  )
  ring.position.y = 2.1
  g.add(ring)

  const inner = new THREE.Mesh(
    new THREE.CircleGeometry(1.3, 34),
    new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  )
  inner.position.y = 2.1
  g.add(inner)

  g.userData.spin = ring
  g.userData.inner = inner
  return g
}

const WORLDS = {
  village: {
    name: 'Snow Village',
    sky: ['#050b1e', '#8fc0ff'],
    fog: { color: 0x9dc2ff, near: 44, far: 100 },
    ground: ['#ffffff', '#eef6ff', '#cfe3ff'],
    spawn: [0, 0, 19],
    stations: [
      { id: 'tree', label: 'DECORATE THE BIG CHRISTMAS TREE', emoji: '🎄', pos: [0, 0, 0], radius: 4.5, accent: 0x3ddc84 },
      { id: 'wrapshop', label: 'ENTER THE GIFT-WRAPPING SHOP', emoji: '🎁', pos: [-13, 0, 8.4], radius: 3.1, accent: 0xff6b6b },
      { id: 'toy', label: 'ENTER THE TOY SHOP', emoji: '🧸', pos: [13, 0, 8.4], radius: 3.1, accent: 0xff9ad5 },
      { id: 'builder', label: 'ENTER THE VILLAGE WORKSHOP', emoji: '🏘️', pos: [-13, 0, -8.4], radius: 3.1, accent: 0xffc857 },
      { id: 'match', label: 'ENTER THE GIFT SORTING SHOP', emoji: '🎁', pos: [13, 0, -8.4], radius: 3.1, accent: 0xffc857 },
      { id: 'sleigh', label: 'DELIVER THE PRESENTS', emoji: '🛷', pos: [-22, 0, -1], radius: 3.4, accent: 0xff6b6b },
      { id: 'snowball', label: 'SNOWBALL TOSS', emoji: '⛄', pos: [22, 0, -1], radius: 3.4, accent: 0x5bb8ff },
      { id: 'snowman', label: 'BUILD A SNOWMAN', emoji: '☃️', pos: [-20, 0, 17], radius: 3.4, accent: 0xb6e3ff },
      { id: 'jamband', label: 'ELF JAM BAND', emoji: '♫', pos: [21, 0, -19], radius: 3.8, accent: 0xffd45c },
      { id: 'rapbattle', label: 'RAP BATTLE', emoji: '🎤', pos: [-25, 0, 4], radius: 3.5, accent: 0xff4f83 },
      { id: 'codeboogie', label: 'CODE BOOGIE', emoji: '🪩', pos: [0, 0, 25], radius: 3.5, accent: 0x9a72ff },
    ],
  },

}

export class World {
  constructor(container, { onPrompt, onEnter, onWorldChange } = {}) {
    this.onPrompt = onPrompt
    this.onEnter = onEnter
    this.onWorldChange = onWorldChange
    this.stage = new Stage(container, { fov: 52, position: [0, 9, 17], lookAt: [0, 1.4, 0] })
    this.scene = this.stage.scene
    this.camera = this.stage.camera

    this.azimuth = 0
    this.heading = 0
    this.time = 0
    this.paused = false
    this.keys = new Set()
    this.nearest = null
    this.stationGroups = []
    this.rings = []
    this.portals = []
    this.velocity = new THREE.Vector3()
    this.raycaster = new THREE.Raycaster()
    this.pointer = new THREE.Vector2()

    this.buildLights()
    this.player = this.buildPlayer()
    this.snow = makeSnow({ count: 1500, area: 84, height: 26 })
    this.scene.add(this.snow.points)

    this.enterWorld('village')
    this.bindInput()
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

  enterWorld(id) {
    const world = WORLDS[id]
    if (!world) return
    if (this.worldGroup) {
      this.scene.remove(this.worldGroup)
      disposeObject(this.worldGroup)
    }

    this.worldId = id
    this.world = world
    this.scene.background = makeSky(world.sky[0], world.sky[1])
    this.scene.fog = new THREE.Fog(world.fog.color, world.fog.near, world.fog.far)

    const group = new THREE.Group()
    this.worldGroup = group
    this.scene.add(group)

    this.buildGround(group, world)
    this.buildVillage(group)

    this.stationGroups = []
    this.rings = []
    this.portals = []
    this.buildStations(group, world)

    this.player.position.set(world.spawn[0], 0, world.spawn[2])
    this.heading = 0
    this.player.rotation.y = 0
    this.azimuth = 0
    this.velocity.set(0, 0, 0)
    this.nearest = null
    this.onPrompt?.(null)
    this.updateCamera(1)
    this.onWorldChange?.(world.name)
  }

  buildGround(group, world) {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.5)
    g.addColorStop(0, world.ground[0])
    g.addColorStop(0.7, world.ground[1])
    g.addColorStop(1, world.ground[2])
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(46, 80),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0 }),
    )
    ground.rotation.x = -Math.PI / 2
    group.add(ground)

    if (world.rink) {
      const { x, z, r } = world.rink
      const rink = new THREE.Mesh(
        new THREE.CircleGeometry(r, 56),
        new THREE.MeshStandardMaterial({
          color: 0xbfe8ff,
          roughness: 0.08,
          metalness: 0.6,
          transparent: true,
          opacity: 0.94,
        }),
      )
      rink.rotation.x = -Math.PI / 2
      rink.position.set(x, 0.03, z)
      group.add(rink)
      const rim = new THREE.Mesh(
        new THREE.RingGeometry(r, r + 0.45, 56),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }),
      )
      rim.rotation.x = -Math.PI / 2
      rim.position.set(x, 0.02, z)
      group.add(rim)
    } else if (world.name !== 'Snow Village') {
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
      group.add(pond)
      const rim = new THREE.Mesh(
        new THREE.RingGeometry(4.4, 4.9, 44),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }),
      )
      rim.rotation.x = -Math.PI / 2
      rim.position.set(9, 0.02, 10)
      group.add(rim)
    }
  }

  buildVillage(group) {
    // First-person-height, walkable North Pole town centre. The buildings are
    // real 3D shop fronts with display windows and door signs, not billboards.
    const plaza = new THREE.Mesh(
      new THREE.CircleGeometry(22, 72),
      mat(0xe9f0f5, { roughness: 0.98 })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.025;
    group.add(plaza);

    const paving = new THREE.Mesh(
      new THREE.CircleGeometry(13.2, 64),
      mat(0xd5e0e8, { roughness: 0.96 })
    );
    paving.rotation.x = -Math.PI / 2;
    paving.position.set(0, 0.04, 0);
    group.add(paving);

    // A broad circular garden around the central tree.
    const garden = new THREE.Mesh(new THREE.RingGeometry(4.8, 6.1, 64),
      mat(0x426f4d, { roughness: 1 }));
    garden.rotation.x = -Math.PI / 2;
    garden.position.y = 0.06;
    group.add(garden);

    const addPresent = (parent, x, y, z, size, paper, ribbon) => {
      const gift = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.78, size * 0.82),
        mat(paper, { roughness: 0.55 }));
      box.position.y = size * 0.39;
      gift.add(box);
      const bandV = new THREE.Mesh(new THREE.BoxGeometry(size * 0.16, size * 0.8, size * 0.84), mat(ribbon));
      bandV.position.y = size * 0.39; gift.add(bandV);
      const bandH = new THREE.Mesh(new THREE.BoxGeometry(size * 1.01, size * 0.13, size * 0.84), mat(ribbon));
      bandH.position.y = size * 0.55; gift.add(bandH);
      for (const side of [-1, 1]) {
        const loop = new THREE.Mesh(new THREE.TorusGeometry(size * 0.16, size * 0.055, 8, 14),
          mat(ribbon, { metalness: 0.15, roughness: 0.35 }));
        loop.position.set(side * size * 0.12, size * 0.83, 0);
        loop.rotation.y = side * 0.35;
        gift.add(loop);
      }
      gift.position.set(x, y, z);
      parent.add(gift);
      return gift;
    };

    const addShop = ({x, z, yaw = 0, name, wall, roof, trim, awning}) => {
      const shop = new THREE.Group();
      const width = 7.4, depth = 6.2, height = 4.25;
      const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth),
        mat(wall, { roughness: 0.88 }));
      body.position.y = height / 2;
      shop.add(body);

      // Two pitched roof halves and a contrasting fascia.
      const roofMat = mat(roof, { roughness: 0.78 });
      const roofA = new THREE.Mesh(new THREE.BoxGeometry(width * 0.56, 0.32, depth + 0.8), roofMat);
      roofA.position.set(-width * 0.25, height + 0.65, 0);
      roofA.rotation.z = -0.28; shop.add(roofA);
      const roofB = new THREE.Mesh(new THREE.BoxGeometry(width * 0.56, 0.32, depth + 0.8), roofMat);
      roofB.position.set(width * 0.25, height + 0.65, 0);
      roofB.rotation.z = 0.28; shop.add(roofB);
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, 0.28, 0.2), mat(trim));
      fascia.position.set(0, height + 0.12, depth / 2 + 0.05); shop.add(fascia);

      // Warm, glass-fronted display windows with proper frames and contents.
      const glass = new THREE.MeshStandardMaterial({
        color: 0x9ed9ef, emissive: 0xffbd68, emissiveIntensity: 0.38,
        roughness: 0.22, metalness: 0.08, transparent: true, opacity: 0.82,
      });
      const frameMat = mat(0xf5ead8, { roughness: 0.65 });
      for (const side of [-1, 1]) {
        const wx = side * 2.15;
        const pane = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.85, 0.13), glass);
        pane.position.set(wx, 2.15, depth / 2 + 0.09); shop.add(pane);
        for (const dx of [-0.94, 0.94]) {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.02, 0.16), frameMat);
          frame.position.set(wx + dx, 2.15, depth / 2 + 0.16); shop.add(frame);
        }
        for (const dy of [-0.98, 0.98]) {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.12, 0.16), frameMat);
          frame.position.set(wx, 2.15 + dy, depth / 2 + 0.16); shop.add(frame);
        }
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 0.42), mat(0x80563a));
        shelf.position.set(wx, 1.22, depth / 2 + 0.34); shop.add(shelf);
        if (name.includes('GIFT')) {
          addPresent(shop, wx - 0.42, 1.3, depth / 2 + 0.32, 0.58, 0xc93643, 0xffdc76);
          addPresent(shop, wx + 0.32, 1.3, depth / 2 + 0.34, 0.48, 0x287c55, 0xffffff);
        } else {
          const toy = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12),
            mat(name.includes('TOY') ? 0xe9a0bb : 0xd9a94f));
          toy.position.set(wx, 1.62, depth / 2 + 0.34); shop.add(toy);
          const toyBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.18, 0.5), mat(0x8b5b3b));
          toyBase.position.set(wx, 1.25, depth / 2 + 0.34); shop.add(toyBase);
        }
      }

      // Central entrance, door handle, and the shop's name mounted on the door.
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.55, 0.2), frameMat);
      doorFrame.position.set(0, 1.32, depth / 2 + 0.12); shop.add(doorFrame);
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.24, 2.34, 0.16), mat(0x68432f));
      door.position.set(0, 1.23, depth / 2 + 0.23); shop.add(door);
      const handle = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mat(0xffd36a, { metalness: 0.7 }));
      handle.position.set(0.42, 1.18, depth / 2 + 0.34); shop.add(handle);
      const doorName = makeLabel(name, { height: 0.42 });
      doorName.position.set(0, 2.05, depth / 2 + 0.42);
      doorName.scale.set(2.35, 0.48, 1);
      shop.add(doorName);

      // Small striped canopy above the windows and door.
      const canopy = new THREE.Mesh(new THREE.BoxGeometry(width + 0.35, 0.24, 0.95),
        mat(awning, { roughness: 0.65 }));
      canopy.position.set(0, 3.35, depth / 2 + 0.42); shop.add(canopy);
      for (let i = -3; i <= 3; i++) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.27, 0.98),
          mat(i % 2 ? 0xffffff : awning));
        stripe.position.set(i * 1.02, 3.35, depth / 2 + 0.44); shop.add(stripe);
      }

      // Warm bulbs along the shop fascia.
      const bulbMat = mat(0xffd66e, { emissive: 0xffb52e, emissiveIntensity: 1.2 });
      for (let i = -3; i <= 3; i++) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 9, 7), bulbMat);
        bulb.position.set(i * 0.95, 3.08, depth / 2 + 0.96); shop.add(bulb);
      }
      const shopLight = new THREE.PointLight(0xffc982, 2.4, 10);
      shopLight.position.set(0, 3.0, depth / 2 + 1.3); shop.add(shopLight);

      shop.position.set(x, 0, z);
      shop.rotation.y = yaw;
      group.add(shop);
    };

    // Shops face inward toward the square; their door trigger sits just outside.
    addShop({x:-13,z:13,yaw:Math.PI,name:'GIFT WRAPPING',wall:0xf1d6b7,roof:0x8b3d35,trim:0xf7e8d3,awning:0xc53e45});
    addShop({x:13,z:13,yaw:Math.PI,name:'TOY SHOP',wall:0xd6e6ed,roof:0x385f88,trim:0xf4eee0,awning:0x3b78a5});
    addShop({x:-13,z:-13,yaw:0,name:'VILLAGE WORKSHOP',wall:0xe9c7a9,roof:0x6c4539,trim:0xf4e5cf,awning:0x47865e});
    addShop({x:13,z:-13,yaw:0,name:'GIFT SORTING',wall:0xd9e7c9,roof:0x4c7047,trim:0xf5ecd9,awning:0xc59a39});

    // A row of ordinary little homes behind the shops, with lit windows.
    const homes = [
      [-24,-19,0xf0d7b9,0x9c4840],[-16,-24,0xc9dce7,0x426b91],
      [16,-24,0xe6d2c1,0x8a5545],[24,-19,0xd7e4c6,0x55754a],
      [-24,19,0xe6c9ca,0x8a4447],[-16,25,0xe6ddc7,0x756047],
      [16,25,0xd2e2d6,0x4b755e],[24,19,0xd5dfea,0x526e8a],
    ];
    homes.forEach(([x,z,wall,roof],i) => {
      const home = makeHouse({width:5.0,depth:4.6,height:3.2,wall,roof});
      home.position.set(x,0,z);
      home.rotation.y = i % 2 ? Math.PI : 0;
      group.add(home);
    });

    // Large, individually modelled evergreen trees around the streets.
    const trees = [
      [-22,-9,7.5],[-23,7,7],[-20,22,6],[-8,-25,6.5],[8,-25,6.5],
      [22,-9,7.5],[23,7,7],[20,22,6],[-27,0,6],[27,0,6],
      [-7,24,5.8],[7,24,5.8],
    ];
    trees.forEach(([x,z,h],i) => {
      const tree = makeTree(h, i % 2 ? 0x1d7048 : 0x155d3d);
      tree.position.set(x,0,z);
      group.add(tree);
    });

    // Street lamps and strings of warm festive lights.
    for (const [x,z] of [[-8,10],[8,10],[-8,-10],[8,-10],[-22,0],[22,0]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.15,3.7,10), mat(0x343d49));
      post.position.set(x,1.85,z); group.add(post);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.24,12,10),
        mat(0xffd58a,{emissive:0xffb84a,emissiveIntensity:1.6}));
      head.position.set(x,3.78,z); group.add(head);
      const light = new THREE.PointLight(0xffc982,2.0,8);
      light.position.set(x,3.65,z); group.add(light);
    }

    // Decorative strings of coloured bulbs around the town square.
    const stringBulbs = [0xff4f55,0xffd45c,0x68d6ff,0x8fe28d];
    for (let i=0;i<32;i++) {
      const angle=i/32*Math.PI*2;
      const x=Math.cos(angle)*11.2, z=Math.sin(angle)*11.2;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11,8,7),
        mat(stringBulbs[i%stringBulbs.length],{emissive:stringBulbs[i%stringBulbs.length],emissiveIntensity:1.25}));
      bulb.position.set(x,5.1,z); group.add(bulb);
    }

    // The same giant centrepiece is activated by the tree-decoration station.
    const treeBase = new THREE.Mesh(new THREE.CylinderGeometry(5.8,6.2,0.22,48),
      mat(0x47764e,{roughness:0.9}));
    treeBase.position.y=0.12; group.add(treeBase);

    const snowmanA = makeSnowman({scarfColor:0xc83232});
    snowmanA.position.set(-19,0,11); group.add(snowmanA);
    const snowmanB = makeSnowman({scarfColor:0x2674a8});
    snowmanB.position.set(19,0,11); group.add(snowmanB);
  }

  buildStations(group, world) {
    for (const station of world.stations) {
      const g = new THREE.Group()
      g.position.set(station.pos[0], station.pos[1], station.pos[2])

      let prop
      if (station.kind === 'portal') prop = makePortal(station.accent)
      else if (station.id === 'tree') prop = makeBigTree()
      else if (station.id === 'sleigh') prop = makeSleigh()
      else if (station.id === 'snowball') prop = makeSnowman({ scarfColor: 0x4aa8ff })
      else if (station.id === 'snowman') prop = makeSnowman({ scarfColor: 0xff9ad5 })
      else if (station.id === 'toy') prop = makeGiftPile()
      else if (station.id === 'builder') prop = makeHouse({ width: 3.2, height: 2.4, wall: 0xe6b9e8, roof: 0x8a4caa })
      else if (station.id === 'jamband') {
        prop = new THREE.Group()
        const platform = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.4, .38, 32), mat(0x713c45, { metalness: .25 }))
        platform.position.y = .2; prop.add(platform)
        const top = new THREE.Mesh(new THREE.CylinderGeometry(2.12, 2.12, .12, 32), mat(0xd6a84e, { metalness: .55, roughness: .3 }))
        top.position.y = .43; prop.add(top)
        for (const x of [-1.45, 1.45]) {
          const speaker = new THREE.Mesh(new THREE.BoxGeometry(.62, 1.25, .5), mat(0x17253b, { metalness: .35 }))
          speaker.position.set(x, 1.02, -.55); prop.add(speaker)
          const cone = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .08, 20), mat(0xffd45c, { emissive: 0x9a5c12, emissiveIntensity: .45 }))
          cone.rotation.x = Math.PI / 2; cone.position.set(x, 1.05, -.27); prop.add(cone)
        }
        const sign = new THREE.Mesh(new THREE.BoxGeometry(2.1, .55, .14), mat(0x173b36, { emissive: 0x0c3929, emissiveIntensity: .4 }))
        sign.position.set(0, 2.15, -.7); prop.add(sign)
        const note = makeLabel('♫')
        note.position.set(0, 2.9, -.65); prop.add(note)
      }
      else prop = makeGiftPile()
      g.add(prop)

      if (prop.userData.spin) {
        this.portals.push(prop)
      }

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
      g.add(ring)
      this.rings.push(ring)

      const label = makeLabel(station.label)
      label.position.y = station.id === 'tree' ? 7.8 : station.kind === 'portal' ? 4.4 : 4.9
      g.add(label)

      g.userData = { station, ring }
      group.add(g)
      this.stationGroups.push(g)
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
    g.userData.outfitMaterial = red
    g.userData.hatMaterial = green
    g.userData.hatMesh = hat
    g.userData.hatPom = pom
    this.scene.add(g)
    return g
  }

  setCharacter(style = {}) {
    if (style.outfit && this.player?.userData.outfitMaterial) this.player.userData.outfitMaterial.color.set(style.outfit)
    if (style.hat && this.player?.userData.hatMesh) {
      const hat=this.player.userData.hatMesh, pom=this.player.userData.hatPom
      hat.visible=style.hat!=='none'; pom.visible=style.hat!=='none'
      if(style.hat==='santa'){this.player.userData.hatMaterial.color.set('#d93436');pom.material.color.set('#ffffff')}
      if(style.hat==='elf'){this.player.userData.hatMaterial.color.set('#238b55');pom.material.color.set('#ffd45c')}
    }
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
        this.enterStation(this.nearest)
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

  enterStation(station) {
    if (!station) return
    if (station.kind === 'portal') this.enterWorld(station.to)
    else this.onEnter?.(station.id)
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
    if (node?.userData?.station) this.enterStation(node.userData.station)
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
      p.x + Math.sin(this.azimuth) * 8.2 * scale,
      4.4 * scale,
      p.z + Math.cos(this.azimuth) * 8.2 * scale,
    )
    this.camera.position.lerp(_desired, Math.min(1, dt * 5))
    this.camera.lookAt(_target)
  }

  loop() {
    this.raf = requestAnimationFrame(this.loop)
    const dt = Math.min(this.stage.clock.getDelta(), 0.05)
    this.time += dt

    // Keep the Santa Tracker elves moving around their own little routes.
    for (const sprite of this.santaTrackerSprites || []) {
      const m = sprite.userData.motion
      const t = this.time * m.speed + m.phase
      sprite.position.x = m.x + Math.cos(t) * m.radius
      sprite.position.z = m.z + Math.sin(t) * m.radius * m.stretch
      sprite.position.y = m.baseY + Math.abs(Math.sin(t * 2.4)) * 0.12
      sprite.material.rotation = Math.sin(t) * 0.055
    }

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
      if (moving) _move.normalize()

      const p = this.player.position
      const rink = this.world?.rink
      const onIce = rink && Math.hypot(p.x - rink.x, p.z - rink.z) < rink.r

      if (onIce) {
        if (moving) this.velocity.addScaledVector(_move, 34 * dt)
        this.velocity.multiplyScalar(1 - Math.min(1, dt * 0.9))
        if (this.velocity.length() > 11) this.velocity.setLength(11)
        p.addScaledVector(this.velocity, dt)
      } else {
        this.velocity.multiplyScalar(0.85)
        if (moving) p.addScaledVector(_move, SPEED * dt)
      }

      const len = Math.hypot(p.x, p.z)
      if (len > BOUNDS) {
        p.x *= BOUNDS / len
        p.z *= BOUNDS / len
      }

      if (moving) {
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
        const d = Math.hypot(p.x - group.position.x, p.z - group.position.z)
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
      ring.scale.setScalar(active ? 1.04 + pulse * 0.06 : 1)
    })

    for (const portal of this.portals) {
      if (portal.userData.spin) portal.userData.spin.rotation.z += dt * 0.7
      if (portal.userData.inner) {
        portal.userData.inner.material.opacity = 0.22 + Math.sin(this.time * 2.4) * 0.1
      }
    }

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

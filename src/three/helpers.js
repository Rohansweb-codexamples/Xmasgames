import * as THREE from 'three'

export class Stage {
  constructor(container, { fov = 55, position = [0, 4, 10], lookAt = [0, 1, 0] } = {}) {
    this.container = container
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 600)
    this.camera.position.set(position[0], position[1], position[2])
    this.camera.lookAt(new THREE.Vector3(lookAt[0], lookAt[1], lookAt[2]))

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    const el = this.renderer.domElement
    el.style.display = 'block'
    el.style.width = '100%'
    el.style.height = '100%'
    el.style.touchAction = 'none'
    container.appendChild(el)

    this.resize = this.resize.bind(this)
    this.ro = new ResizeObserver(this.resize)
    this.ro.observe(container)
    window.addEventListener('resize', this.resize)
    this.resize()
    this.clock = new THREE.Clock()
  }

  resize() {
    const w = this.container.clientWidth || 1
    const h = this.container.clientHeight || 1
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(w, h, false)
  }

  render() {
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.ro.disconnect()
    window.removeEventListener('resize', this.resize)
    disposeObject(this.scene)
    this.renderer.dispose()
    const el = this.renderer.domElement
    if (el.parentNode) el.parentNode.removeChild(el)
  }
}

export function disposeObject(root) {
  root.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose()
    if (!obj.material) return
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
    for (const m of mats) {
      for (const key of ['map', 'alphaMap', 'emissiveMap']) {
        if (m[key] && m[key].dispose) m[key].dispose()
      }
      m.dispose()
    }
  })
}

export function makeSky(top = '#050b1e', bottom = '#6f9fe0') {
  const canvas = document.createElement('canvas')
  canvas.width = 2
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, top)
  g.addColorStop(1, bottom)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 2, 256)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function makeLabel(text, { height = 1.1 } = {}) {
  const w = 680
  const h = 140
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const pad = 10
  const r = 44
  ctx.beginPath()
  ctx.moveTo(pad + r, pad)
  ctx.arcTo(w - pad, pad, w - pad, h - pad, r)
  ctx.arcTo(w - pad, h - pad, pad, h - pad, r)
  ctx.arcTo(pad, h - pad, pad, pad, r)
  ctx.arcTo(pad, pad, w - pad, pad, r)
  ctx.closePath()
  ctx.fillStyle = 'rgba(8,16,36,0.74)'
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = 'rgba(255,200,87,0.5)'
  ctx.stroke()

  ctx.font = '800 46px system-ui, "Segoe UI", Roboto, sans-serif'
  ctx.fillStyle = '#fff6e0'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, w / 2, h / 2 + 2)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false }),
  )
  sprite.scale.set((w / h) * height, height, 1)
  sprite.renderOrder = 2
  return sprite
}

export function makeSnow({ count = 1400, area = 80, height = 26, size = 0.18 } = {}) {
  const positions = new Float32Array(count * 3)
  const speeds = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * area
    positions[i * 3 + 1] = Math.random() * height
    positions[i * 3 + 2] = (Math.random() - 0.5) * area
    speeds[i] = 1.4 + Math.random() * 2.6
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  const mat = new THREE.PointsMaterial({
    color: 0xffffff,
    size,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  })
  const points = new THREE.Points(geo, mat)
  points.frustumCulled = false
  const attr = geo.getAttribute('position')

  return {
    points,
    update(dt) {
      const arr = attr.array
      for (let i = 0; i < count; i++) {
        const iy = i * 3 + 1
        let y = arr[iy] - speeds[i] * dt
        let x = arr[i * 3] + Math.sin((y + i) * 0.35) * dt * 0.4
        if (y < 0) {
          y = height
          x = (Math.random() - 0.5) * area
        }
        arr[iy] = y
        arr[i * 3] = x
      }
      attr.needsUpdate = true
    },
  }
}

export function makeStarSprite(color = '#ffd45c', size = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, color)
  g.addColorStop(0.35, 'rgba(255,196,80,0.55)')
  g.addColorStop(1, 'rgba(255,180,60,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  )
  sprite.scale.set(size, size, 1)
  return sprite
}

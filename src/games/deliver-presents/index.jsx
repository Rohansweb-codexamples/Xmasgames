import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Stage, makeSky, makeSnow, makeStarSprite } from '../../three/helpers'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const GAME_TIME = 60
const WORLD_SPEED = 15
const SLEIGH_Y = 6.6
const CHIMNEY_TOP = 4.75
const HOUSE_SPAN = 18
const HOUSE_COUNT = 16
const MAX_X = 6

function makeVillageHouse(seed) {
  const g = new THREE.Group()
  const wallColors = [0xf2e6d2, 0xe8d5c4, 0xf6ecdc]
  const roofColors = [0x8b3030, 0x2f5d8a, 0x6b2f4a]
  const wall = new THREE.MeshStandardMaterial({
    color: wallColors[seed % wallColors.length],
    roughness: 0.9,
  })
  const body = new THREE.Mesh(new THREE.BoxGeometry(3, 2.6, 3), wall)
  body.position.y = 1.3
  g.add(body)

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2.35, 1.8, 4),
    new THREE.MeshStandardMaterial({ color: roofColors[seed % roofColors.length], roughness: 0.85 }),
  )
  roof.rotation.y = Math.PI / 4
  roof.position.y = 3.5
  g.add(roof)

  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(1.9, 0.6, 4),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 }),
  )
  cap.rotation.y = Math.PI / 4
  cap.position.y = 4.1
  g.add(cap)

  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.7, 0.75),
    new THREE.MeshStandardMaterial({ color: 0x7a3b2e, roughness: 0.9 }),
  )
  chimney.position.set(0.85, 3.9, 0.45)
  g.add(chimney)

  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffd79a,
    emissive: 0xffb347,
    emissiveIntensity: 1.3,
  })
  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.08), winMat)
    w.position.set(sx * 0.8, 1.6, 1.52)
    g.add(w)
  }
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 1.2, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x5b3a29 }),
  )
  door.position.set(0, 0.6, 1.52)
  g.add(door)
  // A waving North Pole elf waits outside each house to receive presents.
  const elf = new THREE.Group()
  const skin = new THREE.MeshStandardMaterial({ color: 0xe0ad83, roughness: 0.9 })
  const green = new THREE.MeshStandardMaterial({ color: 0x25865a, roughness: 0.85 })
  const red = new THREE.MeshStandardMaterial({ color: 0xc9363b, roughness: 0.8 })
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), skin); head.position.y = 1.12; elf.add(head)
  const bodyElf = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.55, 5, 10), green); bodyElf.position.y = 0.55; elf.add(bodyElf)
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.85, 10), red); hat.position.set(0, 1.62, 0); hat.rotation.z = -0.18; elf.add(hat)
  const eyes = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshBasicMaterial({ color: 0x202536 }))
  eyes.position.set(-0.12, 1.16, 0.3); elf.add(eyes); const eye2 = eyes.clone(); eye2.position.x = 0.12; elf.add(eye2)
  const arm = new THREE.Group(); const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.62, 8), skin); armMesh.position.y = -0.27; arm.add(armMesh)
  arm.position.set(0.34, 0.78, 0); arm.rotation.z = -0.9; elf.add(arm); elf.position.set(0, 0, 2.05); elf.userData.waveArm = arm; g.add(elf); g.userData.elf = elf

  g.userData.chimneyX = 0.85
  g.userData.chimneyZ = 0.45
  g.userData.filled = false
  return g
}

function makeSleighRig() {
  const g = new THREE.Group()
  const red = new THREE.MeshStandardMaterial({ color: 0xd6342f, roughness: 0.45 })
  const gold = new THREE.MeshStandardMaterial({ color: 0xffc857, metalness: 0.8, roughness: 0.3 })

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 1.2), red)
  body.position.y = 0.2
  g.add(body)
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 0.18), red)
  back.position.set(0, 0.58, -0.5)
  g.add(back)
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 1.1), red)
  front.position.set(1.06, 0.5, 0)
  g.add(front)

  for (const sz of [-0.55, 0.55]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.1), gold)
    runner.position.set(0, -0.42, sz)
    g.add(runner)
    for (const sx of [-0.8, 0.8]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), gold)
      strut.position.set(sx, -0.15, sz)
      g.add(strut)
    }
  }

  const sack = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 16, 14),
    new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.8 }),
  )
  sack.position.set(-0.3, 0.75, 0)
  sack.scale.set(1.15, 1, 1)
  g.add(sack)

  const lantern = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd45c, emissive: 0xffa726, emissiveIntensity: 1.8 }),
  )
  lantern.position.set(1.15, 0.85, 0)
  g.add(lantern)
  const light = new THREE.PointLight(0xffb35c, 10, 8)
  light.position.set(1.15, 0.9, 0)
  g.add(light)

  // reindeer
  const deer = new THREE.Group()
  deer.position.set(0, 0.1, -2.6)
  const brown = new THREE.MeshStandardMaterial({ color: 0x8a5a3b, roughness: 0.85 })
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.9, 6, 12), brown)
  torso.rotation.z = Math.PI / 2
  torso.position.y = 0.1
  deer.add(torso)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), brown)
  head.position.set(0.75, 0.45, 0)
  deer.add(head)
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff3b30, emissiveIntensity: 1.4 }),
  )
  nose.position.set(0.98, 0.42, 0)
  deer.add(nose)
  for (const sx of [-0.4, 0.4]) {
    for (const sz of [-0.18, 0.18]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.1), brown)
      leg.position.set(sx, -0.45, sz)
      deer.add(leg)
    }
  }
  for (const sz of [-0.1, 0.1]) {
    const antler = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.35, 6), brown)
    antler.position.set(0.75, 0.72, sz)
    antler.rotation.z = -0.3
    deer.add(antler)
  }
  g.add(deer)

  const guide = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, SLEIGH_Y, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd45c, transparent: true, opacity: 0.16, depthWrite: false }),
  )
  guide.position.y = -SLEIGH_Y / 2
  g.add(guide)

  g.position.set(0, SLEIGH_Y, 0)
  return g
}

function makeGift() {
  const g = new THREE.Group()
  const colors = [0xe63946, 0x2f9e6e, 0x4aa8ff, 0xffc857]
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.5, 0.5),
    new THREE.MeshStandardMaterial({
      color: colors[Math.floor(Math.random() * colors.length)],
      roughness: 0.6,
    }),
  )
  g.add(box)
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xffe9a8,
    metalness: 0.5,
    roughness: 0.3,
  })
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.52, 0.52), ribbonMat)
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.09), ribbonMat)
  g.add(r1, r2)
  return g
}

export default function SleighRun({ onClose, onFinish, onHurryUp }) {
  const mountRef = useRef(null)
  const apiRef = useRef(null)
  const steerRef = useRef({ dir: 0 })
  const [hud, setHud] = useState({ score: 0, cargo: 0, time: GAME_TIME })
  const [result, setResult] = useState(null)

  useEffect(() => {
    const stage = new Stage(mountRef.current, {
      fov: 62,
      position: [0, 9, 14],
      lookAt: [0, 4.2, -12],
    })
    const { scene, camera, renderer } = stage
    scene.background = makeSky('#04091a', '#1d3a72')
    scene.fog = new THREE.Fog(0x16305e, 45, 125)

    scene.add(new THREE.HemisphereLight(0xa9c8ff, 0x2a3a5c, 1.05))
    const moonLight = new THREE.DirectionalLight(0xcfe0ff, 1.1)
    moonLight.position.set(-20, 28, -10)
    scene.add(moonLight)

    const starPositions = new Float32Array(700 * 3)
    for (let i = 0; i < 700; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 220
      starPositions[i * 3 + 1] = 14 + Math.random() * 60
      starPositions[i * 3 + 2] = -200 + Math.random() * 220
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.7, transparent: true, opacity: 0.85, depthWrite: false }),
    )
    scene.add(stars)

    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(4, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0xfdfbe8 }),
    )
    moon.position.set(-30, 30, -80)
    scene.add(moon)
    const moonGlow = makeStarSprite('#cfe0ff', 34)
    moonGlow.position.copy(moon.position)
    scene.add(moonGlow)

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 300),
      new THREE.MeshStandardMaterial({ color: 0xdfeeff, roughness: 1 }),
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.z = -90
    scene.add(ground)

    const banks = []
    const bankGeo = new THREE.SphereGeometry(1, 12, 8)
    const bankMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 })
    for (let i = 0; i < 26; i++) {
      const bank = new THREE.Mesh(bankGeo, bankMat)
      bank.position.set((Math.random() - 0.5) * 60, 0.1, -Math.random() * 260)
      bank.scale.set(3 + Math.random() * 5, 0.6 + Math.random() * 1.2, 3 + Math.random() * 5)
      scene.add(bank)
      banks.push(bank)
    }

    const snow = makeSnow({ count: 900, area: 70, height: 30, size: 0.16 })
    scene.add(snow.points)

    const sleigh = makeSleighRig()
    scene.add(sleigh)

    const houses = []
    for (let i = 0; i < HOUSE_COUNT; i++) {
      const house = makeVillageHouse(i)
      const side = i % 2 === 0 ? -1 : 1
      house.position.set(side * (3 + Math.random() * 2), 0, -10 - i * HOUSE_SPAN)
      scene.add(house)
      houses.push(house)
    }

    const gifts = []
    const puffs = []
    const carriedGifts = []

    const spawnPuff = (position, color = '#ffd45c') => {
      const sprite = makeStarSprite(color, 1)
      sprite.position.copy(position)
      sprite.material.opacity = 1
      scene.add(sprite)
      puffs.push({ sprite, t: 0 })
    }

    let score = 0
    let cargo = 0
    let timeLeft = GAME_TIME
    let hurryUpTriggered = false
    let ended = false
    let targetX = 0
    let spawnTimer = 0.6
    let hudAccum = 0
    let running = true

    const disposeGift = (gift) => {
      gift.parent?.remove(gift)
      gift.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose())
          else o.material.dispose()
        }
      })
    }

    const clearCargo = () => {
      carriedGifts.forEach((gift) => disposeGift(gift))
      carriedGifts.length = 0
      cargo = 0
    }

    const spawnGift = () => {
      if (ended) return
      const gift = makeGift()
      gift.position.set((Math.random() * 2 - 1) * MAX_X, 14, -29 + (Math.random() - 0.5) * 4)
      scene.add(gift)
      gifts.push({ mesh: gift, vy: 3.6 })
    }

    const catchGift = (gift) => {
      scene.remove(gift.mesh)
      gift.mesh.position.set(-0.45 + (cargo % 3) * 0.38, 1.02 + Math.floor(cargo / 3) * 0.34, (cargo % 2) ? 0.22 : -0.22)
      gift.mesh.scale.setScalar(0.72)
      sleigh.add(gift.mesh)
      carriedGifts.push(gift.mesh)
      cargo += 1
      spawnPuff(new THREE.Vector3(sleigh.position.x, SLEIGH_Y + 0.7, 0), '#8fe3ff')
      setHud({ score, cargo, time: Math.ceil(timeLeft) })
    }

    const deliverAtHouse = (house) => {
      if (house.userData.deliveryChecked || house.position.z < -0.6 || house.position.z > 1.2) return
      house.userData.deliveryChecked = true
      if (cargo > 0 && !house.userData.filled && Math.abs(house.position.x - sleigh.position.x) < 3.2) {
        const delivered = cargo
        score += delivered
        house.userData.filled = true
        spawnPuff(new THREE.Vector3(house.position.x, 4.2, house.position.z), '#ffd45c')
        clearCargo()
        setHud({ score, cargo, time: Math.ceil(timeLeft) })
      }
    }

    const reset = () => {
      gifts.forEach((g) => disposeGift(g.mesh))
      gifts.length = 0
      clearCargo()
      houses.forEach((h, i) => {
        const side = i % 2 === 0 ? -1 : 1
        h.position.set(side * (3 + Math.random() * 2), 0, -10 - i * HOUSE_SPAN)
        h.userData.filled = false
        h.userData.deliveryChecked = false
      })
      score = 0
      timeLeft = GAME_TIME
      hurryUpTriggered = false
      ended = false
      targetX = 0
      spawnTimer = 0.6
      sleigh.position.x = 0
      setResult(null)
      setHud({ score: 0, cargo: 0, time: GAME_TIME })
    }
    apiRef.current = { reset }

    // ---- input ----
    const el = renderer.domElement
    const keys = new Set()
    const onKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
        keys.add(e.code)
        e.preventDefault()
      }
    }
    const onKeyUp = (e) => keys.delete(e.code)
    const onPointerMove = (e) => {
      const rect = el.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      targetX = Math.max(-MAX_X, Math.min(MAX_X, nx * MAX_X))
    }
    const onPointerDown = (e) => {
      e.preventDefault()
      onPointerMove(e)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerdown', onPointerDown)

    let raf = 0
    let t = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(stage.clock.getDelta(), 0.05)
      t += dt
      if (!running) return
      if (!ended) {
        if (keys.has('ArrowLeft') || keys.has('KeyA')) targetX -= 13 * dt
        if (keys.has('ArrowRight') || keys.has('KeyD')) targetX += 13 * dt
        if (steerRef.current.dir) targetX += steerRef.current.dir * 13 * dt
        if (Number.isFinite(steerRef.current.targetX)) targetX = steerRef.current.targetX
        targetX = Math.max(-MAX_X, Math.min(MAX_X, targetX))
        timeLeft -= dt
        if (timeLeft <= 10 && !hurryUpTriggered) {
          hurryUpTriggered = true
          onHurryUp?.()
        }
        spawnTimer -= dt
        if (spawnTimer <= 0) {
          spawnGift()
          spawnTimer = 0.78
        }
        if (timeLeft <= 0) {
          timeLeft = 0
          ended = true
          setResult({ stars: score, score })
        }
      }

      const aspect = Math.max(camera.aspect || 1, 0.45)
      const camDist = Math.max(14, 12.5 / aspect)
      camera.position.set(0, 8.6 + (camDist - 14) * 0.32, camDist)
      camera.lookAt(0, 4.2, -12)

      sleigh.position.x += (targetX - sleigh.position.x) * Math.min(1, dt * 9)
      sleigh.position.y = SLEIGH_Y + Math.sin(t * 2.2) * 0.12
      sleigh.rotation.z = (targetX - sleigh.position.x) * -0.05

      for (const house of houses) {
        house.position.z += WORLD_SPEED * dt
        if (house.position.z > 16) {
          house.position.z -= HOUSE_COUNT * HOUSE_SPAN
          const side = Math.random() > 0.5 ? -1 : 1
          house.position.x = side * (3 + Math.random() * 2)
          house.userData.filled = false
          house.userData.deliveryChecked = false
        }
        if (house.userData.elf) house.userData.elf.userData.waveArm.rotation.z = -0.9 + Math.sin(t * 5 + houses.indexOf(house)) * 0.42
      deliverAtHouse(house)
      }

      for (let i = gifts.length - 1; i >= 0; i--) {
        const gift = gifts[i]
        gift.mesh.position.y -= gift.vy * dt
        gift.mesh.position.z += WORLD_SPEED * dt
        gift.mesh.rotation.y += dt * 4
        const nearSleigh = Math.abs(gift.mesh.position.z) < 2.1
        const atSleighHeight = gift.mesh.position.y <= SLEIGH_Y + 0.65 && gift.mesh.position.y >= SLEIGH_Y - 0.8
        const aligned = Math.abs(gift.mesh.position.x - sleigh.position.x) < 2.25
        if (nearSleigh && atSleighHeight && aligned) {
          catchGift(gift)
          gifts.splice(i, 1)
        } else if (gift.mesh.position.y < 3.5 || gift.mesh.position.z > 7) {
          disposeGift(gift.mesh)
          gifts.splice(i, 1)
        }
      }

      for (let i = puffs.length - 1; i >= 0; i--) {
        const puff = puffs[i]
        puff.t += dt
        const k = puff.t / 0.55
        puff.sprite.scale.setScalar(0.6 + k * 3)
        puff.sprite.material.opacity = Math.max(0, 1 - k)
        if (k >= 1) {
          scene.remove(puff.sprite)
          puff.sprite.material.map?.dispose()
          puff.sprite.material.dispose()
          puffs.splice(i, 1)
        }
      }

      for (const bank of banks) {
        bank.position.z += WORLD_SPEED * dt
        if (bank.position.z > 20) bank.position.z -= 260
      }

      snow.update(dt)
      stars.rotation.y += dt * 0.004

      hudAccum += dt
      if (hudAccum > 0.2) {
        hudAccum = 0
        setHud({ score, cargo, time: Math.ceil(timeLeft) })
      }

      stage.render()
    }
    loop()

    return () => {
      running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerdown', onPointerDown)
      apiRef.current = null
      stage.dispose()
    }
  }, [])

  return (
    <GameShell
      title="Deliver Presents to the Elves"
      emoji=""
      onClose={onClose}
      badge={
        <span className="chip">
          🎁 <b>{hud.cargo}</b> aboard · <b>{hud.score}</b> delivered · ⏱ {hud.time}s
        </span>
      }
    >
      <div className="stage" ref={mountRef} />
      <button
        className="steer-btn left"
        aria-label="Steer left"
        onPointerDown={(e) => {
          e.preventDefault()
          steerRef.current.dir = -1
        }}
        onPointerUp={() => (steerRef.current.dir = 0)}
        onPointerLeave={() => (steerRef.current.dir = 0)}
        onPointerCancel={() => (steerRef.current.dir = 0)}
      >
        ◀
      </button>
      <button
        className="steer-btn right"
        aria-label="Steer right"
        onPointerDown={(e) => {
          e.preventDefault()
          steerRef.current.dir = 1
        }}
        onPointerUp={() => (steerRef.current.dir = 0)}
        onPointerLeave={() => (steerRef.current.dir = 0)}
        onPointerCancel={() => (steerRef.current.dir = 0)}
      >
        ▶
      </button>
      <div className="stage-hint">Collect presents, then steer beside a house. Its waving elf will receive your gifts.</div>
      <div className="sleigh-touch-control" aria-label="Touch steering"><span>STEER YOUR SLEIGH</span><input type="range" min="-6" max="6" step="0.1" defaultValue="0" aria-label="Move sleigh left and right" onInput={(e) => { steerRef.current.targetX=Number(e.currentTarget.value) }} onChange={(e) => { steerRef.current.targetX=Number(e.currentTarget.value) }}/><div><span>◀ LEFT</span><span>RIGHT ▶</span></div></div>

      {result && (
        <ResultCard
          emoji="🎁"
          title={result.score > 0 ? 'Ho ho ho — nicely done!' : 'Time is up!'}
          subtitle={`You delivered ${result.score} present${result.score === 1 ? '' : 's'}.`}
          stars={result.stars}
          onReplay={() => apiRef.current?.reset()}
          onDone={() => onFinish(result.stars)}
        />
      )}
    </GameShell>
  )
}

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Stage, makeSky, makeSnow, makeStarSprite } from '../../three/helpers'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const GAME_TIME = 45

function makeSnowman(scarfColor = 0xe63946) {
  const g = new THREE.Group()
  const snow = new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.9 })
  const bottom = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 14), snow)
  bottom.position.y = 0.68
  const mid = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 14), snow)
  mid.position.y = 1.46
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), snow)
  head.position.y = 2.02
  g.add(bottom, mid, head)

  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.07, 0.3, 8),
    new THREE.MeshStandardMaterial({ color: 0xff8c1a }),
  )
  nose.rotation.x = Math.PI / 2
  nose.position.set(0, 2.02, 0.4)
  g.add(nose)

  const dark = new THREE.MeshStandardMaterial({ color: 0x14161f })
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), dark)
    eye.position.set(sx * 0.12, 2.12, 0.3)
    g.add(eye)
  }

  const scarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.08, 8, 18),
    new THREE.MeshStandardMaterial({ color: scarfColor }),
  )
  scarf.rotation.x = Math.PI / 2
  scarf.position.y = 1.78
  g.add(scarf)

  const hat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.22, 0.3, 14),
    new THREE.MeshStandardMaterial({ color: 0x22283c }),
  )
  hat.position.y = 2.36
  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.36, 0.06, 16),
    new THREE.MeshStandardMaterial({ color: 0x22283c }),
  )
  brim.position.y = 2.23
  g.add(hat, brim)

  const armMat = new THREE.MeshStandardMaterial({ color: 0x6b4226 })
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 6), armMat)
    arm.position.set(sx * 0.55, 1.5, 0)
    arm.rotation.z = sx * 1.1
    g.add(arm)
  }

  return g
}

export default function SnowballToss({ onClose, onFinish, onHurryUp }) {
  const mountRef = useRef(null)
  const apiRef = useRef(null)
  const crosshairRef = useRef(null)
  const [hud, setHud] = useState({ score: 0, time: GAME_TIME })
  const [result, setResult] = useState(null)

  useEffect(() => {
    const stage = new Stage(mountRef.current, {
      fov: 55,
      position: [0, 3, 9.8],
      lookAt: [0, 1.5, -3],
    })
    const { scene, camera, renderer } = stage
    scene.background = makeSky('#061028', '#3a67b0')
    scene.fog = new THREE.Fog(0x2a4d8f, 24, 62)

    scene.add(new THREE.HemisphereLight(0xd6e6ff, 0xffffff, 1.15))
    const key = new THREE.DirectionalLight(0xfff0d0, 1.4)
    key.position.set(8, 16, 10)
    scene.add(key)

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(26, 60),
      new THREE.MeshStandardMaterial({ color: 0xeef6ff, roughness: 0.95 }),
    )
    ground.rotation.x = -Math.PI / 2
    scene.add(ground)

    const snow = makeSnow({ count: 700, area: 40, height: 22, size: 0.16 })
    scene.add(snow.points)

    // background trees
    for (let i = 0; i < 14; i++) {
      const tree = new THREE.Group()
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.18, 0.9, 8),
        new THREE.MeshStandardMaterial({ color: 0x6b4226 }),
      )
      trunk.position.y = 0.45
      tree.add(trunk)
      const green = new THREE.MeshStandardMaterial({ color: 0x1d6b45, roughness: 0.9 })
      for (let k = 0; k < 3; k++) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.3 - k * 0.32, 1.5, 10), green)
        cone.position.y = 1 + k * 0.85
        tree.add(cone)
      }
      tree.position.set((Math.random() - 0.5) * 26, 0, -13 - Math.random() * 8)
      tree.scale.setScalar(0.9 + Math.random() * 0.6)
      scene.add(tree)
    }

    // fence
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x8a5a3b, roughness: 0.9 })
    for (let i = 0; i < 16; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.7, 0.12), fenceMat)
      post.position.set(-9 + i * 1.2, 0.35, -11.5)
      scene.add(post)
    }

    const snowmen = []
    const manGroup = new THREE.Group()
    scene.add(manGroup)

    const placeMan = (man) => {
      const spread = (camera.aspect || 1) < 0.95 ? 3.2 : 6
      const x = (Math.random() - 0.5) * spread * 2
      const z = -9.5 + Math.random() * 7
      man.position.set(x, 0, z)
      man.rotation.y = (Math.random() - 0.5) * 0.5
      man.scale.setScalar(1)
    }

    for (let i = 0; i < 5; i++) {
      const man = makeSnowman([0xe63946, 0x2f9e6e, 0x4aa8ff][i % 3])
      man.userData.snowman = true
      man.userData.state = 'idle'
      man.userData.t = 0
      man.userData.phase = Math.random() * 6.28
      placeMan(man)
      manGroup.add(man)
      snowmen.push(man)
    }

    const ballMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 })
    const ballGeo = new THREE.SphereGeometry(0.17, 12, 10)
    const throws = []
    const puffs = []

    const spawnPuff = (position) => {
      const sprite = makeStarSprite('#dff2ff', 1)
      sprite.position.copy(position)
      sprite.material.opacity = 1
      scene.add(sprite)
      puffs.push({ sprite, t: 0 })
    }

    let score = 0
    let timeLeft = GAME_TIME
    let ended = false
    let cooldown = 0
    let hudAccum = 0
    let hurryUpTriggered = false
    let running = true

    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

    const throwBall = (clientX, clientY) => {
      if (ended || cooldown > 0) return
      cooldown = 0.1
      const rect = renderer.domElement.getBoundingClientRect()
      ndc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      )
      raycaster.setFromCamera(ndc, camera)

      let target = null
      let man = null
      const hits = raycaster.intersectObjects(snowmen, true)
      if (hits.length) {
        target = hits[0].point.clone()
        let node = hits[0].object
        while (node && !node.userData.snowman) node = node.parent
        man = node
      } else {
        const planeHit = new THREE.Vector3()
        if (!raycaster.ray.intersectPlane(groundPlane, planeHit)) return
        target = planeHit
      }

      const ball = new THREE.Mesh(ballGeo, ballMat)
      ball.position.set(0, 1.35, 6.8)
      scene.add(ball)
      throws.push({
        mesh: ball,
        from: ball.position.clone(),
        to: target,
        t: 0,
        dur: 0.24,
        man,
      })
    }

    const resolveThrow = (item) => {
      const { man, to } = item
      if (man && man.userData.state === 'idle') {
        man.userData.state = 'toppling'
        man.userData.t = 0
        score += 1
        setHud({ score, time: Math.ceil(timeLeft) })
        spawnPuff(man.position.clone().setY(2))
      } else {
        spawnPuff(to)
      }
      scene.remove(item.mesh)
      throws.splice(throws.indexOf(item), 1)
    }

    const reset = () => {
      throws.forEach((th) => scene.remove(th.mesh))
      throws.length = 0
      snowmen.forEach((man) => {
        man.userData.state = 'idle'
        man.userData.t = 0
        man.rotation.z = 0
        placeMan(man)
      })
      score = 0
      timeLeft = GAME_TIME
      hurryUpTriggered = false
      ended = false
      setResult(null)
      setHud({ score: 0, time: GAME_TIME })
    }
    apiRef.current = { reset }

    // ---- input ----
    const el = renderer.domElement
    const crosshair = crosshairRef.current

    const onPointerMove = (e) => {
      const rect = el.getBoundingClientRect()
      if (crosshair) {
        crosshair.style.transform = `translate(${e.clientX - rect.left}px, ${e.clientY - rect.top}px)`
        crosshair.style.opacity = '1'
      }
    }
    const onPointerLeave = () => {
      if (crosshair) crosshair.style.opacity = '0'
    }
    const onPointerDown = (e) => {
      e.preventDefault()
      throwBall(e.clientX, e.clientY)
    }

    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerleave', onPointerLeave)
    el.addEventListener('pointerdown', onPointerDown)

    let raf = 0
    let t = 0
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(stage.clock.getDelta(), 0.05)
      t += dt
      if (!running) return
      cooldown = Math.max(0, cooldown - dt)

      if (!ended) {
        timeLeft -= dt
        if (timeLeft <= 10 && timeLeft > 0 && !hurryUpTriggered) {
          hurryUpTriggered = true
          onHurryUp?.()
        }
        if (timeLeft <= 0) {
          timeLeft = 0
          ended = true
          setResult({ stars: score, score })
        }
      }

      for (let i = throws.length - 1; i >= 0; i--) {
        const item = throws[i]
        item.t += dt
        const k = Math.min(1, item.t / item.dur)
        item.mesh.position.lerpVectors(item.from, item.to, k)
        item.mesh.position.y += Math.sin(Math.PI * k) * 0.9
        item.mesh.scale.setScalar(1 - k * 0.35)
        if (k >= 1) resolveThrow(item)
      }

      for (const man of snowmen) {
        const st = man.userData
        if (st.state === 'toppling') {
          st.t += dt
          const k = Math.min(1, st.t / 0.35)
          man.rotation.z = -1.45 * k
          if (k >= 1) {
            st.state = 'gone'
            st.t = 0
          }
        } else if (st.state === 'gone') {
          st.t += dt
          if (st.t > 0.45) {
            st.state = 'spawning'
            st.t = 0
            placeMan(man)
            man.rotation.z = 0
            man.scale.setScalar(0.01)
          }
        } else if (st.state === 'spawning') {
          st.t += dt
          const k = Math.min(1, st.t / 0.25)
          man.scale.setScalar(0.01 + k * 0.99)
          if (k >= 1) st.state = 'idle'
        } else {
          man.rotation.z = Math.sin(t * 1.6 + st.phase) * 0.02
        }
      }

      for (let i = puffs.length - 1; i >= 0; i--) {
        const puff = puffs[i]
        puff.t += dt
        const k = puff.t / 0.5
        puff.sprite.scale.setScalar(0.6 + k * 2.6)
        puff.sprite.material.opacity = Math.max(0, 1 - k)
        if (k >= 1) {
          scene.remove(puff.sprite)
          puff.sprite.material.map?.dispose()
          puff.sprite.material.dispose()
          puffs.splice(i, 1)
        }
      }

      const aspect = Math.max(camera.aspect || 1, 0.45)
      const camDist = Math.max(9.8, 6.5 / aspect)
      camera.position.set(0, 3 * (camDist / 9.8), camDist)
      camera.lookAt(0, 1.5, -3)

      snow.update(dt)
      hudAccum += dt
      if (hudAccum > 0.2) {
        hudAccum = 0
        setHud({ score, time: Math.ceil(timeLeft) })
      }

      stage.render()
    }
    loop()

    return () => {
      running = false
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerleave', onPointerLeave)
      el.removeEventListener('pointerdown', onPointerDown)
      apiRef.current = null
      stage.dispose()
    }
  }, [])

  return (
    <GameShell
      title="Snowball Toss"
      emoji="⛄"
      onClose={onClose}
      badge={
        <span className="chip">
          ❄️ <b>{hud.score}</b> hits · ⏱ {hud.time}s
        </span>
      }
    >
      <div className="stage" ref={mountRef} />
      <div className="crosshair" ref={crosshairRef}>
        <span />
      </div>
      <div className="stage-hint">Aim with the pointer and click to throw a snowball</div>

      {result && (
        <ResultCard
          emoji="⛄"
          title={result.score > 0 ? 'Snow much fun!' : 'Brrr — time is up!'}
          subtitle={`You hit ${result.score} snowman${result.score === 1 ? '' : 's'}.`}
          stars={result.stars}
          onReplay={() => apiRef.current?.reset()}
          onDone={() => onFinish(result.stars)}
        />
      )}
    </GameShell>
  )
}

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const ROOT = 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/railroad/'
const MODEL = ROOT + 'models/toy-shop.glb'
const ELF_FILES = [
  'Elf1@2x.png', 'Elf2@2x.png', 'Elf3@2x.png', 'Elf4@2x.png', 'Elf5@2x.png',
  'Elf1_Holding@2x.png', 'Elf2_Holding@2x.png', 'Elf3_Holding@2x.png',
  'Elf4_Holding@2x.png', 'Elf5_Holding@2x.png', 'Elf_Throw@2x.png', 'Elf_Throw2@2x.png',
]

const panelStyle = {
  position: 'relative',
  width: '100%',
  height: '100%',
  minHeight: 420,
  overflow: 'hidden',
  background: 'linear-gradient(#71a7db,#e6f3e0)',
}
const hintStyle = {
  position: 'absolute',
  left: '50%',
  bottom: 18,
  transform: 'translateX(-50%)',
  zIndex: 2,
  padding: '10px 16px',
  borderRadius: 18,
  color: '#24405b',
  background: 'rgba(255,255,255,.88)',
  boxShadow: '0 3px 16px #24405b30',
  fontWeight: 700,
  textAlign: 'center',
  width: 'max-content',
  maxWidth: '90%',
}

function RailroadWorld({ onScore, onReady, onError, onFinish }) {
  const mountRef = useRef(null)
  const runtimeRef = useRef(null)

  useEffect(() => {
    let alive = true
    let frame = 0
    let renderer
    let resizeHandler
    let pointerHandler
    let mixer
    let giftTemplate
    let scene
    let camera
    let canvas
    const gifts = []
    const elfSprites = []
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let lastTime = performance.now()
    let score = 0
    let trainStarted = false

    const start = async () => {
      try {
        scene = new THREE.Scene()
        scene.background = new THREE.Color(0x71a7db)
        camera = new THREE.PerspectiveCamera(50, 1, 0.1, 2000)
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
        renderer.shadowMap.enabled = true
        renderer.outputColorSpace = THREE.SRGBColorSpace
        mountRef.current.appendChild(renderer.domElement)
        canvas = renderer.domElement

        const ambient = new THREE.AmbientLight(0xffffff, 2)
        const sun = new THREE.DirectionalLight(0xffffff, 2)
        sun.position.set(30, 40, 20)
        sun.castShadow = true
        sun.shadow.camera.top = 10
        sun.shadow.camera.bottom = -10
        sun.shadow.camera.left = -10
        sun.shadow.camera.right = 10
        scene.add(ambient, sun)

        const draco = new DRACOLoader()
        draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')
        draco.setDecoderConfig({ type: 'js' })
        const gltfLoader = new GLTFLoader()
        gltfLoader.setDRACOLoader(draco)
        const textureLoader = new THREE.TextureLoader()

        const [gltf, giftModel, ...textures] = await Promise.all([
          gltfLoader.loadAsync(MODEL),
          new OBJLoader().loadAsync(ROOT + 'models/gift.obj'),
          ...ELF_FILES.map(file => textureLoader.loadAsync(ROOT + 'img/' + file)),
        ])
        giftTemplate = giftModel
        if (!alive) {
          draco.dispose()
          return
        }

        const textureMap = new Map()
        ELF_FILES.forEach((file, index) => {
          textures[index].colorSpace = THREE.SRGBColorSpace
          textureMap.set(file, textures[index])
        })

        gltf.scene.traverse(node => {
          if (!node.userData?.sprite?.assetUrl) return
          const file = node.userData.sprite.assetUrl
          const texture = textureMap.get(file)
          if (!texture) return
          const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }))
          sprite.scale.set(texture.image.width / texture.image.height, 1, 1)
          sprite.material.rotation = node.rotation.y
          sprite.userData.isSantaElf = true
          sprite.userData.assetUrl = file
          sprite.userData.hasPresent = false
          node.add(sprite)
          elfSprites.push(sprite)
        })

        camera = gltf.cameras?.[0] || camera
        camera.fov = 50
        camera.near = 0.1
        camera.far = 2000
        scene.add(gltf.scene)
        mixer = new THREE.AnimationMixer(gltf.scene)
        gltf.animations.forEach(clip => mixer.clipAction(clip).play())

        // Keep the original Google scene camera and toon-lit toy-shop environment.
        runtimeRef.current = { scene, camera, renderer, mixer, gifts, elfSprites }
        onReady()
        resizeHandler = () => {
          if (!mountRef.current || !renderer || !camera) return
          const width = mountRef.current.clientWidth
          const height = mountRef.current.clientHeight
          renderer.setSize(width, height, false)
          camera.aspect = width / Math.max(height, 1)
          camera.updateProjectionMatrix()
        }
        resizeHandler()
        window.addEventListener('resize', resizeHandler)

        pointerHandler = event => {
          if (!alive || !camera || !scene) return
          const rect = canvas.getBoundingClientRect()
          pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
          pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
          raycaster.setFromCamera(pointer, camera)
          const hits = raycaster.intersectObjects(scene.children, true)
          const hit = hits.find(item => {
            let node = item.object
            while (node) {
              if (node.userData?.isSantaElf) return true
              node = node.parent
            }
            return false
          })
          if (!hit) return
          let elf = hit.object
          while (elf && !elf.userData?.isSantaElf) elf = elf.parent
          if (!elf || elf.userData.hasPresent) return
          throwGift(elf)
        }
        canvas.addEventListener('pointerdown', pointerHandler)

        function throwGift(elf) {
          const target = new THREE.Vector3()
          elf.getWorldPosition(target)
          const gift = giftTemplate.clone(true)
          const wrapColors = [0xd93642, 0x2b8c59, 0x3476bd, 0xf0c94a]
          gift.scale.setScalar(0.0015)
          gift.rotation.set(0, Math.PI / 2, 0)
          gift.traverse(node => {
            if (!node.isMesh) return
            node.material = new THREE.MeshToonMaterial({
              color: node.name.toLowerCase().includes('ribbon') ? 0xffe7a0 : wrapColors[score % wrapColors.length],
            })
          })
          gift.position.set(0, 1.2, 5)
          scene.add(gift)
          const startPosition = gift.position.clone()
          const distance = startPosition.distanceTo(target)
          const duration = Math.max(0.55, distance / 16)
          gifts.push({ gift, startPosition, target, elapsed: 0, duration, elf })
          elf.userData.hasPresent = true
          elf.userData.originalTexture = elf.material.map
        }

        const animate = now => {
          if (!alive) return
          frame = requestAnimationFrame(animate)
          const delta = Math.min((now - lastTime) / 1000, 0.05)
          lastTime = now
          mixer?.update(delta)
          for (let i = gifts.length - 1; i >= 0; i--) {
            const item = gifts[i]
            item.elapsed += delta
            const t = Math.min(item.elapsed / item.duration, 1)
            item.gift.position.lerpVectors(item.startPosition, item.target, t)
            item.gift.position.y += Math.sin(t * Math.PI) * 2.2
            item.gift.rotation.x += delta * 4
            item.gift.rotation.y += delta * 5
            if (t >= 1) {
              const holding = item.elf.userData.assetUrl.replace('@', '_Holding@')
              const holdingTexture = textureMap.get(holding)
              if (holdingTexture) item.elf.material.map = holdingTexture
              scene.remove(item.gift)
              item.gift.traverse(node => {
                node.geometry?.dispose()
                if (Array.isArray(node.material)) node.material.forEach(material => material.dispose())
                else node.material?.dispose()
              })
              gifts.splice(i, 1)
              score += 100
              onScore(score)
              if (!trainStarted) {
                trainStarted = true
                mixer.timeScale = 1.35
              }
              if (score >= 800) onFinish()
            }
          }
          renderer.render(scene, camera)
        }
        frame = requestAnimationFrame(animate)
      } catch (error) {
        if (alive) onError(error?.message || 'The original 3D railroad scene could not be loaded.')
      }
    }

    start()
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      if (resizeHandler) window.removeEventListener('resize', resizeHandler)
      if (canvas && pointerHandler) canvas.removeEventListener('pointerdown', pointerHandler)
      gifts.forEach(item => {
        scene?.remove(item.gift)
        item.gift.traverse(node => {
          node.geometry?.dispose()
          if (Array.isArray(node.material)) node.material.forEach(material => material.dispose())
          else node.material?.dispose()
        })
      })
      renderer?.dispose()
      if (renderer?.domElement?.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement)
      runtimeRef.current = null
    }
  }, [onFinish, onReady, onScore, onError])

  return <div ref={mountRef} style={panelStyle} />
}

export default function RailroadRide({ onClose, onFinish }) {
  const [score, setScore] = useState(0)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [finished, setFinished] = useState(false)
  const scoreCallback = useRef(value => setScore(value))
  const readyCallback = useRef(() => setReady(true))
  const errorCallback = useRef(value => setError(value))
  const finishCallback = useRef(() => setFinished(true))

  if (finished) {
    return (
      <GameShell title="Railroad Ride" emoji="" onClose={onClose}>
        <div style={{ height: '100%', minHeight: 420, background: '#e6f3e0', display: 'grid', placeItems: 'center' }}>
          <ResultCard
            title="Railroad delivery complete"
            subtitle={`You delivered ${score / 100} presents to the elves.`}
            stars={Math.min(3, Math.max(1, score / 300))}
            onReplay={() => { setScore(0); setReady(false); setError(''); setFinished(false) }}
            onDone={() => onFinish(Math.min(3, Math.max(1, score / 300)))}
          />
        </div>
      </GameShell>
    )
  }

  return (
    <GameShell title="Railroad Ride" emoji="" onClose={onClose} badge={<span className="chip">Presents delivered: {score / 100}</span>}>
      <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 420 }}>
        <RailroadWorld
          onScore={scoreCallback.current}
          onReady={readyCallback.current}
          onError={errorCallback.current}
          onFinish={finishCallback.current}
        />
        {!ready && !error && <div style={hintStyle}>Loading the original 3D toy-shop railway…</div>}
        {ready && !finished && <div style={hintStyle}>Tap the elves in the 3D scene to throw them presents.</div>}
        {error && <div style={hintStyle}>{error}</div>}
      </div>
    </GameShell>
  )
}

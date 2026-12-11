import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Stage, makeSky, makeSnow } from '../../three/helpers'
import GameShell from '../../components/GameShell'

const GRID = 4.2
const CELL = GRID / 2
const BUILDINGS = new Set(['house','toyshop','bakery','post','workshop','townhall','inn','station','rink','market'])
const TOOLS = [
  ['Road', 'road', 'Wide cobbled roads that auto-join', 'Roads'],
  ['Path', 'path', 'Narrow brick paths that auto-join', 'Roads'],
  ['Cottage', 'house', 'A cosy snow-covered home', 'Buildings'], ['Toy Shop', 'toyshop', 'A colourful toy shop', 'Buildings'],
  ['Bakery', 'bakery', 'A warm village bakery', 'Buildings'], ['Post Office', 'post', 'The North Pole post office', 'Buildings'],
  ['Workshop', 'workshop', 'Santa’s busy toy workshop', 'Buildings'], ['Town Hall', 'townhall', 'The village town hall', 'Buildings'],
  ['Inn', 'inn', 'A cosy village inn', 'Buildings'], ['Train Station', 'station', 'A little North Pole station', 'Buildings'],
  ['Ice Rink', 'rink', 'A frozen skating rink', 'Buildings'], ['Market', 'market', 'A festive market stall', 'Buildings'],
  ['Tree', 'tree', 'A decorated fir tree', 'Nature'], ['Pine Tree', 'pine', 'A snowy evergreen', 'Nature'],
  ['Pond', 'pond', 'A frozen village pond', 'Nature'], ['Fountain', 'fountain', 'A festive fountain', 'Nature'],
  ['Santa', 'santa', 'Santa Claus', 'Characters'], ['Elf', 'elf', 'A village elf', 'Characters'],
  ['Reindeer', 'deer', 'A four-legged reindeer', 'Characters'], ['Dog', 'dog', 'A little four-legged dog', 'Characters'],
  ['Snowman', 'snowman', 'A snowy friend', 'Decorations'], ['Lamp', 'lamp', 'A warm street lamp', 'Decorations'],
  ['Bench', 'bench', 'A place to sit by the road', 'Decorations'], ['Fence', 'fence', 'A wooden fence section', 'Decorations'],
  ['Signpost', 'sign', 'Village direction signs', 'Decorations'], ['Gazebo', 'gazebo', 'A festive village gazebo', 'Decorations'],
  ['Candy Arch', 'arch', 'A giant candy-cane entrance', 'Decorations'],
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

function makeSpecial(type) {
  const g = new THREE.Group()
  if (['toyshop','bakery','post','workshop','townhall','inn','station'].includes(type)) {
    const colours={toyshop:'#d6b1d5',bakery:'#e7c99e',post:'#c5d7e8',workshop:'#c4d6bd',townhall:'#d8d0bd',inn:'#d7b49a',station:'#b8cbd7'}
    const signs={toyshop:'#b54d63',bakery:'#b66a35',post:'#315e9b',workshop:'#32724f',townhall:'#7a6845',inn:'#9c493d',station:'#3f6882'}
    part(g,new THREE.BoxGeometry(3.35,2.25,3.2),colours[type],[0,1.15,0])
    part(g,new THREE.ConeGeometry(2.65,1.65,4),'#7b3b48',[0,3.05,0]).rotation.y=Math.PI/4
    part(g,new THREE.BoxGeometry(3.45,.13,3.3),'#fff8e9',[0,2.1,0])
    part(g,new THREE.BoxGeometry(.7,1.25,.12),'#65432f',[0,.65,1.63])
    for(const x of [-1.05,1.05]) part(g,new THREE.BoxGeometry(.68,.7,.1),'#ffdc83',[x,1.55,1.64],[1,1,.2],{emissive:'#a86b20',emissiveIntensity:.3})
    part(g,new THREE.BoxGeometry(1.7,.42,.12),signs[type],[0,2.65,1.68])
    if(type==='station') { part(g,new THREE.BoxGeometry(3.6,.18,.65),'#654a36',[0,.55,2.1]); for(const x of [-1.35,1.35]) part(g,new THREE.BoxGeometry(.12,1.1,.12),'#654a36',[x,1.7,1.9]) }
    if(type==='workshop') for(let i=0;i<3;i++) part(g,new THREE.BoxGeometry(.28,.28,.12),'#e5b84e',[-.5+i*.5,2.65,1.75])
    if(type==='townhall') part(g,new THREE.ConeGeometry(.42,.85,8),'#d4ad56',[0,4,0])
    return g
  }
  if(type==='rink'||type==='pond') {
    part(g,new THREE.CylinderGeometry(1.9,1.9,.18,32),type==='rink'?'#e6f6ff':'#a9d6eb',[0,.02,0])
    part(g,new THREE.CylinderGeometry(1.72,1.72,.035,32),type==='rink'?'#9edbf0':'#78b9d5',[0,.12,0])
    if(type==='rink') { for(const x of [-1.85,1.85]) part(g,new THREE.BoxGeometry(.13,.45,3.7),'#fff8e9',[x,.28,0]); for(const z of [-1.85,1.85]) part(g,new THREE.BoxGeometry(3.7,.45,.13),'#fff8e9',[0,.28,z]) }
    return g
  }
  if(type==='market') {
    part(g,new THREE.BoxGeometry(3.2,.22,2.5),'#805b3d',[0,1.25,0])
    for(const x of [-1.45,1.45]) for(const z of [-1.05,1.05]) part(g,new THREE.CylinderGeometry(.07,.09,2.5,8),'#704b35',[x,1.25,z])
    part(g,new THREE.ConeGeometry(1.9,1.05,4),'#b43e49',[0,2.85,0]).rotation.y=Math.PI/4
    part(g,new THREE.BoxGeometry(2.6,.55,.65),'#c78b45',[0,.9,.15]); return g
  }
  if(type==='fountain') { part(g,new THREE.CylinderGeometry(1.35,1.45,.45,24),'#91a6b6',[0,.25,0]); part(g,new THREE.CylinderGeometry(.95,.95,.12,24),'#78c5df',[0,.53,0]); part(g,new THREE.CylinderGeometry(.28,.38,1.25,16),'#aebbc4',[0,.95,0]); part(g,new THREE.SphereGeometry(.34,16,12),'#9bdcf0',[0,1.65,0]); return g }
  if(type==='bench') { part(g,new THREE.BoxGeometry(2.2,.18,.62),'#9a6039',[0,.72,0]); part(g,new THREE.BoxGeometry(2.2,.75,.16),'#9a6039',[0,1.12,-.22]); for(const x of [-.82,.82]) part(g,new THREE.BoxGeometry(.16,.7,.16),'#51423a',[x,.38,0]); return g }
  if(type==='fence') { part(g,new THREE.BoxGeometry(3.45,.14,.14),'#98633e',[0,.95,0]); part(g,new THREE.BoxGeometry(3.45,.14,.14),'#98633e',[0,.48,0]); for(let x=-1.55;x<=1.56;x+=.78) part(g,new THREE.BoxGeometry(.16,1.2,.18),'#b17a4d',[x,.58,0]); return g }
  if(type==='sign') { part(g,new THREE.CylinderGeometry(.09,.12,2.3,10),'#785334',[0,1.15,0]); for(let i=0;i<3;i++) part(g,new THREE.BoxGeometry(1.3,.34,.12),['#b7474b','#3e719c','#3d805c'][i],[i%2?-.12:.12,2.05-i*.43,.03]); return g }
  if(type==='gazebo') { for(const x of [-1,1]) for(const z of [-1,1]) part(g,new THREE.CylinderGeometry(.09,.12,2.35,10),'#81583c',[x,1.18,z]); part(g,new THREE.CylinderGeometry(2.05,2.05,.18,6),'#f2dfbd',[0,2.35,0]); part(g,new THREE.ConeGeometry(2.15,1.2,6),'#3f785d',[0,3.05,0]); return g }
  if(type==='arch') { for(const x of [-1.35,1.35]) { part(g,new THREE.CylinderGeometry(.25,.32,3.3,12),'#d94a4f',[x,1.65,0]); part(g,new THREE.CylinderGeometry(.27,.27,.16,12),'#fff8e9',[x,2.1,0]) }; part(g,new THREE.BoxGeometry(3.1,.55,.5),'#d94a4f',[0,3.2,0]); part(g,new THREE.BoxGeometry(2.8,.13,.55),'#fff8e9',[0,3.22,.27]); return g }
  return g
}

function makeItem(type) {
  if (type === 'house') return makeHouse()
  if (type === 'pine') { const p=makeTree(); p.scale.setScalar(.88); return p }
  if (['toyshop','bakery','post','workshop','townhall','inn','station','rink','pond','market','fountain','bench','fence','sign','gazebo','arch'].includes(type)) return makeSpecial(type)
  if (type === 'tree') return makeTree()
  if (type === 'santa') return makeSanta()
  if (type === 'elf') return makeElf()
  if (type === 'deer' || type === 'dog') return makeAnimal(type)
  if (type === 'snowman') return makeSnowman()
  if (type === 'lamp') return makeLamp()
  return new THREE.Group()
}
function makePathTile(type, connections) {
  const g = new THREE.Group()
  const road = type === 'road'
  const width = road ? 1.12 : .62
  const surface = road ? '#657887' : '#a77a55'
  const edge = road ? '#dce5eb' : '#e2c49c'
  // A central rounded junction plus arms in each connected direction.
  // Rebuilding neighbouring tiles makes straight roads, corners, T-junctions and crossroads.
  part(g, new THREE.BoxGeometry(CELL, .08, CELL), '#e9f1f5', [0, -.025, 0])
  part(g, new THREE.CylinderGeometry(width * .72, width * .72, .075, 24), surface, [0, .045, 0])
  const arms = [
    ['n', 0, -1], ['e', 1, 0], ['s', 0, 1], ['w', -1, 0],
  ]
  for (const [dir, dx, dz] of arms) {
    if (!connections.has(dir)) continue
    const length = CELL / 2 + width * .22
    const arm = part(g, new THREE.BoxGeometry(dir === 'e' || dir === 'w' ? length : width, .075, dir === 'n' || dir === 's' ? length : width), surface, [dx * length * .43, .045, dz * length * .43])
    arm.rotation.y = 0
  }
  // Subtle paving marks make the two surface types easy to distinguish.
  if (road) {
    for (const z of [-.32, 0, .32]) part(g, new THREE.BoxGeometry(.055,.012,.18), '#dce5eb', [0,.09,z])
  } else {
    for (const z of [-.42, 0, .42]) part(g, new THREE.BoxGeometry(.46,.012,.035), '#d9b58b', [0,.09,z])
  }
  return g
}
export default function VillageBuilder({ onClose, onFinish }) {
  const mount = useRef(null), stageRef = useRef(null), objects = useRef([]), walkers = useRef([]), routeRef = useRef([]), pathMapRef = useRef(null), occupiedRef = useRef(new Set()), orbitRef = useRef(null), exploreRef = useRef(false)
  const selectedRef = useRef('road'), drawing = useRef(false), lastCell = useRef('')
  const movingObjectRef = useRef(null)
  const [movingObject, setMovingObject] = useState(false)
  const [selected, setSelected] = useState('road')
  const [count, setCount] = useState(0)
  const [pathCount, setPathCount] = useState(0)
  const [exploring, setExploring] = useState(false)
  const [category, setCategory] = useState('Roads')
  const [message, setMessage] = useState('Choose Road or Path, then drag to draw. Tiles join automatically.')
  selectedRef.current = selected
  exploreRef.current = exploring

  useEffect(() => {
    const stage = new Stage(mount.current, { fov: 43, position: [18, 23, 25], lookAt: [0, 0, 0] })
    stageRef.current = stage
    const orbit = new OrbitControls(stage.camera, stage.renderer.domElement)
    orbit.target.set(0, 0, 0); orbit.enableDamping = true; orbit.dampingFactor = .07
    orbit.minDistance = 12; orbit.maxDistance = 58; orbit.maxPolarAngle = Math.PI * .48
    orbit.enabled = false; orbitRef.current = orbit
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
    const grid = new THREE.GridHelper(46.2, 22, '#bfd0dc', '#d1dee7')
    grid.position.y = .006
    grid.material.transparent = true; grid.material.opacity = .48
    stage.scene.add(grid)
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
      if (!ray.ray.intersectPlane(plane, hit) || Math.abs(hit.x) > 22 || Math.abs(hit.z) > 22) return null
      const x = Math.round(hit.x / CELL), z = Math.round(hit.z / CELL)
      return { x, z, key: x + ',' + z }
    }
    const paintPath = (cell) => {
      if (!cell || occupiedRef.current.has(cell.key)) { if (cell && occupiedRef.current.has(cell.key)) setMessage('That square is occupied by a building or decoration.'); return }
      const type = selectedRef.current
      if (placedPaths.has(cell.key)) {
        if (placedPaths.get(cell.key).userData.pathType === type) return
        setMessage('Roads and paths can cross-connect.'); 
      }
      const rebuildTile = (x, z) => {
        const key = x + ',' + z, existing = placedPaths.get(key)
        if (!existing) return
        const dirs = new Set()
        if (placedPaths.has(x + ',' + (z - 1))) dirs.add('n')
        if (placedPaths.has((x + 1) + ',' + z)) dirs.add('e')
        if (placedPaths.has(x + ',' + (z + 1))) dirs.add('s')
        if (placedPaths.has((x - 1) + ',' + z)) dirs.add('w')
        const replacement = makePathTile(existing.userData.pathType, dirs)
        replacement.userData.pathType = existing.userData.pathType
        replacement.position.copy(existing.position)
        stage.scene.remove(existing)
        const idx = objects.current.indexOf(existing)
        if (idx >= 0) objects.current[idx] = replacement
        placedPaths.set(key, replacement)
        stage.scene.add(replacement)
        existing.traverse(node => { node.geometry?.dispose(); if (node.material) (Array.isArray(node.material) ? node.material : [node.material]).forEach(m => m.dispose()) })
      }
      if (!placedPaths.has(cell.key)) {
        const tile = makePathTile(type, new Set())
        tile.position.set(cell.x * CELL, 0, cell.z * CELL)
        tile.userData.pathType = type
        stage.scene.add(tile); objects.current.push(tile); placedPaths.set(cell.key, tile)
        route.push({ x: tile.position.x, z: tile.position.z })
      }
      ;[[cell.x,cell.z],[cell.x,cell.z-1],[cell.x+1,cell.z],[cell.x,cell.z+1],[cell.x-1,cell.z]].forEach(([x,z]) => rebuildTile(x,z))
      setPathCount(placedPaths.size)
      setMessage('Connected! Add more tiles from any side to make bends, T-junctions and crossroads.')
    }
    const findObjectAt = (cell) => {
      if (!cell) return null
      const hitKey = cell.key
      const object = objects.current.find(candidate => candidate.userData?.buildCells?.includes(hitKey))
      return object || null
    }
    const moveObjectTo = (object, cell) => {
      if (!object || !cell) return false
      const footprint = object.userData.buildCells || []
      const isLarge = footprint.length > 1
      const anchorX = isLarge ? Math.round(cell.x / 2) * 2 : cell.x
      const anchorZ = isLarge ? Math.round(cell.z / 2) * 2 : cell.z
      const nextCells = isLarge ? [[anchorX,anchorZ],[anchorX+1,anchorZ],[anchorX,anchorZ+1],[anchorX+1,anchorZ+1]] : [[anchorX,anchorZ]]
      const nextKeys = nextCells.map(([x,z]) => x+','+z)
      if (nextKeys.some(key => (occupiedRef.current.has(key) && !footprint.includes(key)) || placedPaths.has(key))) {
        setMessage('There is not enough clear space there. Choose an empty area.'); return false
      }
      footprint.forEach(key => occupiedRef.current.delete(key))
      nextKeys.forEach(key => occupiedRef.current.add(key))
      object.userData.buildCells = nextKeys
      object.position.set((anchorX + (isLarge ? .5 : 0)) * CELL, 0, (anchorZ + (isLarge ? .5 : 0)) * CELL)
      setMessage('Building moved. You can move another one or explore your village.')
      return true
    }
    const placeObject = (cell) => {
      if (!cell || exploreRef.current) return
      if (movingObjectRef.current) {
        if (moveObjectTo(movingObjectRef.current, cell)) { movingObjectRef.current = null; setMovingObject(false) }
        return
      }
      const item = selectedRef.current
      if (item === 'path' || item === 'road') { paintPath(cell); return }
      const large = BUILDINGS.has(item)
      const anchorX = large ? Math.round(cell.x / 2) * 2 : cell.x
      const anchorZ = large ? Math.round(cell.z / 2) * 2 : cell.z
      const footprint = large ? [[anchorX,anchorZ],[anchorX+1,anchorZ],[anchorX,anchorZ+1],[anchorX+1,anchorZ+1]] : [[anchorX,anchorZ]]
      if (footprint.some(([x,z]) => occupiedRef.current.has(x+','+z) || placedPaths.has(x+','+z))) { setMessage(large ? 'That large building needs a clear 2 × 2 area.' : 'That small square is already used.'); return }
      const object = makeItem(item)
      object.position.set((anchorX + (large ? .5 : 0)) * CELL, 0, (anchorZ + (large ? .5 : 0)) * CELL)
      if (!large) object.scale.setScalar(['santa','elf','deer','dog'].includes(item) ? .68 : .5)
      footprint.forEach(([x,z]) => occupiedRef.current.add(x+','+z))
      object.userData.buildCells = footprint.map(([x,z]) => x+','+z)
      object.rotation.y = large ? 0 : Math.random() * Math.PI * 2
      stage.scene.add(object); objects.current.push(object)
      setCount(v => v + 1)
      if (item === 'santa' || item === 'elf' || item === 'deer' || item === 'dog') walkersLocal.push({ object, offset: 0 })
      setMessage(item === 'santa' || item === 'elf' || item === 'deer' || item === 'dog' ? 'Your character will walk along your paths.' : 'Placed! Add more decorations to your village.')
    }
    const pointerDown = (event) => {
      if (exploreRef.current) return
      const cell = getCell(event)
      if (movingObjectRef.current) { placeObject(cell); return }
      if (selectedRef.current === 'path' || selectedRef.current === 'road') { drawing.current = true; el.setPointerCapture?.(event.pointerId); lastCell.current = cell?.key || ''; paintPath(cell) }
      else if (selectedRef.current === 'move') {
        const target = findObjectAt(cell)
        if (target) {
          movingObjectRef.current = target; setMovingObject(true)
          setMessage('Move mode: tap an empty grid square to place this building or decoration.')
        } else setMessage('Tap one of your buildings or decorations first.')
      } else placeObject(cell)
    }
    const pointerMove = (event) => {
      if (exploreRef.current || !drawing.current || !(selectedRef.current === 'path' || selectedRef.current === 'road')) return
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
      orbit.update()
      snow.update(dt)
      if (route.length > 1) {
        const movingCount = Math.min(walkersLocal.length, Math.max(1, Math.floor(route.length * .6)))
        walkersLocal.forEach((walker, index) => {
          if (index >= movingCount) return
          const spacing = 1 / movingCount
          const travel = (stage.clock.elapsedTime * .18 + index * (route.length / movingCount)) % route.length
          const a = Math.floor(travel) % route.length, b = (a + 1) % route.length, t = travel - Math.floor(travel)
          const from = route[a], to = route[b]
          walker.object.position.set(THREE.MathUtils.lerp(from.x, to.x, t), 0, THREE.MathUtils.lerp(from.z, to.z, t))
          const dx = to.x - from.x, dz = to.z - from.z
          if (dx || dz) walker.object.rotation.y = Math.atan2(dx, dz)
          walker.object.position.y = Math.abs(Math.sin(stage.clock.elapsedTime * 2.5 + index)) * .035
        })
      }
      stage.render()
    }
    animate()
    return () => {
      alive = false; cancelAnimationFrame(frame)
      el.removeEventListener('pointerdown', pointerDown); el.removeEventListener('pointermove', pointerMove)
      window.removeEventListener('pointerup', pointerUp)
      orbit.dispose(); orbitRef.current = null; stage.dispose(); stageRef.current = null; objects.current = []; walkers.current = []; occupiedRef.current.clear()
    }
  }, [])

  const clear = () => {
    const stage = stageRef.current
    objects.current.forEach(object => {
      stage?.scene.remove(object)
      object.traverse(node => { node.geometry?.dispose(); if (node.material) (Array.isArray(node.material) ? node.material : [node.material]).forEach(m => m.dispose()) })
    })
    objects.current = []; walkers.current = []; routeRef.current.length = 0; pathMapRef.current?.clear(); occupiedRef.current.clear()
    setCount(0); setPathCount(0); movingObjectRef.current=null; setMovingObject(false); setMessage('Village cleared. Draw a fresh path to get started.')
  }
  const activeTool = selected === 'move' ? ['Move item','move','Tap a building, then tap its new position.','Edit'] : TOOLS.find(item => item[1] === selected)
  const categories = ['Roads','Buildings','Nature','Characters','Decorations','Edit']
  const visibleTools = category === 'Edit' ? [['Move building / decoration','move','Tap an item, then tap its new position.','Edit']] : TOOLS.filter(item => item[3] === category)
  return (
    <GameShell title="Build your Christmas Village" emoji="🏘️" onClose={onClose} badge={<span className="chip">{count} items · {pathCount} path tiles</span>}>
      <div className="village-builder-v2">
        <div className="village-canvas" ref={mount}><div className="village-explore-hint">{exploring ? "EXPLORE MODE · Drag to look around · Scroll to zoom" : movingObject ? "MOVE MODE · Tap an empty square to place selected item" : "BUILD MODE · Choose an item, then tap a grid square"}</div></div>
        <aside className="village-toolbar">
          <div className="village-toolbar-heading"><strong>Village workshop</strong><small>BUILD YOUR OWN NORTH POLE</small></div>
          <div className="village-categories">{categories.map(name => <button key={name} className={category === name ? 'active' : ''} onClick={() => { setCategory(name); const first=TOOLS.find(t=>t[3]===name); if(first){setSelected(first[1]);setMessage(first[2])} }}>{name}</button>)}</div>
          <div className="village-tool-grid">
            {visibleTools.map(([label, id]) => <button key={id} className={selected === id ? 'selected' : ''} onClick={() => { setSelected(id); setMovingObject(false); movingObjectRef.current=null; setMessage(id === 'move' ? 'Tap a building or decoration, then tap an empty square to move it.' : id === 'path' || id === 'road' ? 'Drag across the small grid squares. Roads automatically form curves and junctions.' : 'Tap an empty grid square to place ' + label.toLowerCase() + '.') }}><span>{id === 'move' ? '↔' : id === 'path' || id === 'road' ? '▰' : id === 'house' ? '⌂' : id === 'santa' ? '🎅' : id === 'elf' ? '🧝' : id === 'deer' ? '🦌' : id === 'dog' ? '🐕' : id === 'tree' || id === 'pine' ? '🎄' : id === 'snowman' ? '☃' : id === 'toyshop' ? '🧸' : id === 'bakery' ? '🥐' : id === 'post' ? '✉' : id === 'workshop' ? '🛠' : id === 'station' ? '🚂' : id === 'rink' ? '❄' : id === 'pond' ? '◉' : id === 'fountain' ? '♒' : id === 'bench' ? '▤' : id === 'fence' ? '╫' : id === 'sign' ? '↗' : '✧'}</span>{label}</button>)}
          </div>
          <div className="village-instructions"><span className="village-instruction-icon">✦</span><div><strong>{activeTool?.[0]}</strong><p>{message}</p></div></div>
          <div className="village-toolbar-actions"><button onClick={() => { const next=!exploring; setExploring(next); if(orbitRef.current) orbitRef.current.enabled=next; drawing.current=false; setMessage(next ? "Explore mode: drag to orbit and scroll to zoom." : "Build mode restored. Tap an empty grid square to place items.") }}>{exploring ? "Return to build" : "Explore 3D village"}</button><button onClick={clear}>Clear build</button><button className="village-finish" onClick={() => onFinish(Math.min(10, Math.max(1, Math.floor((count + pathCount) / 3))))}>Finish village</button></div>
        </aside>
      </div>
    </GameShell>
  )
}

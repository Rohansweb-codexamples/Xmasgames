import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Stage, makeSky, makeSnow } from '../three/helpers'
import GameShell from '../components/GameShell'

const ITEMS=[['House','house'],['Elf','elf'],['Santa','santa'],['Reindeer','deer'],['Snowman','snowman'],['Tree','tree'],['Puppy','dog'],['Penguin','penguin']]
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8})
function makeItem(type){
 const g=new THREE.Group(), add=(geo,c,x,y,z,scale=[1,1,1])=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(...scale);g.add(m);return m}
 if(type==='house'){add(new THREE.BoxGeometry(2.5,1.8,2.2),0xe9c7a1,0,.9,0);const r=add(new THREE.ConeGeometry(2,1.5,4),0xb83d4b,0,2.45,0);r.rotation.y=Math.PI/4;add(new THREE.BoxGeometry(.55,1,.08),0x75452e,0,.5,1.13);for(const x of [-.7,.7])add(new THREE.BoxGeometry(.45,.45,.08),0xffd66f,x,1.2,1.13)}
 else if(type==='tree'){add(new THREE.CylinderGeometry(.16,.22,1,8),0x80502d,0,.5,0);for(let i=0;i<3;i++)add(new THREE.ConeGeometry(1.1-i*.25,1.35,10),0x18764c,0,1.25+i*.72,0);add(new THREE.OctahedronGeometry(.28),0xffd45c,0,3.5,0)}
 else if(type==='snowman'){add(new THREE.SphereGeometry(.72,16,12),0xf7fbff,0,.72,0);add(new THREE.SphereGeometry(.5,16,12),0xf7fbff,0,1.65,0);add(new THREE.SphereGeometry(.32,16,12),0xf7fbff,0,2.25,0);add(new THREE.ConeGeometry(.09,.38,8),0xff8c24,0,2.25,.32).rotation.x=Math.PI/2;add(new THREE.CylinderGeometry(.27,.27,.3,12),0x252b3d,0,2.65,0)}
 else {const deer=type==='deer',santa=type==='santa',penguin=type==='penguin',dog=type==='dog';const coat=santa?0xd93436:deer||dog?0x94613d:penguin?0x242b3d:0x23945b;add(new THREE.SphereGeometry(.58,16,12),coat,0,.72,0,[.9,1.1,.7]);add(new THREE.SphereGeometry(.38,16,12),penguin?0xf4f5f6:0xf1c6a1,0,1.55,0);if(santa||type==='elf')add(new THREE.ConeGeometry(.34,.7,12),santa?0xd93436:0x23945b,0,2.05,0);if(deer){add(new THREE.ConeGeometry(.08,.65,7),0x8b603d,-.2,2.05,0);add(new THREE.ConeGeometry(.08,.65,7),0x8b603d,.2,2.05,0)}if(penguin)add(new THREE.ConeGeometry(.12,.32,7),0xffa52b,0,1.48,.38);for(const x of [-.18,.18])add(new THREE.SphereGeometry(.045,8,6),0x171717,x,1.62,.32)}
 return g
}
export default function VillageBuilder({onClose,onFinish}){
 const mount=useRef(null),stageRef=useRef(null),objects=useRef([]),selectedRef=useRef('house')
 const [selected,setSelected]=useState('house'),[count,setCount]=useState(0)
 selectedRef.current=selected
 useEffect(()=>{
  const stage=new Stage(mount.current,{fov:48,position:[13,15,20],lookAt:[0,0,0]});stageRef.current=stage
  stage.scene.background=makeSky('#10264b','#8fc7ed');stage.scene.add(new THREE.HemisphereLight(0xffffff,0x71809a,1.7))
  const sun=new THREE.DirectionalLight(0xffedce,2);sun.position.set(8,18,10);stage.scene.add(sun)
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(42,42),mat(0xeaf5ff));ground.rotation.x=-Math.PI/2;ground.position.y=-.04;stage.scene.add(ground)
  const grid=new THREE.GridHelper(40,20,0x8ab2d5,0xc6d9e9);grid.position.y=.01;stage.scene.add(grid)
  const snow=makeSnow({count:500,area:42,height:18,size:.12});stage.scene.add(snow.points)
  const ray=new THREE.Raycaster(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3(),el=stage.renderer.domElement
  const place=e=>{const r=el.getBoundingClientRect();pointer.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(pointer,stage.camera);if(!ray.ray.intersectPlane(plane,hit)||Math.abs(hit.x)>18||Math.abs(hit.z)>18)return;const obj=makeItem(selectedRef.current);obj.position.set(Math.round(hit.x/2)*2,0,Math.round(hit.z/2)*2);obj.rotation.y=Math.random()*Math.PI*2;stage.scene.add(obj);objects.current.push(obj);setCount(objects.current.length)}
  el.addEventListener('pointerdown',place);let raf=0,alive=true
  const animate=()=>{if(!alive)return;raf=requestAnimationFrame(animate);snow.update(.016);stage.render()};animate()
  return()=>{alive=false;cancelAnimationFrame(raf);el.removeEventListener('pointerdown',place);stage.dispose();stageRef.current=null;objects.current=[]}
 },[])
 const clear=()=>{const scene=stageRef.current?.scene;objects.current.forEach(o=>{scene?.remove(o);o.traverse(n=>{n.geometry?.dispose();if(n.material)n.material.dispose()})});objects.current=[];setCount(0)}
 return <GameShell title="Build your Christmas Village" emoji="🏘️" onClose={onClose} badge={<span className="chip">{count} decorations placed</span>}><div className="village-builder"><div className="builder-scene" ref={mount}/><div className="builder-tools"><strong>Choose what to place</strong><div className="builder-items">{ITEMS.map(([label,id])=><button key={id} className={selected===id?'active':''} onClick={()=>setSelected(id)}>{label}</button>)}</div><p>Tap or click the snowy ground to place houses, elves, Santa and animals. Make your own little 3D Christmas village.</p><div className="builder-actions"><button onClick={clear}>Clear village</button><button className="primary" onClick={()=>onFinish(Math.min(10,Math.max(1,Math.floor(count/2))))}>Finish village</button></div></div></div></GameShell>
}
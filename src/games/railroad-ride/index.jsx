import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const shell = { position:'relative', width:'100%', height:'100%', minHeight:460, overflow:'hidden', background:'#9bc9e8' }
const hud = { position:'absolute', zIndex:2, top:14, left:'50%', transform:'translateX(-50%)', padding:'10px 18px', borderRadius:18, background:'rgba(9,35,55,.82)', color:'#fff', fontWeight:900, boxShadow:'0 5px 20px #17344c55', whiteSpace:'nowrap' }
const hint = { position:'absolute', zIndex:2, bottom:16, left:'50%', transform:'translateX(-50%)', padding:'10px 16px', borderRadius:16, background:'rgba(255,255,255,.9)', color:'#17344c', fontWeight:800, textAlign:'center', width:'max-content', maxWidth:'92%' }

function makeBox(w,h,d,color,x,y,z,material=true) {
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.86}))
  mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true
  return mesh
}
function RailroadScene({ onScore, onReady, onFinish, onError }) {
  const host=useRef(null)
  useEffect(()=>{
    let alive=true, frame=0, renderer, scene, camera, resize, click, last=0
    const gifts=[], wheels=[], trainParts=[]
    const ray=new THREE.Raycaster(), pointer=new THREE.Vector2()
    const start=()=>{
      try {
        scene=new THREE.Scene(); scene.background=new THREE.Color(0x9bc9e8); scene.fog=new THREE.Fog(0x9bc9e8,55,145)
        camera=new THREE.PerspectiveCamera(48,1,.1,220)
        // The ride looks straight down the centre of the track, like sitting at the front of the train.
        camera.position.set(0,7.2,19); camera.lookAt(0,2.4,-26)
        renderer=new THREE.WebGLRenderer({antialias:true,alpha:false})
        renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2)); renderer.shadowMap.enabled=true
        renderer.outputColorSpace=THREE.SRGBColorSpace; host.current.appendChild(renderer.domElement)
        scene.add(new THREE.HemisphereLight(0xe8f6ff,0x6e8059,2.1))
        const sun=new THREE.DirectionalLight(0xfff2d6,2.2); sun.position.set(-12,25,15); sun.castShadow=true; scene.add(sun)
        const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,220),new THREE.MeshStandardMaterial({color:0xeaf4f4,roughness:1}))
        ground.rotation.x=-Math.PI/2; ground.position.set(0,-.12,-42); ground.receiveShadow=true; scene.add(ground)
        const trackBase=makeBox(5,.24,150,0x514b48,0,.05,-48); scene.add(trackBase)
        for(let z=24;z>-122;z-=2.15){
          const sleeper=makeBox(5.2,.18,.48,0x684b36,0,.22,z); scene.add(sleeper)
        }
        for(const x of [-1.75,1.75]){
          const rail=makeBox(.22,.28,155,0x8c969b,x,.42,-48); scene.add(rail)
          const shine=makeBox(.08,.04,155,0xd8e1e4,x,.58,-48); scene.add(shine)
        }
        // A handmade winter village frames the railway without obscuring the view ahead.
        for(let side of [-1,1]) for(let i=0;i<13;i++){
          const z=16-i*10.5, x=side*(8+(i%3)*2)
          const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.2,7),new THREE.MeshStandardMaterial({color:0x76513b})); trunk.position.set(x,1,z); scene.add(trunk)
          for(let tier=0;tier<3;tier++){
            const pine=new THREE.Mesh(new THREE.ConeGeometry(1.7-tier*.25,3.2,7),new THREE.MeshStandardMaterial({color:tier===0?0x1d694d:0x2c805b})); pine.position.set(x,2.5+tier*1.35,z); pine.castShadow=true; scene.add(pine)
          }
          if(i%3===1){
            const house=makeBox(3.4,2.5,3.2,i%2?0xc65b4e:0xe0b65e,side*(13+(i%2)*2),1.25,z-3); scene.add(house)
            const roof=new THREE.Mesh(new THREE.ConeGeometry(2.8,1.8,4),new THREE.MeshStandardMaterial({color:0x65434b})); roof.rotation.y=Math.PI/4; roof.position.set(side*(13+(i%2)*2),3.25,z-3); scene.add(roof)
            const window=makeBox(.65,.8,.08,0xffe5a2,side*(13+(i%2)*2),1.55,z-1.35); scene.add(window)
          }
        }
        // Build an original little locomotive ahead of the viewer.
        const train=new THREE.Group(); scene.add(train); train.position.set(0,0,-53)
        const body=makeBox(2.7,1.65,4.5,0xc63e3e,0,1.65,0); train.add(body)
        const cab=makeBox(2.35,1.8,1.8,0x2e7185,0,3.2,-1.1); train.add(cab)
        const roof=makeBox(2.8,.25,2.2,0x253b50,0,4.2,-1.1); train.add(roof)
        const boiler=new THREE.Mesh(new THREE.CylinderGeometry(.78,.78,3.4,16),new THREE.MeshStandardMaterial({color:0xb93d38,metalness:.25,roughness:.5})); boiler.rotation.x=Math.PI/2; boiler.position.set(0,2.25,1.55); train.add(boiler)
        const front=new THREE.Mesh(new THREE.CylinderGeometry(.92,.92,.32,16),new THREE.MeshStandardMaterial({color:0xe4b64f,metalness:.55,roughness:.35})); front.rotation.x=Math.PI/2; front.position.set(0,2.25,3.25); train.add(front)
        const chimney=makeBox(.48,.95,.48,0x253b50,0,3.25,2.35); train.add(chimney)
        for(const x of [-1.22,1.22]) for(const z of [-1.2,1.25]){
          const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,.22,20),new THREE.MeshStandardMaterial({color:0x202d38,metalness:.45})); wheel.rotation.z=Math.PI/2; wheel.position.set(x,.85,z); train.add(wheel); wheels.push(wheel)
        }
        const headlight=new THREE.PointLight(0xffe7a6,3,16); headlight.position.set(0,2.2,3.7); train.add(headlight)
        trainParts.push(train)
        // Eight bright gift boxes sit on the snowy verges beside the track.
        const giftColors=[0xe64c5a,0x2c9b72,0x477fce,0xe5b64e,0x9a68c9,0xf08a48,0x39aeb0,0xd96eaa]
        for(let i=0;i<8;i++){
          const gift=new THREE.Group()
          const color=giftColors[i]
          const box=makeBox(1.05,.82,.9,color,0,0,0); gift.add(box)
          const ribbon1=makeBox(.18,.86,.94,0xffe8a6,0,0,0); gift.add(ribbon1)
          const ribbon2=makeBox(1.08,.86,.16,0xffe8a6,0,0,0); gift.add(ribbon2)
          const bow=new THREE.Mesh(new THREE.TorusGeometry(.22,.07,6,12),new THREE.MeshStandardMaterial({color:0xffe8a6})); bow.position.y=.53; gift.add(bow)
          gift.position.set((i%2?1:-1)*(3.3+(i%3)*.35),.9,12-i*15); gift.userData={kind:'gift',collected:false,phase:i*.8}; scene.add(gift); gifts.push(gift)
        }
        resize=()=>{
          if(!host.current)return
          const w=host.current.clientWidth,h=host.current.clientHeight
          renderer.setSize(w,h,false); camera.aspect=w/Math.max(1,h); camera.updateProjectionMatrix()
        }; resize(); window.addEventListener('resize',resize)
        click=e=>{
          const rect=renderer.domElement.getBoundingClientRect()
          pointer.x=((e.clientX-rect.left)/rect.width)*2-1; pointer.y=-((e.clientY-rect.top)/rect.height)*2+1
          ray.setFromCamera(pointer,camera)
          const hit=ray.intersectObjects(gifts.filter(g=>!g.userData.collected),true)[0]
          if(!hit)return
          let gift=hit.object; while(gift.parent && !gift.userData.phase && gift.parent!==scene)gift=gift.parent
          if(gift.userData.collected)return
          gift.userData.collected=true; gift.visible=false; onScore(v=>v+1)
          if(gifts.every(g=>g.userData.collected))onFinish()
        }
        renderer.domElement.addEventListener('pointerdown',click)
        onReady()
        const animate=now=>{
          if(!alive)return
          frame=requestAnimationFrame(animate); const dt=Math.min((now-last)/1000,.05); last=now
          train.position.z=-53+Math.sin(now*.00028)*2.4
          train.rotation.y=Math.sin(now*.0004)*.025
          wheels.forEach(w=>w.rotation.x+=dt*4)
          gifts.forEach(g=>{if(!g.userData.collected){g.rotation.y=Math.sin(now*.001+g.userData.phase)*.18;g.position.y=.9+Math.sin(now*.002+g.userData.phase)*.13}})
          renderer.render(scene,camera)
        }; frame=requestAnimationFrame(animate)
      }catch(err){if(alive)onError(err?.message||'The 3D railway could not start.')}
    }
    start()
    return ()=>{
      alive=false; cancelAnimationFrame(frame); window.removeEventListener('resize',resize)
      if(renderer?.domElement&&click)renderer.domElement.removeEventListener('pointerdown',click)
      renderer?.dispose(); if(renderer?.domElement?.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement)
      scene?.traverse(o=>{o.geometry?.dispose(); if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose()})
    }
  },[onScore,onReady,onFinish,onError])
  return <div ref={host} style={{position:'absolute',inset:0}}/>
}
export default function RailroadRide({onClose,onFinish}){
  const [score,setScore]=useState(0),[ready,setReady]=useState(false),[error,setError]=useState(''),[finished,setFinished]=useState(false)
  const scoreRef=useRef(setScore),readyRef=useRef(()=>setReady(true)),finishRef=useRef(()=>setFinished(true)),errorRef=useRef(setError)
  if(finished)return <GameShell title="Winter Express" emoji="" onClose={onClose}><div style={{minHeight:460,display:'grid',placeItems:'center',background:'#e8f4f7'}}><ResultCard title="All presents collected!" subtitle="You found every gift along the winter railway." stars={3} onReplay={()=>{setScore(0);setReady(false);setError('');setFinished(false)}} onDone={()=>onFinish(3)}/></div></GameShell>
  return <GameShell title="Winter Express" emoji="" onClose={onClose} badge={<span className="chip">Gifts {score}/8</span>}><div style={shell}><RailroadScene onScore={scoreRef.current} onReady={readyRef.current} onFinish={finishRef.current} onError={errorRef.current}/><div style={hud}>WINTER EXPRESS · {score}/8</div>{!ready&&!error&&<div style={hint}>Preparing the railway…</div>}{ready&&!finished&&<div style={hint}>Look straight down the track and tap the floating presents.</div>}{error&&<div style={hint}>{error}</div>}</div></GameShell>
}

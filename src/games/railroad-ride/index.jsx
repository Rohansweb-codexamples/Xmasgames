import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'
const shell={position:'relative',width:'100%',height:'100%',minHeight:460,overflow:'hidden',background:'#8fc9e9'}
const hud={position:'absolute',zIndex:2,top:14,left:'50%',transform:'translateX(-50%)',padding:'10px 18px',borderRadius:18,background:'rgba(9,35,55,.86)',color:'#fff',fontWeight:900,whiteSpace:'nowrap'}
const hint={position:'absolute',zIndex:2,bottom:14,left:'50%',transform:'translateX(-50%)',padding:'10px 16px',borderRadius:16,background:'rgba(255,255,255,.94)',color:'#17344c',fontWeight:800,textAlign:'center',width:'max-content',maxWidth:'92%'}
function box(w,h,d,color,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.8}));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m}
function RailroadScene({onScore,onFinish,onError}){
 const host=useRef(null)
 useEffect(()=>{
  let alive=true,raf=0,renderer,scene,camera,resize,down
  const clock=new THREE.Clock(),segments=[],trees=[],gifts=[],ray=new THREE.Raycaster(),pointer=new THREE.Vector2()
  try{
   scene=new THREE.Scene();scene.background=new THREE.Color(0x8fc9e9);scene.fog=new THREE.Fog(0x8fc9e9,35,145)
   camera=new THREE.PerspectiveCamera(72,1,.1,220);camera.position.set(0,2.8,8);camera.lookAt(0,2,-22)
   renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.domElement.style.touchAction='none';host.current.appendChild(renderer.domElement)
   scene.add(new THREE.HemisphereLight(0xeaf7ff,0x64754d,2));const sun=new THREE.DirectionalLight(0xfff0d1,2);sun.position.set(-10,25,10);scene.add(sun)
   const ground=new THREE.Mesh(new THREE.PlaneGeometry(240,260),new THREE.MeshStandardMaterial({color:0xe9f3f5}));ground.rotation.x=-Math.PI/2;ground.position.set(0,-2,-65);scene.add(ground)
   for(let i=0;i<18;i++){const g=new THREE.Group();g.position.z=-i*10;g.add(box(5,.18,10,0x665448,0,-.42,0));for(const x of [-1.65,1.65]){g.add(box(.22,.24,10,0x89969d,x,-.2,0));g.add(box(.08,.04,10,0xe0e7e8,x,-.06,0))}for(let z=-4.5;z<=4.5;z+=1.5)g.add(box(5,.15,.34,0x79543b,0,-.28,z));scene.add(g);segments.push(g)}
   const arches=[];for(let i=0;i<9;i++){const arch=new THREE.Group();for(const x of [-4.5,4.5]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,8,10),new THREE.MeshStandardMaterial({color:0x8c4b45}));p.position.set(x,3.4,0);arch.add(p)}const top=new THREE.Mesh(new THREE.TorusGeometry(4.5,.22,8,24,Math.PI),new THREE.MeshStandardMaterial({color:0xf1d18a,emissive:0x9b6424,emissiveIntensity:.4}));top.position.y=3.4;top.rotation.z=Math.PI;arch.add(top);arch.position.z=-25-i*23;scene.add(arch);arches.push(arch)}
   for(const side of [-1,1])for(let i=0;i<34;i++){const g=new THREE.Group(),x=side*(7+Math.random()*9),z=-Math.random()*190;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.25,1.7,7),new THREE.MeshStandardMaterial({color:0x79513a}));trunk.position.y=.85;g.add(trunk);for(let j=0;j<3;j++){const pine=new THREE.Mesh(new THREE.ConeGeometry(1.4-j*.2,2.6,7),new THREE.MeshStandardMaterial({color:j===0?0x176747:0x287d56}));pine.position.y=2+j*1.1;g.add(pine)}g.position.set(x,-.4,z);scene.add(g);trees.push(g)}

   const landmarks=[]
   const workshop=new THREE.Group()
   workshop.add(box(13,7,7,0x9b463b,0,3.5,0))
   const workshopRoof=new THREE.Mesh(new THREE.ConeGeometry(9.5,5,4),new THREE.MeshStandardMaterial({color:0x315f83,roughness:.8}));workshopRoof.rotation.y=Math.PI/4;workshopRoof.position.y=9;workshop.add(workshopRoof)
   workshop.add(box(2.5,3.8,.25,0x5a3029,0,1.9,3.63))
   for(const x of [-4,4]){workshop.add(box(1.8,1.8,.22,0xffd77b,x,4,3.65));const glow=new THREE.PointLight(0xffb84d,3,12);glow.position.set(x,4,4.4);workshop.add(glow)}
   workshop.add(box(7,1.1,.35,0xf2c65c,0,7,3.8))
   workshop.position.set(-12,-.3,-92);scene.add(workshop);landmarks.push({mesh:workshop,reset:-332})
   for(let i=0;i<7;i++){const pile=new THREE.Group();for(let j=0;j<3;j++)pile.add(box(1.1,.9,.9,[0xd9434b,0x2e9d6e,0xe8b94f][(i+j)%3],0,j*.85,0));pile.position.set(-19+(i%3)*2,-.4,-78-i*3);scene.add(pile);landmarks.push({mesh:pile,reset:-318-i*3})}
   const square=new THREE.Group()
   square.add(box(28,.35,28,0xc6d3d7,0,-.4,0))
   for(const x of [-10,10]){square.add(box(7,6,6,0xd7a16b,x,3,-7));const roof=new THREE.Mesh(new THREE.ConeGeometry(5.5,3.4,4),new THREE.MeshStandardMaterial({color:0x9e3c3c}));roof.rotation.y=Math.PI/4;roof.position.set(x,7.5,-7);square.add(roof);square.add(box(1.5,2.8,.18,0xffd37c,x,1.5,-3.85))}
   const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.65,.9,7,10),new THREE.MeshStandardMaterial({color:0x765038}));trunk.position.set(0,3.2,0);square.add(trunk)
   for(let i=0;i<5;i++){const layer=new THREE.Mesh(new THREE.ConeGeometry(5.8-i*.75,4.4,10),new THREE.MeshStandardMaterial({color:i%2?0x14764e:0x21865a,roughness:.8}));layer.position.set(0,7+i*2.4,0);square.add(layer)}
   const star=new THREE.Mesh(new THREE.OctahedronGeometry(1.35),new THREE.MeshStandardMaterial({color:0xffd65a,emissive:0xffad24,emissiveIntensity:1.5}));star.position.set(0,19.4,0);square.add(star)
   for(let i=0;i<18;i++){const light=new THREE.Mesh(new THREE.SphereGeometry(.18,8,8),new THREE.MeshBasicMaterial({color:[0xffdf68,0xff5968,0x6de4ff][i%3]}));const a=i*2.4;light.position.set(Math.cos(a)*(2.2+i*.12),7+i*.68,Math.sin(a)*(2.2+i*.12));square.add(light)}
   square.position.set(8,-.1,-188);scene.add(square);landmarks.push({mesh:square,reset:-428})

   const palette=[0xe94f5d,0x2b9b72,0x4c83d2,0xe5b64e,0x9b6bc7,0xe98948,0x35aeb0,0xd96eaa]
   for(let i=0;i<8;i++){const g=new THREE.Group();g.add(box(.9,.75,.8,palette[i],0,0,0));g.add(box(.14,.8,.84,0xffe8a6,0,0,0));g.add(box(.94,.8,.13,0xffe8a6,0,0,0));g.position.set((i%2?1.25:-1.25),1.5,-24-i*14);g.userData={gift:true,got:false,phase:i};scene.add(g);gifts.push(g)}
   resize=()=>{if(!host.current)return;const w=host.current.clientWidth||1,h=host.current.clientHeight||1;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};resize();window.addEventListener('resize',resize)
   down=e=>{const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(gifts.filter(x=>!x.userData.got),true)[0];if(!hit)return;let obj=hit.object;while(obj.parent&&!obj.userData.gift)obj=obj.parent;if(!obj.userData.gift||obj.userData.got)return;obj.userData.got=true;obj.visible=false;onScore(v=>v+1);if(gifts.every(x=>x.userData.got))onFinish()}
   renderer.domElement.addEventListener('pointerdown',down)
   const animate=()=>{if(!alive)return;raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime,speed=26;segments.forEach(g=>{g.position.z+=speed*dt;if(g.position.z>12)g.position.z-=180});arches.forEach((g,i)=>{g.position.z+=speed*dt;if(g.position.z>16)g.position.z-=207;g.rotation.z=Math.sin(t*.6+i)*.025});trees.forEach(g=>{g.position.z+=speed*dt;if(g.position.z>14)g.position.z-=190});landmarks.forEach(o=>{o.mesh.position.z+=speed*dt;if(o.mesh.position.z>28)o.mesh.position.z=o.reset});gifts.forEach(g=>{if(g.userData.got)return;g.position.z+=speed*dt;g.position.y=1.3+Math.sin(t*3+g.userData.phase)*.24;g.rotation.y+=dt*1.6;if(g.position.z>12)g.position.z-=112});const dip=Math.sin(t*.9)*.7+Math.sin(t*1.8)*.18;camera.position.set(Math.sin(t*.25)*.18,2.8+dip,8);camera.rotation.z=Math.sin(t*.25)*.012;camera.lookAt(0,1.7+dip*.45,-24);renderer.render(scene,camera)}
   animate()
  }catch(e){onError(e?.message||'The coaster could not start.')}
  return()=>{alive=false;cancelAnimationFrame(raf);window.removeEventListener('resize',resize);if(renderer?.domElement&&down)renderer.domElement.removeEventListener('pointerdown',down);scene?.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose()});renderer?.dispose();if(renderer?.domElement?.parentNode)renderer.domElement.parentNode.removeChild(renderer.domElement)}
 },[onScore,onFinish,onError])
 return <div ref={host} style={{position:'absolute',inset:0}}/>
}
export default function RailroadRide({onClose,onFinish}){
 const [score,setScore]=useState(0),[error,setError]=useState(''),[finished,setFinished]=useState(false)
 const scoreRef=useRef(setScore),finishRef=useRef(()=>setFinished(true)),errorRef=useRef(setError)
 if(finished)return <GameShell title="Winter Express" onClose={onClose}><div style={{minHeight:460,display:'grid',placeItems:'center',background:'#e8f4f7'}}><ResultCard title="All presents collected!" subtitle="You raced through the winter hills and grabbed every gift." stars={3} onReplay={()=>{setScore(0);setFinished(false);setError('')}} onDone={()=>onFinish(3)}/></div></GameShell>
 return <GameShell title="Winter Express Roller Coaster" onClose={onClose} badge={<span className="chip">Gifts {score}/8</span>}><div style={shell}><RailroadScene onScore={scoreRef.current} onFinish={finishRef.current} onError={errorRef.current}/><div style={hud}>WINTER EXPRESS · {score}/8</div><div style={hint}>{error||'You are riding at speed! Watch the track rush beneath you and tap the floating gifts.'}</div></div></GameShell>
}
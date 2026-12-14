import {useEffect,useRef,useState} from 'react'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const ROOT='https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/codeboogie/'
const AUDIO_ROOT='https://raw.githubusercontent.com/google/santa-tracker-web/main/static/audio/'
const ELF_SOUNDS=[
 '755_43512988d2f89ed1835f4a9dc563644f_Elf_1.mp3',
 '756_e1238e08ed29850c77d2e0a11d36f44e_Elf_2.mp3',
 '757_8df9d4797bf279bc16e0a7397d3cd09c_Elf_3.mp3',
 '758_77440cf35838b92c1d5762a813e92a38_Elf_4.mp3',
 '759_0ab533758352815117b90513430cc228_Elf_5.mp3',
 '760_f6ba72863575d970fcabc9f9941d4637_Elf_6.mp3'
]
const AUDIO=[
 {bpm:120,play:'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/audio/8036_128804488e163a6aa6282a36f724b584_Codeboogie_120bpm.mp3',idle:'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/audio/8037_cedc0d9c25853797a4f2913adb585e09_Codeboogie_120bpm_idle.mp3'},
 {bpm:130,play:'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/audio/8039_5fb6d2a5738d04a3657c780dbf15c2ed_Codeboogie_130bpm.mp3',idle:'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/audio/8038_938d698bc5c2e57e75b153c6e5514e2b_Codeboogie_130bpm_idle.mp3'},
 {bpm:140,play:'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/audio/8041_00fe4789aac3d36aa7e916be8c265c7c_Codeboogie_140bpm_withRAP_2.mp3',idle:'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/audio/8040_ebae6a2016897c1dcb913d109e26f7a3_Codeboogie_140bpm_idle_2.mp3'}
]
const MOVES=[
 {id:'left',label:'POINT LEFT',step:'pointLeft',icon:'icons_point-left-white.svg',block:'block-point-left.svg'},
 {id:'right',label:'POINT RIGHT',step:'pointRight',icon:'icons_point-right-white.svg',block:'block-point-right.svg'},
 {id:'stepLeft',label:'STEP LEFT',step:'stepLeft',icon:'icons_step-left-white.svg',block:'block-step-left.svg'},
 {id:'stepRight',label:'STEP RIGHT',step:'stepRight',icon:'icons_step-right-white.svg',block:'block-step-right.svg'},
 {id:'jump',label:'JUMP',step:'jump',icon:'icons_jump-white.svg',block:'block-jump.svg'},
 {id:'splits',label:'SPLIT',step:'splits',icon:'icons_splits-white.svg',block:'block-splits.svg'},
 {id:'hip',label:'HIP SHAKE',step:'hip',icon:'icons_hip-shake-white.svg',block:'block-hip-shake.svg'}
]
const META={
 idle:{width:190,height:348,offsetX:481,offsetY:151,count:12},
 pointLeft:{width:194,height:345,offsetX:472,offsetY:154,count:48},
 pointRight:{width:240,height:345,offsetX:474,offsetY:154,count:48},
 stepLeft:{width:305,height:362,offsetX:396,offsetY:139,count:48},
 stepRight:{width:266,height:345,offsetX:478,offsetY:154,count:48},
 jump:{width:275,height:459,offsetX:441,offsetY:40,count:48},
 splits:{width:223,height:345,offsetX:443,offsetY:144,count:96},
 hip:{width:198,height:350,offsetX:468,offsetY:150,count:48}
}
const css=`
.cb{position:absolute;inset:0;background:#364189;color:#fff;font-family:Roboto,Arial,sans-serif;overflow:hidden}
.cb-grid{height:100%;display:grid;grid-template-columns:clamp(64px,7vw,100px) minmax(235px,34%) minmax(300px,1fr)}
.cb-tools{background:#4050a1;display:flex;flex-direction:column;align-items:center;gap:12px;padding:18px 6px;overflow:auto}
.cb-tool{width:clamp(58px,6vw,78px);height:clamp(58px,6vw,78px);padding:0;border:0;border-radius:12px;background:#9850a8;box-shadow:0 5px #643b89;cursor:grab;touch-action:none}
.cb-tool img{width:100%;height:100%;object-fit:contain}
.cb-tool:active{cursor:grabbing;transform:translateY(3px);box-shadow:0 2px #643b89}
.cb-trash{margin-top:auto;border:0;border-radius:50%;width:66px;height:66px;background:#263878;color:white;font-size:28px}
.cb-workspace{background:#364189;padding:18px 14px;overflow:auto;display:flex;flex-direction:column;gap:10px}
.cb-when{background:#f49a37;border-radius:12px 12px 5px 5px;padding:14px 16px;width:max-content;font-weight:900}
.cb-drop{min-height:180px;display:flex;flex-direction:column;gap:6px;padding:4px 0;flex:1}
.cb-drop.empty{border:2px dashed #ffffff50;border-radius:12px;align-items:center;justify-content:center;color:#d7ddff;text-align:center;padding:18px}
.cb-block{min-height:54px;display:flex;align-items:center;gap:8px;background:#9b4ca8;border-radius:12px 16px 14px 12px;box-shadow:0 4px #673a8c;padding:3px 8px;position:relative;font-weight:900;font-size:clamp(11px,1vw,14px);touch-action:pan-y}
.cb-block:before{content:'';position:absolute;top:-7px;left:14px;width:18px;height:11px;border-radius:8px 8px 0 0;background:inherit}
.cb-block img{width:44px;height:44px;object-fit:contain;pointer-events:none}
.cb-block button{border:0;background:#713e8e;color:white;border-radius:5px;padding:6px;font-weight:900}
.cb-block.active{outline:3px solid #ffda55;filter:brightness(1.18)}
.cb-stage{position:relative;min-width:0;overflow:hidden;background:#d9faff;border-left:5px solid #222e70}
.cb-stage-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cb-stage:after{content:'';position:absolute;inset:auto 0 0;height:18%;background:linear-gradient(transparent,#101323 50%);pointer-events:none}
.cb-ceiling{position:absolute;top:0;left:0;width:100%;height:24%;object-fit:cover;opacity:.9;z-index:1}
.cb-title{position:absolute;top:8%;left:0;right:0;text-align:center;font-family:Georgia,serif;font-style:italic;font-size:clamp(28px,4vw,62px);font-weight:bold;text-shadow:0 4px 6px #1b2768;z-index:3}
.cb-elf{position:absolute;z-index:2;left:50%;bottom:12%;width:min(70%,622px);height:min(76%,578px);transform:translateX(-50%);image-rendering:auto}
.cb-elf canvas{width:100%;height:100%;display:block}
.cb-floor{position:absolute;z-index:2;bottom:0;height:12%;left:0;right:0;background:repeating-linear-gradient(90deg,#25252c 0 3px,transparent 3px 24px),#101116;border-top:8px solid #eecb38}
.cb-run{position:absolute;z-index:5;bottom:18px;left:50%;transform:translateX(-50%);width:88px;height:88px;border:0;border-radius:50%;background:#ff4a0a;color:white;font-size:34px;box-shadow:0 8px #a82b12}
.cb-status{position:absolute;z-index:6;top:12px;right:12px;background:#18245fc9;border-radius:9px;padding:8px 12px;font-weight:800;font-size:12px}
.cb-stage .cb-disco{position:absolute;z-index:2;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 20% 0,#49ff9b70,transparent 38%),radial-gradient(ellipse at 80% 0,#ff3b6570,transparent 38%)}
.cb-stage.lit .cb-disco{animation:disco .7s infinite alternate}
@keyframes disco{to{opacity:.9;filter:hue-rotate(90deg)}}
@media(max-width:720px){.cb-grid{grid-template-columns:58px minmax(170px,42%) minmax(210px,1fr)}.cb-tools{padding:10px 3px;gap:9px}.cb-tool{width:48px;height:48px}.cb-workspace{padding:12px 8px}.cb-block{font-size:10px;gap:4px}.cb-block img{width:34px;height:34px}.cb-stage{min-height:300px}.cb-elf{width:95%;height:70%;bottom:13%}.cb-run{width:66px;height:66px}}
`
function GoogleElf({move,playing,teacher=false}){
 const canvas=useRef(null),frameRef=useRef(0),imageCache=useRef({})
 useEffect(()=>{
  const el=canvas.current;if(!el)return
  const ctx=el.getContext('2d'),W=622,H=578
  let raf=0,last=0,alive=true
  const load=(colour,step,index)=>{const key=colour+'/'+step+'_'+index;if(!imageCache.current[key]){const im=new Image();im.src=ROOT+'img/steps/'+colour+'/'+step+'_'+index+'.png';imageCache.current[key]=im}return imageCache.current[key]}
  const loop=now=>{
   if(!alive)return
   const action=playing?move:'idle',meta=META[action]||META.idle
   const fps=24,frameMs=playing?2000/meta.count:1000/12
   if(!last)last=now
   if(now-last>frameMs){frameRef.current=(frameRef.current+1)%meta.count;last=now}
   const frame=frameRef.current,index=Math.floor(frame/24),im=load(teacher?'green':'red',action,index)
   if(im.complete&&im.naturalWidth){const sx=(frame%24)*meta.width,ox=meta.offsetX-(1920*.6/2-W/2),oy=meta.offsetY-(1080*.6/2-H/2);ctx.clearRect(0,0,W,H);ctx.drawImage(im,sx,0,meta.width,meta.height,ox,oy,meta.width,meta.height)}
   raf=requestAnimationFrame(loop)
  }
  frameRef.current=0;last=0;raf=requestAnimationFrame(loop)
  return()=>{alive=false;cancelAnimationFrame(raf)}
 },[move,playing,teacher])
 return <canvas ref={canvas} width="622" height="578" aria-label="Animated Santa Tracker elf"/>
}
export function CodeBoogie({onClose,onFinish}){
 const [program,setProgram]=useState([]),[playing,setPlaying]=useState(false),[active,setActive]=useState(-1),[level,setLevel]=useState(1),[success,setSuccess]=useState(false),[message,setMessage]=useState('Drag the picture blocks into WHEN RUN. Then press play.')
 const [sound,setSound]=useState(true),audio=useRef(null),timer=useRef(null),idleAudio=useRef(null),elfAudio=useRef(null),fadeTimers=useRef(new Map()),touchDrag=useRef(null),dropRef=useRef(null)
 const fade=(el,target,duration=420)=>{if(!el)return;const previous=fadeTimers.current.get(el);if(previous)clearInterval(previous);const start=el.volume,steps=14;let n=0;const t=setInterval(()=>{n++;el.volume=Math.max(0,Math.min(1,start+(target-start)*n/steps));if(n>=steps){clearInterval(t);fadeTimers.current.delete(el);el.volume=target;if(target===0)el.pause()}},duration/steps);fadeTimers.current.set(el,t)}
 const add=id=>{if(!playing&&program.length<16)setProgram(v=>[...v,id])}
 const playElfSound=()=>{if(!sound)return;const file=ELF_SOUNDS[Math.floor(Math.random()*ELF_SOUNDS.length)];try{if(!elfAudio.current)elfAudio.current=new Audio();elfAudio.current.pause();elfAudio.current.src=AUDIO_ROOT+file;elfAudio.current.volume=.62;elfAudio.current.currentTime=0;elfAudio.current.play().catch(()=>{})}catch{}}
 const onDrop=e=>{e.preventDefault();const id=e.dataTransfer?.getData('text/plain');if(MOVES.some(m=>m.id===id))add(id)}
 const onToolPointerDown=(e,id)=>{if(e.pointerType==='touch'||e.pointerType==='pen')touchDrag.current=id}
 const onToolClick=add
 useEffect(()=>{const finishTouchDrag=e=>{const id=touchDrag.current;if(!id)return;if(dropRef.current){const r=dropRef.current.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)add(id)}touchDrag.current=null};const cancelTouchDrag=()=>{touchDrag.current=null};window.addEventListener('pointerup',finishTouchDrag);window.addEventListener('pointercancel',cancelTouchDrag);return()=>{window.removeEventListener('pointerup',finishTouchDrag);window.removeEventListener('pointercancel',cancelTouchDrag)}},[playing])
 const run=async()=>{if(playing||!program.length)return;setSuccess(false);setPlaying(true);setActive(0);playElfSound();setMessage('Starting the '+AUDIO[level].bpm+' BPM routine. Moves change on the beat.');fade(idleAudio.current,0,1200);const track=AUDIO[level].play;try{if(!audio.current||audio.current.dataset.track!==track){audio.current?.pause();audio.current=new Audio(track);audio.current.dataset.track=track;audio.current.loop=true}audio.current.volume=0;if(sound){audio.current.currentTime=0;await audio.current.play();fade(audio.current,.82,1150)}}catch(e){setMessage('The original track could not be played. Check your connection and press play again.')}let i=0;const beatMs=60000/AUDIO[level].bpm;timer.current=setInterval(()=>{i++;if(i>=program.length){clearInterval(timer.current);setPlaying(false);setActive(-1);fade(audio.current,0,1050);setMessage('Routine complete. Change your blocks and try another dance!')}else{setActive(i);playElfSound()}},beatMs*4)}
 const stop=()=>{clearInterval(timer.current);setPlaying(false);setActive(-1);fade(audio.current,0,950);if(sound&&idleAudio.current){idleAudio.current.currentTime=0;idleAudio.current.volume=0;idleAudio.current.play().then(()=>fade(idleAudio.current,.52,1150)).catch(()=>{})}}
 useEffect(()=>{if(!playing&&sound){const idle=AUDIO[level].idle;if(!idleAudio.current||idleAudio.current.dataset.track!==idle){idleAudio.current?.pause();idleAudio.current=new Audio(idle);idleAudio.current.dataset.track=idle;idleAudio.current.loop=true}idleAudio.current.volume=0;idleAudio.current.play().then(()=>fade(idleAudio.current,.52,1050)).catch(()=>{})}else if(!sound){fade(idleAudio.current,0,180);fade(audio.current,0,180)}},[level,playing,sound]);useEffect(()=>()=>{clearInterval(timer.current);fadeTimers.current.forEach(clearInterval);fadeTimers.current.clear();audio.current?.pause();idleAudio.current?.pause()},[])
 const reset=()=>{stop();setProgram([]);setSuccess(false);setMessage('Drag the picture blocks into WHEN RUN. Then press play.')}
 const activeMove=MOVES.find(m=>m.id===program[active])
 return <GameShell title="Code Boogie" emoji="" onClose={onClose} badge={<span className="chip">Blocks {program.length}/16</span>}>
 <style>{css}</style><div className="cb"><div className="cb-grid">
 <aside className="cb-tools">{MOVES.map(m=><button key={m.id} className="cb-tool" draggable onDragStart={e=>e.dataTransfer.setData('text/plain',m.id)} onPointerDown={e=>onToolPointerDown(e,m.id)} onClick={()=>onToolClick(m.id)} title={'Tap or drag '+m.label}><img src={ROOT+'img/'+m.block} alt={m.label}/></button>)}<button className="cb-trash" onClick={reset} title="Clear blocks">▤</button></aside>
 <section className="cb-workspace"><div className="cb-when">WHEN RUN</div><div className={'cb-drop '+(!program.length?'empty':'')} onDragOver={e=>e.preventDefault()} ref={dropRef} onDrop={onDrop}>{program.length===0?'Tap a block or drag it here':program.map((id,i)=>{const m=MOVES.find(x=>x.id===id);return <div key={i} className={'cb-block '+(active===i?'active':'')}><span style={{opacity:.5}}>☰</span><img src={ROOT+'img/'+m.icon} alt=""/><span style={{flex:1}}>{m.label}</span><button disabled={playing||i===0} onClick={()=>setProgram(v=>{const a=[...v];[a[i-1],a[i]]=[a[i],a[i-1]];return a})}>↑</button><button disabled={playing||i===program.length-1} onClick={()=>setProgram(v=>{const a=[...v];[a[i+1],a[i]]=[a[i],a[i+1]];return a})}>↓</button><button disabled={playing} onClick={()=>setProgram(v=>v.filter((_,n)=>n!==i))}>×</button></div>})}</div>
 <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{['STUDIO 120 BPM','STAGE 130 BPM','DISCO 140 BPM'].map((x,i)=><button key={x} onClick={()=>{stop();setLevel(i)}} style={{flex:1,minWidth:80,padding:8,border:0,borderRadius:8,background:level===i?'#08a9bd':'#263878',color:'white',fontWeight:900,fontSize:10}}>{x}</button>)}</div>
 <div style={{color:'#e0e5ff',fontSize:12,minHeight:38}}>{message}</div><button onClick={()=>setSound(v=>!v)} style={{background:'transparent',border:'1px solid #8d9bd8',borderRadius:8,color:'white',padding:8}}>{sound?'Sound on':'Sound off'}</button></section>
 <section className={'cb-stage '+(playing?'lit':'')}><img className="cb-stage-bg" src={ROOT+'img/stages/stage'+(level+1)+'.svg'} alt="Code Boogie dance stage"/><img className="cb-ceiling" src={ROOT+'img/lights/ceiling.svg'} alt=""/><div className="cb-title">{activeMove?.label||'Point right'}</div><div className="cb-disco"/><div className="cb-elf"><GoogleElf move={activeMove?.step||'idle'} playing={playing} teacher/></div><div className="cb-floor"/><div className="cb-status">{playing?'DANCE IN PROGRESS':'BUILD YOUR ROUTINE'}</div><button className="cb-run" onClick={playing?stop:run}>{playing?'Ⅱ':'▶'}</button></section>
 </div>{success&&<div style={{position:'absolute',inset:0,zIndex:10,display:'grid',placeItems:'center',background:'#101b'}}><ResultCard title="Great dance!" subtitle="Your code made the elf dance." stars={3} onReplay={reset} onDone={()=>onFinish(3)}/></div>}</div></GameShell>
}

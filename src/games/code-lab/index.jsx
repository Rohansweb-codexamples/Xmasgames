import { useEffect, useState } from 'react'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const solution=['right','forward','forward','forward','forward','left','forward','forward','forward','forward']
const directions=[[-1,0],[0,1],[1,0],[0,-1]]
const blocks=[{id:'forward',label:'MOVE FORWARD',symbol:'↑',img:'/code-blocks/forward.svg',colour:'#a34db2'},{id:'right',label:'TURN RIGHT',symbol:'↻',img:'/code-blocks/turn-right.svg',colour:'#a34db2'},{id:'left',label:'TURN LEFT',symbol:'↺',img:'/code-blocks/turn-left.svg',colour:'#a34db2'}]
const obstacles=new Set(['1,2','2,2','3,2'])
const css=`
.lab-cell{aspect-ratio:1;border-radius:5px;background:linear-gradient(145deg,#203c5d,#152b47);border:3px solid #8fa6d4;box-shadow:inset 0 0 0 2px #ffffff18,0 3px 0 #182d5a;display:grid;place-items:center;position:relative;min-width:0}
.lab-cell.path{background:linear-gradient(145deg,#284c6c,#1c3956)}
.lab-cell.wall{background:repeating-linear-gradient(135deg,#4a5261 0 8px,#394454 8px 16px);border-color:#8b9caf}
.lab-cell.goal{background:linear-gradient(145deg,#d5a844,#986a27);box-shadow:inset 0 0 20px #fff5}
.lab-robot{width:62%;height:62%;border-radius:12px;background:linear-gradient(145deg,#ffdb79,#e98b3c);border:3px solid #fff4;box-shadow:0 5px 12px #0006;display:grid;place-items:center;color:#28364a;font-size:clamp(18px,4vw,27px);font-weight:1000;transition:transform .25s}
.lab-program{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:5px 12px 12px 5px;color:white;font-weight:900;box-shadow:0 4px 0 #683b86;min-height:48px}.lab-program img{width:42px;height:42px;object-fit:contain}.lab-panel{border:18px solid transparent;border-image:url('/code-blocks/panel-frame.svg') 28 fill / 18px / 0 stretch;background:#273b81;padding:10px;filter:drop-shadow(0 5px 5px #0b143b)}.lab-command{display:flex;align-items:center;gap:10px;width:100%;min-height:62px;padding:7px 12px;border:0;border-radius:5px 14px 14px 5px;background:#a34db2;color:#fff;font-weight:900;text-align:left;box-shadow:0 5px 0 #673587;cursor:pointer}.lab-command img{width:46px;height:46px;object-fit:contain}
`
function simulate(program){
 let r=4,c=0,d=0;const path=[{r,c,d}]
 for(const cmd of program){
  if(cmd==='right')d=(d+1)%4
  else if(cmd==='left')d=(d+3)%4
  else{r+=directions[d][0];c+=directions[d][1]}
  if(r<0||r>4||c<0||c>4||obstacles.has(r+','+c))return null
  path.push({r,c,d})
 }
 return r===0&&c===4?path:null
}
export function CodeLab({onClose,onFinish}){
 const [program,setProgram]=useState([]),[robot,setRobot]=useState({r:4,c:0,d:0}),[path,setPath]=useState([]),[step,setStep]=useState(0),[playing,setPlaying]=useState(false),[done,setDone]=useState(false),[message,setMessage]=useState('Guide the robot around the stone wall and reach the golden present.')
 useEffect(()=>{
  if(!playing)return
  const timer=setInterval(()=>{
   setStep(current=>{
    const next=current+1,position=path[next]
    if(position)setRobot(position)
    if(next>=path.length-1){clearInterval(timer);setPlaying(false);setDone(true);setMessage('Program complete! The robot reached the present.')}
    return next
   })
  },440)
  return()=>clearInterval(timer)
 },[playing,path])
 const add=id=>{if(playing||program.length>=12)return;setProgram(v=>[...v,id])}
 const reset=()=>{setProgram([]);setRobot({r:4,c:0,d:0});setPath([]);setStep(0);setPlaying(false);setDone(false);setMessage('Guide the robot around the stone wall and reach the golden present.')}
 const run=()=>{
  const route=simulate(program)
  if(!route){setMessage('That route hits a wall or misses the present. Edit your blocks and try again.');setRobot({r:4,c:0,d:0});setPath([]);setStep(0);return}
  setRobot(route[0]);setPath(route);setStep(0);setDone(false);setMessage('Running your program…');setPlaying(true)
 }
 const isRobot=(r,c)=>robot.r===r&&robot.c===c
 return <GameShell title="Code Lab" emoji="" onClose={onClose} badge={<span className="chip">Code blocks {program.length}/12</span>}>
 <style>{css}</style>
 <div style={{position:'absolute',inset:0,overflow:'auto',padding:'clamp(12px,3vw,24px)',background:'radial-gradient(ellipse at 50% 0%,#315a83,#101a30 72%)',color:'#fff'}}>
 {done?<div style={{minHeight:'100%',display:'grid',placeItems:'center'}}><ResultCard title="Code Lab solved!" subtitle="You programmed a safe route around the wall and found the present." stars={3} onReplay={reset} onDone={()=>onFinish(3)}/></div>:
 <div style={{width:'min(900px,100%)',margin:'0 auto',display:'grid',gap:14}}>
 <div><div style={{fontSize:12,letterSpacing:2,color:'#a8d6ff',fontWeight:900}}>ROBOT ROUTE CHALLENGE</div><h2 style={{fontSize:'clamp(24px,4vw,34px)',margin:'4px 0'}}>Find the hidden present</h2><p style={{margin:'4px 0',color:'#c6d9ef'}}>Build a program to guide the robot from START to GOAL. The stone wall blocks the middle.</p></div>
 <div style={{display:'grid',gridTemplateColumns:'minmax(210px,1fr) minmax(220px,1fr)',gap:14,alignItems:'start'}}>
 <div className="lab-panel" style={{padding:12}}><div style={{display:'flex',justifyContent:'space-between',marginBottom:10,fontWeight:900}}><span>PUZZLE GRID</span><span style={{color:'#a9c9e7',fontSize:12}}>5 × 5</span></div><div style={{display:'grid',gridTemplateColumns:'repeat(5,minmax(0,1fr))',gap:5}}>{Array.from({length:25},(_,i)=>{const r=Math.floor(i/5),c=i%5,wall=obstacles.has(r+','+c),goal=r===0&&c===4,start=r===4&&c===0,robotHere=isRobot(r,c);return <div className={'lab-cell '+(wall?'wall':goal?'goal':'path')} key={i}>{robotHere?<div className="lab-robot" style={{transform:'rotate('+robot.d*90+'deg)'}}>▲</div>:wall?<span style={{fontSize:18}}>■</span>:goal?<span style={{fontSize:22}}>★</span>:start?<span style={{fontSize:10,fontWeight:900}}>START</span>:null}</div>})}</div><div style={{display:'flex',gap:12,flexWrap:'wrap',fontSize:11,color:'#b8cee5',marginTop:10}}><span>■ Wall</span><span>▲ Robot</span><span>★ Present</span></div></div>
 <div style={{display:'grid',gap:12}}>
 <div style={{padding:12,borderRadius:16,background:'#0c172bdc',border:'1px solid #ffffff22'}}><strong>COMMAND BLOCKS</strong><div style={{display:'grid',gap:8,marginTop:10}}>{blocks.map(b=><button key={b.id} onClick={()=>add(b.id)} disabled={playing||program.length>=12} className="lab-command"><img src={b.img} alt=""/>{b.label}</button>)}</div></div>
 <div style={{padding:12,borderRadius:16,background:'#0c172bdc',border:'1px solid #ffffff22'}}><div style={{display:'flex',justifyContent:'space-between',gap:8}}><strong>YOUR PROGRAM</strong><span style={{fontSize:11,color:'#a9c9e7'}}>{program.length} blocks</span></div><div style={{display:'grid',gap:6,marginTop:9,minHeight:48}}>{program.length===0?<div style={{padding:12,border:'1px dashed #ffffff44',borderRadius:9,color:'#a9c9e7',textAlign:'center',fontSize:12}}>Add commands here</div>:program.map((id,i)=>{const b=blocks.find(x=>x.id===id);return <div className="lab-program" key={i} style={{background:b.colour,outline:playing&&i<step?'2px solid #fff':0}}><span>{i+1}.</span><img src={b.img} alt=""/><span style={{flex:1,fontSize:12}}>{b.label}</span><button disabled={playing} onClick={()=>setProgram(v=>v.filter((_,n)=>n!==i))} style={{border:0,borderRadius:6,background:'#0003',color:'#fff',fontWeight:900}}>×</button></div>})}</div><div style={{display:'flex',gap:7,marginTop:10}}><button onClick={reset} disabled={playing} style={{flex:1,minHeight:42,borderRadius:9,border:'1px solid #ffffff33',background:'#ffffff12',color:'#fff',fontWeight:800}}>Clear</button><button onClick={run} disabled={playing||program.length===0} style={{flex:1.5,minHeight:42,border:0,borderRadius:9,background:'linear-gradient(100deg,#ffe08a,#ff9e53)',color:'#332018',fontWeight:1000}}>{playing?'Running…':'▶ Run'}</button></div></div>
 </div></div>
 <p style={{margin:0,textAlign:'center',color:'#c6d9ef',fontWeight:700}}>{message}</p>
 </div>}
 </div></GameShell>
}

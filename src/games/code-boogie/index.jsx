import { useEffect, useState } from 'react'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const moves=[
 {id:'left',label:'STEP LEFT',colour:'#3d83d8',glyph:'←'},
 {id:'clap',label:'CLAP',colour:'#a56ad5',glyph:'✦'},
 {id:'right',label:'STEP RIGHT',colour:'#2b9b88',glyph:'→'},
 {id:'jump',label:'JUMP',colour:'#dc9443',glyph:'↑'}
]
const answer=['left','clap','right','jump']
const css=`
.boogie-stage{position:relative;min-height:190px;border-radius:18px;overflow:hidden;background:linear-gradient(180deg,#182c4b,#101b31);border:1px solid #ffffff22;display:grid;place-items:center}
.boogie-floor{position:absolute;bottom:0;left:0;right:0;height:42px;background:repeating-linear-gradient(90deg,#24466a 0 2px,transparent 2px 46px);border-top:2px solid #5c9ac1}
.boogie-elf{position:relative;width:92px;height:140px;z-index:1;animation:idle .8s ease-in-out infinite alternate}
.boogie-elf.dance{animation:dance .42s ease-in-out infinite alternate}
.boogie-face{position:absolute;top:12px;left:25px;width:43px;height:43px;border-radius:45%;background:#dba177;border:4px solid #27354b}
.boogie-hat{position:absolute;z-index:2;top:0;left:18px;width:58px;height:23px;background:#d84e4e;border:4px solid #27354b;border-radius:25px 25px 5px 5px}
.boogie-body{position:absolute;top:56px;left:13px;width:68px;height:75px;border-radius:18px;background:#37a58a;border:4px solid #27354b}
.boogie-body:after{content:'';position:absolute;left:29px;top:4px;width:5px;height:55px;background:#f5d77e;transform:rotate(12deg)}
.boogie-arm{position:absolute;top:64px;width:16px;height:55px;border-radius:12px;background:#dba177;border:3px solid #27354b;transform-origin:top}
.boogie-arm.a{left:4px}.boogie-arm.b{right:2px}
.block{border:0;border-radius:10px;padding:11px 13px;color:white;font-weight:900;cursor:pointer;box-shadow:0 4px 0 #0004;min-height:48px}
.codeblock{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;color:#fff;font-weight:900;box-shadow:0 4px 0 #0005}
@keyframes idle{to{transform:translateY(-5px) rotate(-3deg)}} @keyframes dance{0%{transform:translateY(-5px) rotate(-10deg)}100%{transform:translateY(-17px) rotate(10deg)}} 
@keyframes spotlight{50%{opacity:.55;transform:scale(1.12)}}
`
export function CodeBoogie({onClose,onFinish}){
 const [program,setProgram]=useState([]),[playing,setPlaying]=useState(false),[active,setActive]=useState(-1),[success,setSuccess]=useState(false),[message,setMessage]=useState('Add the four dance blocks in the correct order, then run your code.')
 const correct=program.length===4&&program.every((id,i)=>id===answer[i])
 useEffect(()=>{
  if(!playing)return
  let step=0
  setActive(0)
  const timer=setInterval(()=>{
   step++
   if(step>=program.length){clearInterval(timer);setPlaying(false);setActive(-1);if(correct){setSuccess(true);setMessage('Perfect! Your code made the elf perform the whole routine.')}else setMessage('That dance does not match the beat. Rearrange your blocks and try again.')}
   else setActive(step)
  },680)
  return()=>clearInterval(timer)
 },[playing])
 const add=id=>{if(playing||program.length>=6)return;setProgram(v=>[...v,id]);setMessage('Keep building your routine.')}
 const run=()=>{if(program.length===0)return;setSuccess(false);setMessage('Running your dance program…');setPlaying(true)}
 const reset=()=>{setProgram([]);setPlaying(false);setActive(-1);setSuccess(false);setMessage('Add the four dance blocks in the correct order, then run your code.')}
 const shift=(index,dir)=>setProgram(v=>{const a=[...v],to=index+dir;if(to<0||to>=a.length)return a;[a[index],a[to]]=[a[to],a[index]];return a})
 return <GameShell title="Code Boogie" emoji="" onClose={onClose} badge={<span className="chip">Blocks {program.length}/6</span>}>
 <style>{css}</style>
 <div style={{position:'absolute',inset:0,overflow:'auto',padding:'clamp(12px,3vw,24px)',background:'radial-gradient(ellipse at 50% 0%,#355c86,#101a30 70%)',color:'#fff'}}>
 {success?<div style={{minHeight:'100%',display:'grid',placeItems:'center'}}><ResultCard title="You programmed the dance!" subtitle="The elf nailed every move. Brilliant block coding." stars={3} onReplay={reset} onDone={()=>onFinish(3)}/></div>:
 <div style={{width:'min(900px,100%)',margin:'0 auto',display:'grid',gap:14}}>
 <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap'}}><div><div style={{fontSize:12,letterSpacing:2,color:'#a8d6ff',fontWeight:900}}>BLOCK CODING STUDIO</div><h2 style={{margin:'4px 0',fontSize:'clamp(24px,4vw,34px)'}}>Make an elf dance</h2></div><span style={{padding:'8px 12px',borderRadius:12,background:'#ffffff16'}}>Target: LEFT · CLAP · RIGHT · JUMP</span></div>
 <div className="boogie-stage"><div className="boogie-floor"/><div className={playing?'boogie-elf dance':'boogie-elf'} style={{transform:active===0?'translateX(-30px)':active===2?'translateX(30px)':active===3?'translateY(-18px)':undefined}}><div className="boogie-hat"/><div className="boogie-face"/><div className="boogie-body"/><div className="boogie-arm a"/><div className="boogie-arm b"/></div><div style={{position:'absolute',top:12,left:14,color:'#a9d9ff',fontWeight:900,letterSpacing:2}}>LIVE PREVIEW</div>{playing&&<div style={{position:'absolute',top:12,right:14,fontSize:24,animation:'spotlight .4s infinite'}}>♫</div>}</div>
 <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:8}}>{moves.map(m=><button className="block" key={m.id} onClick={()=>add(m.id)} disabled={playing||program.length>=6} style={{background:m.colour,opacity:(playing || program.length>=6) ? 0.55 : 1}}><span style={{fontSize:20,display:'block'}}>{m.glyph}</span>{m.label}</button>)}</div>
 <div style={{padding:14,borderRadius:16,background:'#0c172bdc',border:'1px solid #ffffff22'}}><div style={{display:'flex',justifyContent:'space-between',gap:10,alignItems:'center',marginBottom:10}}><strong>YOUR PROGRAM</strong><span style={{color:'#a9c9e7',fontSize:12}}>Run from top to bottom</span></div><div style={{display:'grid',gap:7,minHeight:72}}>{program.length===0?<div style={{padding:16,border:'1px dashed #ffffff44',borderRadius:10,color:'#a9c9e7',textAlign:'center'}}>Tap a block above to add it here</div>:program.map((id,i)=>{const m=moves.find(x=>x.id===id);return <div className="codeblock" key={i} style={{background:m.colour,outline:active===i?'3px solid #fff':0}}><span style={{opacity:.7}}>{i+1}</span><span style={{fontSize:18}}>{m.glyph}</span><span style={{flex:1}}>{m.label}</span><button onClick={()=>shift(i,-1)} disabled={playing||i===0} aria-label="Move block up" style={{background:'#0003',color:'#fff',border:0,borderRadius:6,padding:5}}>↑</button><button onClick={()=>shift(i,1)} disabled={playing||i===program.length-1} aria-label="Move block down" style={{background:'#0003',color:'#fff',border:0,borderRadius:6,padding:5}}>↓</button><button onClick={()=>setProgram(v=>v.filter((_,n)=>n!==i))} disabled={playing} aria-label="Remove block" style={{background:'#0003',color:'#fff',border:0,borderRadius:6,padding:5}}>×</button></div>})}</div></div>
 <div style={{display:'flex',gap:9,flexWrap:'wrap'}}><button onClick={reset} disabled={playing} style={{flex:1,minHeight:46,borderRadius:12,border:'1px solid #ffffff33',background:'#ffffff12',color:'#fff',fontWeight:900}}>Clear program</button><button onClick={run} disabled={playing||program.length===0} style={{flex:2,minHeight:46,border:0,borderRadius:12,background:'linear-gradient(100deg,#ffe08a,#ff9e53)',color:'#332018',fontWeight:1000}}>{playing?'Running blocks…':'▶ Run code'}</button></div>
 <p style={{margin:0,textAlign:'center',color:correct?'#9af0bd':'#c6d9ef',fontWeight:700}}>{message}</p>
 </div>}
 </div></GameShell>
}

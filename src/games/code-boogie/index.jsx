import { useEffect, useRef, useState } from 'react'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'
const moves=[
 {id:'left',label:'POINT LEFT',img:'/code-blocks/point-left.svg',colour:'#a34db2'},
 {id:'right',label:'POINT RIGHT',img:'/code-blocks/point-right.svg',colour:'#a34db2'},
 {id:'step',label:'STEP RIGHT',img:'/code-blocks/step-right.svg',colour:'#a34db2'},
 {id:'split',label:'SPLIT',img:'/code-blocks/split.svg',colour:'#a34db2'},
 {id:'hip',label:'HIP SHAKE',img:'/code-blocks/hip-shake.svg',colour:'#a34db2'},
 {id:'jump',label:'JUMP',img:'/code-blocks/jump.svg',colour:'#a34db2'}
]
const answer=['left','step','split','hip','right','jump']
const css=`
.boogie-wrap{position:absolute;inset:0;overflow:auto;background:#3b4b9c;color:white;font-family:Arial,sans-serif}
.boogie-layout{display:grid;grid-template-columns:88px minmax(245px,.85fr) minmax(320px,1.3fr);min-height:100%;gap:0}
.boogie-tools{background:#4053a8;padding:20px 12px;display:flex;flex-direction:column;gap:13px}
.boogie-tool{width:60px;height:60px;border:0;border-radius:13px;background:#a54fb0;box-shadow:0 5px 0 #643c91;display:grid;place-items:center;cursor:pointer}
.boogie-tool img{width:54px;height:54px}
.boogie-program{background:#39488f;padding:24px 18px;display:flex;flex-direction:column;gap:9px}
.boogie-block{display:flex;align-items:center;gap:9px;min-height:54px;border:0;border-radius:10px 15px 15px 10px;padding:4px 12px;background:#a24eac;color:white;font-weight:900;box-shadow:0 4px 0 #6f398c;position:relative}
.boogie-block:before{content:'';position:absolute;left:8px;top:-7px;width:17px;height:12px;border-radius:9px 9px 0 0;background:inherit}
.boogie-block img{width:44px;height:44px;object-fit:contain}
.boogie-block button{border:0;border-radius:5px;background:#703d89;color:white;font-weight:900;padding:5px 8px}
.boogie-block.active{outline:3px solid #ffd84f;filter:brightness(1.15)}
.boogie-stage{position:relative;min-height:440px;overflow:hidden;background:linear-gradient(180deg,#263c98 0 48%,#d5fbff 48% 100%);display:flex;align-items:flex-end;justify-content:center;border-left:5px solid #202b69}
.boogie-stage:before{content:'';position:absolute;inset:0 0 52% 0;background:repeating-linear-gradient(90deg,#5d36a5 0 22%,#273f9b 22% 24%,#6740ac 24% 48%);opacity:.85}
.boogie-floor{position:absolute;bottom:0;left:0;right:0;height:18%;background:repeating-linear-gradient(90deg,#202331 0 3px,transparent 3px 24px),#171a28;border-top:9px solid #f3cf35}
.boogie-speaker{position:absolute;bottom:18%;width:54px;height:150px;background:#272b35;border:5px solid #454b57;border-radius:8px}
.boogie-speaker.left{left:8px}.boogie-speaker.right{right:8px}
.boogie-elf{position:relative;z-index:2;width:140px;height:220px;margin-bottom:18%;transform-origin:50% 90%;filter:drop-shadow(0 9px 6px #0004)}
.boogie-head{position:absolute;left:40px;top:0;width:62px;height:62px;border-radius:48%;background:#bf8f68;border:4px solid #332e2e;z-index:2}
.boogie-hat{position:absolute;left:49px;top:-24px;width:45px;height:50px;background:#25985c;clip-path:polygon(50% 0,100% 100%,0 100%);z-index:3}
.boogie-body{position:absolute;left:37px;top:59px;width:68px;height:85px;border-radius:28px;background:#25a55c;border:4px solid #332e2e}
.boogie-arm{position:absolute;top:68px;width:19px;height:78px;border-radius:14px;background:#bf8f68;border:3px solid #332e2e;transform-origin:50% 8px;z-index:1}
.boogie-arm.left{left:24px;transform:rotate(18deg)}.boogie-arm.right{right:17px;transform:rotate(-18deg)}
.boogie-leg{position:absolute;top:135px;width:22px;height:76px;background:#25a55c;border:4px solid #332e2e;border-radius:14px;transform-origin:50% 8px}
.boogie-leg.left{left:43px}.boogie-leg.right{left:80px}
.boogie-elf.dance{animation:elf-bounce .42s ease-in-out infinite alternate}
.boogie-elf.dance .boogie-arm.left{animation:arm-left .42s ease-in-out infinite alternate}
.boogie-elf.dance .boogie-arm.right{animation:arm-right .42s ease-in-out infinite alternate}
.boogie-elf.dance .boogie-leg.left{animation:leg-left .42s ease-in-out infinite alternate}
.boogie-elf.dance .boogie-leg.right{animation:leg-right .42s ease-in-out infinite alternate}
.boogie-elf.move-left{translate:-32px 0;rotate:-9deg}.boogie-elf.move-right{translate:32px 0;rotate:9deg}.boogie-elf.jump{translate:0 -48px;rotate:5deg}
@keyframes elf-bounce{to{translate:0 -13px;rotate:5deg}}@keyframes arm-left{to{rotate:70deg}}@keyframes arm-right{to{rotate:-72deg}}@keyframes leg-left{to{rotate:25deg}}@keyframes leg-right{to{rotate:-25deg}}
@media(max-width:700px){.boogie-layout{grid-template-columns:68px minmax(170px,.8fr) minmax(230px,1fr)}.boogie-tools{padding:12px 5px}.boogie-tool{width:54px;height:54px}.boogie-program{padding:16px 10px}.boogie-stage{min-height:360px}.boogie-elf{scale:.82}}
`
export function CodeBoogie({onClose,onFinish}){
 const [program,setProgram]=useState([]),[playing,setPlaying]=useState(false),[active,setActive]=useState(-1),[success,setSuccess]=useState(false),[message,setMessage]=useState('Build the dance by adding the purple picture blocks, then press play.')
 const audio=useRef(null),stepTimer=useRef(null)
 const correct=program.length===answer.length&&program.every((id,i)=>id===answer[i])
 useEffect(()=>()=>{clearInterval(stepTimer.current);audio.current?.pause();audio.current=null},[])
 const add=id=>{if(!playing&&program.length<10)setProgram(v=>[...v,id])}
 const run=async()=>{if(!program.length||playing)return;setSuccess(false);setPlaying(true);setActive(0);setMessage('The elf is following your blocks!');try{if(!audio.current){audio.current=new Audio('/santa-audio/5970_c4d7581b679dd9604ac808f8eb44697a_Jamband_fb_loop.mp3');audio.current.loop=true;audio.current.volume=.62}await audio.current.play()}catch(e){setMessage('Dance running. Your browser may have blocked the music.')}let i=0;stepTimer.current=setInterval(()=>{i++;if(i>=program.length){clearInterval(stepTimer.current);setPlaying(false);setActive(-1);audio.current?.pause();if(correct){setSuccess(true);setMessage('Perfect routine!')}else setMessage('Nice try. Rearrange the blocks and run it again.')}else setActive(i)},850)}
 const reset=()=>{clearInterval(stepTimer.current);audio.current?.pause();setProgram([]);setPlaying(false);setActive(-1);setSuccess(false);setMessage('Build the dance by adding the purple picture blocks, then press play.')}
 const remove=i=>setProgram(v=>v.filter((_,n)=>n!==i))
 const move=(i,d)=>setProgram(v=>{const a=[...v],n=i+d;if(n<0||n>=a.length)return a;[a[i],a[n]]=[a[n],a[i]];return a})
 const activeMove=moves.find(m=>m.id===program[active])
 return <GameShell title="Code Boogie" emoji="" onClose={onClose} badge={<span className="chip">Blocks {program.length}/10</span>}>
 <style>{css}</style><div className="boogie-wrap"><div className="boogie-layout">
 <div className="boogie-tools">{moves.map(m=><button key={m.id} className="boogie-tool" onClick={()=>add(m.id)} title={m.label} disabled={playing||program.length>=10}><img src={m.img} alt={m.label}/></button>)}<button className="boogie-tool" onClick={reset} title="Clear program">↻</button></div>
 <div className="boogie-program"><div style={{background:'#f59c39',borderRadius:10,padding:14,fontWeight:900,color:'#fff',width:'max-content'}}>WHEN RUN</div>{program.map((id,i)=>{const m=moves.find(x=>x.id===id);return <div key={i} className={'boogie-block '+(active===i?'active':'')}><span style={{opacity:.55}}>≡</span><img src={m.img} alt=""/><span style={{flex:1}}>{m.label}</span><button onClick={()=>move(i,-1)} disabled={playing||i===0} aria-label="Move block up">↑</button><button onClick={()=>move(i,1)} disabled={playing||i===program.length-1} aria-label="Move block down">↓</button><button onClick={()=>remove(i)} disabled={playing} aria-label="Remove block">×</button></div>})}<div style={{marginTop:'auto',color:'#dce5ff',fontSize:13}}>{message}</div></div>
 <div className="boogie-stage"><div className="boogie-speaker left"/><div className="boogie-speaker right"/><div className={'boogie-elf '+(playing?'dance ':'')+(activeMove?.id==='left'?'move-left ':activeMove?.id==='right'||activeMove?.id==='step'?'move-right ':activeMove?.id==='jump'?'jump ':'')}><div className="boogie-hat"/><div className="boogie-head"/><div className="boogie-body"/><div className="boogie-arm left"/><div className="boogie-arm right"/><div className="boogie-leg left"/><div className="boogie-leg right"/></div><div className="boogie-floor"/><div style={{position:'absolute',top:18,left:18,fontSize:24,fontWeight:1000,fontStyle:'italic',textShadow:'0 3px 8px #16234c'}}>LIVE DANCE FLOOR</div><button onClick={playing?()=>{clearInterval(stepTimer.current);setPlaying(false);audio.current?.pause()}:run} style={{position:'absolute',zIndex:4,bottom:24,left:'50%',transform:'translateX(-50%)',width:92,height:92,borderRadius:'50%',border:0,background:'#ff4b13',color:'white',fontSize:32,fontWeight:900,boxShadow:'0 7px 0 #a32c19'}}>{playing?'Ⅱ':'▶'}</button></div>
 </div>{success&&<div style={{position:'absolute',zIndex:8,inset:0,display:'grid',placeItems:'center',background:'#111a'}}><ResultCard title="You programmed the dance!" subtitle="The elf followed your complete dance routine." stars={3} onReplay={reset} onDone={()=>onFinish(3)}/></div>}</div></GameShell>
}

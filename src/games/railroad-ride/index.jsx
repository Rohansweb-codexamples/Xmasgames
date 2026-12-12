import { useEffect, useMemo, useState } from 'react'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const ART = 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/img/scenes/'
const shared = {
  panel: { position:'absolute', inset:0, overflow:'auto', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, padding:20, background:'radial-gradient(circle at 50% 15%,rgba(65,115,190,.55),rgba(5,12,31,.96) 72%)' },
  card: { width:'min(760px,96%)', padding:'clamp(16px,3vw,28px)', borderRadius:22, background:'rgba(7,17,39,.84)', border:'1px solid rgba(255,255,255,.18)', boxShadow:'0 18px 60px #0008', textAlign:'center' },
  button: { border:'1px solid #ffffff35', borderRadius:14, padding:'12px 18px', background:'linear-gradient(135deg,#ffcf5a,#f08d36)', color:'#251300', fontWeight:900, fontSize:15, cursor:'pointer', minHeight:46 },
  secondary: { border:'1px solid #ffffff38', borderRadius:14, padding:'11px 16px', background:'#ffffff12', color:'#fff', fontWeight:800, fontSize:14, cursor:'pointer', minHeight:44 },
  muted: { color:'#c5d7f2', fontSize:13 },
}
function SceneArt({ name }) {
  return <div style={{position:'absolute',inset:0,backgroundImage:`linear-gradient(180deg,#07132944,#071329dd),url(${ART}${name}_2x.png)`,backgroundSize:'cover',backgroundPosition:'center',opacity:.48,pointerEvents:'none'}} />
}
function Layout({ scene, children }) {
  return <div style={shared.panel}><SceneArt name={scene}/><div style={{position:'relative',zIndex:1,width:'100%',display:'flex',flexDirection:'column',alignItems:'center',gap:14}}>{children}</div><small style={{position:'absolute',bottom:8,right:12,zIndex:1,color:'#b7c7df88',fontSize:9}}>Artwork: Google Santa Tracker · CC BY 4.0</small></div>
}
function Badge({ children }) { return <span className="chip">{children}</span> }


export function RailroadRide({ onClose, onFinish }) {
  const [time,setTime]=useState(45),[score,setScore]=useState(0),[finished,setFinished]=useState(false),[targets,setTargets]=useState([0,1,2,3,4,5,6,7])
  useEffect(()=>{if(finished)return;const id=setInterval(()=>setTime(t=>{if(t<=1){clearInterval(id);setFinished(true);return 0}return t-1}),1000);return()=>clearInterval(id)},[finished])
  const hit=(id)=>{if(finished||!targets.includes(id))return;setScore(s=>s+1);setTargets(v=>v.filter(x=>x!==id))}
  return <GameShell title="Railroad Ride" emoji="🚂" onClose={onClose} badge={<Badge>🎁 {score} · {time}s</Badge>}>
    <Layout scene="railroad">
      {finished?<ResultCard emoji="🚂" title="All aboard, gift hero!" subtitle={`You delivered ${score} presents to the elves.`} stars={Math.max(1,Math.ceil(score/2))} onReplay={()=>{setScore(0);setTime(45);setTargets([0,1,2,3,4,5,6,7]);setFinished(false)}} onDone={()=>onFinish(Math.max(1,Math.ceil(score/2)))}/>:
      <div style={shared.card}><h2 style={{fontSize:32,margin:0}}>🚂 RAILROAD RIDE</h2><p style={shared.muted}>Tap the waving elves beside the track to toss them presents before the train reaches the station!</p><div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(54px,1fr))',gap:10,margin:'24px 0'}}>{Array.from({length:8},(_,i)=><button key={i} onClick={()=>hit(i)} disabled={!targets.includes(i)} style={{...shared.secondary,minHeight:90,opacity:targets.includes(i)?1:.25,background:targets.includes(i)?'linear-gradient(160deg,#244c77,#10233f)':'#ffffff08'}}><div style={{fontSize:30}}>{targets.includes(i)?'🧝':'🎁'}</div><small>{targets.includes(i)?'Toss gift':'Delivered'}</small></button>)}</div><div style={{height:8,background:'#ffffff22',borderRadius:10,overflow:'hidden'}}><div style={{height:'100%',width:`${(time/45)*100}%`,background:'#ffbf4b',transition:'width 1s linear'}}/></div><p style={shared.muted}>Tap each elf once · {targets.length} elves still waiting</p></div>}
    </Layout>
  </GameShell>
}

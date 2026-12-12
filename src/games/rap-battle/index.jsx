import { useState } from 'react'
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


export function RapBattle({ onClose, onFinish }) {
  const rounds = [
    { prompt:'The elves are building toys all night…', answers:['We wrap it up right','The snow is too bright','Santa took flight'], correct:0, response:'We wrap it up right — that beat is tight!' },
    { prompt:'The reindeer are ready to fly…', answers:['The presents are high','We sleigh through the sky','The elves say goodbye'], correct:1, response:'We sleigh through the sky — now reach for the stars!' },
    { prompt:'The North Pole is rocking tonight…', answers:['Our rhymes shine bright','The snowmen take flight','The cocoa is white'], correct:0, response:'Our rhymes shine bright — you won the battle!' },
  ]
  const [round,setRound]=useState(0), [score,setScore]=useState(0), [chosen,setChosen]=useState(null), [done,setDone]=useState(false)
  const pick=(i)=>{ if(chosen!==null)return;setChosen(i);if(i===rounds[round].correct)setScore(v=>v+1) }
  const next=()=>{if(round===rounds.length-1)setDone(true);else{setRound(v=>v+1);setChosen(null)}}
  return <GameShell title="Rap Battle" emoji="" onClose={onClose} badge={<Badge>Round {round+1}/3 · {score} wins</Badge>}>
    <Layout scene="wrapbattle">
      {done ? <ResultCard emoji="" title="North Pole rap champion!" subtitle={`You won ${score} of 3 rhyme rounds.`} stars={score+1} onReplay={()=>{setRound(0);setScore(0);setChosen(null);setDone(false)}} onDone={()=>onFinish(score+1)}/> :
      <div style={shared.card}><h2 style={{fontSize:'clamp(24px,4vw,38px)',margin:'0 0 8px'}}>RAP BATTLE</h2><div style={{display:"flex",justifyContent:"center",alignItems:"end",gap:22,margin:"8px 0 16px"}}><img src="https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/wrapbattle/img/steps/boy/idle_1_0.png" alt="Google Santa Tracker rap battle character" style={{height:150,maxWidth:"32%",objectFit:"contain"}}/><img src="https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/wrapbattle/img/steps/girl/idle_1_0.png" alt="Google Santa Tracker rap battle character" style={{height:150,maxWidth:"32%",objectFit:"contain"}}/></div><p style={shared.muted}>Choose the strongest finishing line to win the rap battle.</p><h3 style={{fontSize:22,lineHeight:1.4}}>{rounds[round].prompt}</h3><div style={{display:'grid',gap:10,marginTop:18}}>{rounds[round].answers.map((a,i)=><button key={a} style={{...shared.secondary,background:chosen===i?(i===rounds[round].correct?'#187c57':'#9a3c4b'):'#ffffff12'}} onClick={()=>pick(i)} disabled={chosen!==null}>{a}</button>)}</div>{chosen!==null&&<><p style={{fontWeight:800,color:chosen===rounds[round].correct?'#8df0b7':'#ffd27a'}}>{chosen===rounds[round].correct?'Perfect rhyme!':'The elf takes this round!'} {rounds[round].response}</p><button style={shared.button} onClick={next}>{round===2?'See result':'Next round'}</button></>}</div>}
    </Layout>
  </GameShell>
}

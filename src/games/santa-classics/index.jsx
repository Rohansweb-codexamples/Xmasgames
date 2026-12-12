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

export function RapBattle({ onClose, onFinish }) {
  const rounds = [
    { prompt:'The elves are building toys all night…', answers:['We wrap it up right','The snow is too bright','Santa took flight'], correct:0, response:'We wrap it up right — that beat is tight!' },
    { prompt:'The reindeer are ready to fly…', answers:['The presents are high','We sleigh through the sky','The elves say goodbye'], correct:1, response:'We sleigh through the sky — now reach for the stars!' },
    { prompt:'The North Pole is rocking tonight…', answers:['Our rhymes shine bright','The snowmen take flight','The cocoa is white'], correct:0, response:'Our rhymes shine bright — you won the battle!' },
  ]
  const [round,setRound]=useState(0), [score,setScore]=useState(0), [chosen,setChosen]=useState(null), [done,setDone]=useState(false)
  const pick=(i)=>{ if(chosen!==null)return;setChosen(i);if(i===rounds[round].correct)setScore(v=>v+1) }
  const next=()=>{if(round===rounds.length-1)setDone(true);else{setRound(v=>v+1);setChosen(null)}}
  return <GameShell title="Rap Battle" emoji="🎤" onClose={onClose} badge={<Badge>Round {round+1}/3 · {score} wins</Badge>}>
    <Layout scene="wrapbattle">
      {done ? <ResultCard emoji="🎤" title="North Pole rap champion!" subtitle={`You won ${score} of 3 rhyme rounds.`} stars={score+1} onReplay={()=>{setRound(0);setScore(0);setChosen(null);setDone(false)}} onDone={()=>onFinish(score+1)}/> :
      <div style={shared.card}><h2 style={{fontSize:'clamp(24px,4vw,38px)',margin:'0 0 8px'}}>🎤 RAP BATTLE</h2><p style={shared.muted}>Pick the strongest finishing line to beat the elf DJ.</p><h3 style={{fontSize:22,lineHeight:1.4}}>{rounds[round].prompt}</h3><div style={{display:'grid',gap:10,marginTop:18}}>{rounds[round].answers.map((a,i)=><button key={a} style={{...shared.secondary,background:chosen===i?(i===rounds[round].correct?'#187c57':'#9a3c4b'):'#ffffff12'}} onClick={()=>pick(i)} disabled={chosen!==null}>{a}</button>)}</div>{chosen!==null&&<><p style={{fontWeight:800,color:chosen===rounds[round].correct?'#8df0b7':'#ffd27a'}}>{chosen===rounds[round].correct?'Perfect rhyme!':'The elf takes this round!'} {rounds[round].response}</p><button style={shared.button} onClick={next}>{round===2?'See result':'Next round'}</button></>}</div>}
    </Layout>
  </GameShell>
}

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

const MOVES=['Step left','Step right','Jump','Clap']
export function CodeBoogie({ onClose, onFinish }) {
  const sequence=useMemo(()=>['Step left','Clap','Step right','Jump'],[])
  const [moves,setMoves]=useState([]),[playing,setPlaying]=useState(false),[done,setDone]=useState(false),[message,setMessage]=useState('Build the dance routine in the right order.')
  const add=(m)=>{if(playing||done||moves.length>=4)return;const next=[...moves,m];setMoves(next);if(next.length===4){if(next.every((v,i)=>v===sequence[i])){setDone(true);setMessage('Perfect routine! The elves are dancing!')}else setMessage('Not quite — clear the blocks and try again.')}}}
  return <GameShell title="Code Boogie" emoji="🪩" onClose={onClose} badge={<Badge>Dance code · {moves.length}/4</Badge>}>
    <Layout scene="codeboogie">
      {done?<ResultCard emoji="🪩" title="Dance floor superstar!" subtitle="You programmed the perfect elf dance." stars={3} onReplay={()=>{setMoves([]);setDone(false);setMessage('Build the dance routine in the right order.')}} onDone={()=>onFinish(3)}/>:
      <div style={shared.card}><h2 style={{fontSize:32,margin:0}}>🪩 CODE BOOGIE</h2><p style={shared.muted}>Drag-free block coding: tap the moves to program the elf's four-step dance.</p><div style={{display:'flex',justifyContent:'center',gap:8,flexWrap:'wrap',margin:'18px 0'}}>{moves.map((m,i)=><span key={i} style={{padding:'12px 14px',borderRadius:12,background:'#315a91',fontWeight:800}}>{i+1}. {m}</span>)}{Array.from({length:4-moves.length},(_,i)=><span key={i} style={{padding:'12px 20px',border:'1px dashed #ffffff55',borderRadius:12,color:'#a9bbd3'}}>?</span>)}</div><div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:10}}>{MOVES.map((m,i)=><button key={m} style={shared.secondary} onClick={()=>add(m)}>{['⬅️','➡️','⬆️','👏'][i]} {m}</button>)}</div><p style={shared.muted}>{message}</p><div style={{display:'flex',gap:10,justifyContent:'center'}}><button style={shared.secondary} onClick={()=>{setMoves([]);setMessage('Build the dance routine in the right order.')}}>Clear blocks</button><button style={shared.button} disabled={moves.length!==4} onClick={()=>{if(moves.every((v,i)=>v===sequence[i]))setDone(true);else setMessage('That routine missed a beat. Try again!')}}>Run code</button></div></div>}
    </Layout>
  </GameShell>
}

export function CodeLab({ onClose, onFinish }) {
  const [commands,setCommands]=useState([]),[done,setDone]=useState(false),[message,setMessage]=useState('Program the robot to reach the glowing present.')
  const solution=['forward','forward','right','forward']
  const choices=[['↑','forward'],['↻','right'],['↺','left']]
  const run=()=>{if(commands.join('|')===solution.join('|')){setDone(true);setMessage('You solved the lab!')}else setMessage('The robot did not reach the present. Try a different sequence.')}
  return <GameShell title="Code Lab" emoji="🧪" onClose={onClose} badge={<Badge>Program · {commands.length}/4</Badge>}>
    <Layout scene="codelab">
      {done?<ResultCard emoji="🤖" title="Code Lab complete!" subtitle="You guided the robot to the present with code." stars={3} onReplay={()=>{setCommands([]);setDone(false);setMessage('Program the robot to reach the glowing present.')}} onDone={()=>onFinish(3)}/>:
      <div style={shared.card}><h2 style={{fontSize:32,margin:0}}>🧪 CODE LAB</h2><p style={shared.muted}>Add four instructions. The robot starts at the bottom-left and needs to reach the present.</p><div style={{display:'grid',gridTemplateColumns:'repeat(4,52px)',gap:5,justifyContent:'center',margin:'18px auto'}}>{['🤖','⬜','⬜','⬜','⬜','⬜','⬜','🎁','⬜','⬜','⬜','⬜','⬜','⬜','⬜','⬜'].map((v,i)=><div key={i} style={{width:52,height:48,display:'grid',placeItems:'center',borderRadius:9,background:v==='🎁'?'#b17b24':v==='🤖'?'#286b82':'#ffffff17',fontSize:23}}>{v==='🤖'&&commands.length? '🤖':v==='🤖'?'🤖':v}</div>)}</div><div style={{display:'flex',justifyContent:'center',gap:8,flexWrap:'wrap'}}>{choices.map(([label,value])=><button key={value} style={shared.secondary} disabled={commands.length>=4} onClick={()=>setCommands(v=>[...v,value])}>{label} {value}</button>)}</div><div style={{display:'flex',justifyContent:'center',gap:6,margin:14}}>{commands.map((v,i)=><span key={i} style={{padding:'8px 10px',borderRadius:8,background:'#315a91'}}>{i+1}. {v}</span>)}</div><p style={shared.muted}>{message}</p><div style={{display:'flex',gap:10,justifyContent:'center'}}><button style={shared.secondary} onClick={()=>setCommands(v=>v.slice(0,-1))}>Undo</button><button style={shared.button} disabled={commands.length!==4} onClick={run}>Run program</button></div></div>}
    </Layout>
  </GameShell>
}

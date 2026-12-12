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


export function CodeLab({ onClose, onFinish }) {
  const [commands,setCommands]=useState([]),[done,setDone]=useState(false),[message,setMessage]=useState('Program the robot to reach the glowing present.')
  const solution=['forward','forward','right','right']
  const choices=[['↑','forward'],['↻','right'],['↺','left']]
  const run=()=>{if(commands.join('|')===solution.join('|')){setDone(true);setMessage('You solved the lab!')}else setMessage('The robot did not reach the present. Try a different sequence.')}
  return <GameShell title="Code Lab" emoji="" onClose={onClose} badge={<Badge>Program · {commands.length}/4</Badge>}>
    <Layout scene="codelab">
      {done?<ResultCard  title="Code Lab complete!" subtitle="You guided the robot to the present with code." stars={3} onReplay={()=>{setCommands([]);setDone(false);setMessage('Program the robot to reach the glowing present.')}} onDone={()=>onFinish(3)}/>:
      <div style={shared.card}><h2 style={{fontSize:32,margin:0}}>CODE LAB</h2><img src="https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/codelab/img/puzzle-1.png" alt="Original Google Santa Tracker Code Lab puzzle artwork" style={{width:"min(100%,420px)",maxHeight:190,objectFit:"contain",margin:"12px auto"}}/><p style={shared.muted}>Program the robot across the original Code Lab puzzle board.</p><div style={{display:'grid',gridTemplateColumns:'repeat(3,52px)',gap:5,justifyContent:'center',margin:'18px auto'}}>{['⬜','⬜','🎁','⬜','⬜','⬜','🤖','⬜','⬜'].map((v,i)=><div key={i} style={{width:52,height:48,display:'grid',placeItems:'center',borderRadius:9,background:v==='🎁'?'#b17b24':v==='🤖'?'#286b82':'#ffffff17',fontSize:23}}>{v==='🤖'&&commands.length? '🤖':v==='🤖'?'🤖':v}</div>)}</div><div style={{display:'flex',justifyContent:'center',gap:8,flexWrap:'wrap'}}>{choices.map(([label,value])=><button key={value} style={shared.secondary} disabled={commands.length>=4} onClick={()=>setCommands(v=>[...v,value])}>{label} {value}</button>)}</div><div style={{display:'flex',justifyContent:'center',gap:6,margin:14}}>{commands.map((v,i)=><span key={i} style={{padding:'8px 10px',borderRadius:8,background:'#315a91'}}>{i+1}. {v}</span>)}</div><p style={shared.muted}>{message}</p><div style={{display:'flex',gap:10,justifyContent:'center'}}><button style={shared.secondary} onClick={()=>setCommands(v=>v.slice(0,-1))}>Undo</button><button style={shared.button} disabled={commands.length!==4} onClick={run}>Run program</button></div></div>}
    </Layout>
  </GameShell>
}

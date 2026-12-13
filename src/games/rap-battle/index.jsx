import { useState } from 'react'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const rounds=[
 {setup:'The workshop is buzzing and the clock is ticking…',bars:['My code makes toys while your old gears are sticking.','I lost my hat and I am feeling quite blue.','The snow is so cold that my cocoa froze too.'],best:0,reply:'Clean flow! That bar had the whole workshop bouncing.'},
 {setup:'The reindeer are waiting on the launch pad…',bars:['I forgot the map, now the journey looks bad.','I power the sleigh with a beat and a spark.','I polished my boots in the middle of the park.'],best:1,reply:'Big energy! You just powered up the sleigh.'},
 {setup:'Santa asks who should headline the big show…',bars:['I rhyme so slowly that the snow starts to grow.','My microphone is made out of gingerbread dough.','I bring the whole crowd to its feet with one flow.'],best:2,reply:'You owned the stage. The North Pole crowd goes wild!'}
]
const styles={wrap:{position:'absolute',inset:0,overflow:'auto',padding:'clamp(12px,3vw,26px)',display:'grid',placeItems:'center',background:'radial-gradient(ellipse at 50% 0%,#355b91,#101b38 65%,#091225)'},card:{width:'min(820px,100%)',padding:'clamp(16px,3vw,28px)',borderRadius:24,background:'#101d36ed',border:'1px solid #a9c9ee55',boxShadow:'0 18px 55px #0008',color:'#fff',textAlign:'center'},btn:{width:'100%',padding:'13px 16px',borderRadius:13,border:'1px solid #ffffff30',background:'#213a60',color:'#fff',fontWeight:800,fontSize:15,cursor:'pointer',textAlign:'left'},gold:{padding:'12px 20px',border:0,borderRadius:13,background:'linear-gradient(110deg,#ffe08a,#ff9e53)',color:'#321d18',fontWeight:900,cursor:'pointer'}}
function Performer({colour,name,flip,active}){return <div style={{flex:1,minWidth:110,display:'grid',justifyItems:'center',gap:6}}><div className={active?'rapper rapper-live':'rapper'} style={{'--coat':colour,transform:flip?'scaleX(-1)':undefined}}><div className="rapper-hat"/><div className="rapper-head"><i/><i/></div><div className="rapper-body"><b/><b/></div><div className="rapper-arm left"/><div className="rapper-arm right"/></div><strong>{name}</strong><small style={{color:'#b8cbea'}}>Rival performer</small></div>}
export function RapBattle({onClose,onFinish}){
 const [round,setRound]=useState(0),[wins,setWins]=useState(0),[choice,setChoice]=useState(null),[done,setDone]=useState(false)
 const pick=i=>{if(choice!==null)return;setChoice(i);if(i===rounds[round].best)setWins(v=>v+1)}
 const next=()=>{if(round===2)setDone(true);else{setRound(v=>v+1);setChoice(null)}}
 const reset=()=>{setRound(0);setWins(0);setChoice(null);setDone(false)}
 return <GameShell title="North Pole Rap Battle" emoji="" onClose={onClose} badge={<span className="chip">Round {round+1}/3 · {wins} wins</span>}>
 <style>{`
 .rapper{width:108px;height:145px;position:relative;animation:rapper-idle 1.2s ease-in-out infinite}
 .rapper-live{animation:rapper-dance .34s ease-in-out infinite alternate}
 .rapper-head{position:absolute;top:24px;left:32px;width:48px;height:48px;border-radius:45% 45% 42% 42%;background:#d99b70;border:4px solid #4a2b32}
 .rapper-head i{position:absolute;top:18px;left:11px;width:5px;height:5px;background:#17253b;border-radius:50%;box-shadow:20px 0 #17253b}
 .rapper-hat{position:absolute;top:7px;left:23px;width:67px;height:28px;border-radius:40px 40px 8px 8px;background:#f0bd56;border:4px solid #513c4b;z-index:2}
 .rapper-body{position:absolute;top:70px;left:20px;width:70px;height:68px;border-radius:18px 18px 12px 12px;background:var(--coat);border:4px solid #26344e}
 .rapper-body b{position:absolute;top:12px;left:25px;width:7px;height:43px;background:#f4d78e;transform:rotate(22deg)}
 .rapper-body b+b{left:40px;transform:rotate(-22deg)}
 .rapper-arm{position:absolute;top:77px;width:17px;height:57px;border-radius:12px;background:#d99b70;border:3px solid #4a2b32;transform-origin:top}
 .rapper-arm.left{left:10px;transform:rotate(24deg)} .rapper-arm.right{right:8px;transform:rotate(-24deg)}
 @keyframes rapper-idle{50%{transform:translateY(-5px) rotate(-2deg)}}
 @keyframes rapper-dance{to{transform:translateY(-13px) rotate(8deg)}}
 @keyframes beat{50%{transform:scale(1.08);filter:brightness(1.35)}}
 `}</style>
 <div style={styles.wrap}><div style={styles.card}>
 {done?<ResultCard title="Battle champion!" subtitle={`You won ${wins} of 3 rounds and rocked the North Pole stage.`} stars={wins+1} onReplay={reset} onDone={()=>onFinish(wins+1)}/>:
 <>
 <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center'}}><span style={{color:'#ffda8b',fontWeight:900,letterSpacing:2}}>FROSTBEAT ARENA</span><span style={{color:'#b8cbea'}}>SCORE {wins*100}</span></div>
 <h2 style={{fontSize:'clamp(25px,4vw,38px)',margin:'10px 0'}}>Choose your best bar</h2>
 <div style={{display:'flex',justifyContent:'center',gap:30,alignItems:'end',margin:'6px 0 16px'}}><Performer colour="#db554e" name="Blizzard" active={choice!==null}/><div style={{fontSize:24,fontWeight:1000,color:'#ffcf6d',paddingBottom:50}}>VS</div><Performer colour="#3b9d91" name="Beatdrop" flip active={choice!==null}/></div>
 <div style={{padding:14,borderRadius:14,background:'#243b60',fontSize:17,fontWeight:800,marginBottom:14}}>{rounds[round].setup}</div>
 <div style={{display:'grid',gap:9}}>{rounds[round].bars.map((bar,i)=><button key={bar} disabled={choice!==null} onClick={()=>pick(i)} style={{...styles.btn,background:choice===i?(i===rounds[round].best?'#176a56':'#8d3c4b'):'#213a60',borderColor:choice===i?'#ffdf93':'#ffffff30'}}>{String.fromCharCode(65+i)}. {bar}</button>)}</div>
 {choice!==null&&<div style={{marginTop:14,animation:'beat .45s ease-in-out'}}><strong style={{color:choice===rounds[round].best?'#8ef0bd':'#ffd58d'}}>{choice===rounds[round].best?'Crowd favourite!':'The crowd chose the other rapper.'}</strong><p>{rounds[round].reply}</p><button style={styles.gold} onClick={next}>{round===2?'Show the winner':'Next round'}</button></div>}
 </>}
 </div></div></GameShell>
}

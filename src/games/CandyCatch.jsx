import { useEffect,useState } from 'react'
import GameShell from '../components/GameShell'
import ResultCard from '../components/ResultCard'
export default function CandyCatch({onClose,onFinish}){
 const [score,setScore]=useState(0),[time,setTime]=useState(25),[ended,setEnded]=useState(false),[items,setItems]=useState([])
 useEffect(()=>{if(ended)return;const spawn=setInterval(()=>setItems(v=>[...v,{id:Date.now()+Math.random(),x:8+Math.random()*84,y:8+Math.random()*68,emoji:['🍬','🍭','🍫','🍡'][Math.floor(Math.random()*4)]}].slice(-12)),550);const clock=setInterval(()=>setTime(t=>{if(t<=1){setEnded(true);return 0}return t-1}),1000);return()=>{clearInterval(spawn);clearInterval(clock)}},[ended])
 return <GameShell title="Candy Catch" emoji="🍬" onClose={onClose} badge={<span className="chip">🍭 {score} sweets · {time}s</span>}><div className="candy-catch"><h3>Tap the sweets to catch them!</h3><div className="candy-field">{items.map(i=><button key={i.id} style={{left:i.x+'%',top:i.y+'%'}} onClick={()=>{setScore(s=>s+1);setItems(v=>v.filter(x=>x.id!==i.id))}}>{i.emoji}</button>)}</div>{ended&&<ResultCard emoji="🍬" title="Sweet collection!" subtitle={'You caught '+score+' sweets.'} stars={Math.min(10,Math.floor(score/2))} onReplay={()=>{setScore(0);setTime(25);setItems([]);setEnded(false)}} onDone={()=>onFinish(Math.min(10,Math.floor(score/2)))}/>}</div></GameShell>
}
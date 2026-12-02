import {useState} from 'react'
import GameShell from '../components/GameShell'
import ResultCard from '../components/ResultCard'
const ICONS=['🍬','🍭','🍫','🍡','🧁','🍩']
const makeCards=()=>[...ICONS,...ICONS].sort(()=>Math.random()-.5).map((v,i)=>({id:i,v,open:false,done:false}))
export default function GumdropPairs({onClose,onFinish}){
 const [cards,setCards]=useState(makeCards),[moves,setMoves]=useState(0),[picked,setPicked]=useState([]),[won,setWon]=useState(false)
 const choose=id=>{if(won)return;const c=cards.find(x=>x.id===id);if(c.open||c.done||picked.length===2)return;const next=[...picked,id];setPicked(next);setCards(v=>v.map(x=>x.id===id?{...x,open:true}:x));if(next.length===2){setMoves(m=>m+1);const [a,b]=next;setTimeout(()=>{setCards(v=>{const same=v[a].v===v[b].v,n=v.map(x=>next.includes(x.id)?{...x,open:same,done:same}:x);if(n.every(x=>x.done))setWon(true);return n});setPicked([])},650)}}
 return <GameShell title="Gumdrop Pairs" emoji="🍭" onClose={onClose} badge={<span className="chip">{moves} moves</span>}><div className="gumdrop-game"><h3>Find all the matching sweets</h3><div className="gumdrop-grid">{cards.map(c=><button key={c.id} className={c.open||c.done?'revealed':''} onClick={()=>choose(c.id)}>{c.open||c.done?c.v:'✦'}</button>)}</div>{won&&<ResultCard emoji="🍭" title="Perfectly matched!" subtitle={'You matched all the gumdrops in '+moves+' moves.'} stars={5} onReplay={()=>{setCards(makeCards());setMoves(0);setPicked([]);setWon(false)}} onDone={()=>onFinish(5)}/>}</div></GameShell>
}
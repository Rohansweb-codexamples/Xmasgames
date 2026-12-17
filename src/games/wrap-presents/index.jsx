import { useState } from 'react'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const papers = [
  { name: 'Santa red', colour: '#c9343d', stripe: '#ffe3a0' },
  { name: 'Evergreen', colour: '#176b4a', stripe: '#f5d16c' },
  { name: 'Winter blue', colour: '#397bb8', stripe: '#ffffff' },
  { name: 'Candy pink', colour: '#e982b2', stripe: '#fff4d8' },
]
const ribbons = ['#ffd45c', '#f7f1e5', '#e84a55', '#69c99a']

export default function WrapPresents({ onClose, onFinish }) {
  const [paper, setPaper] = useState(0)
  const [ribbon, setRibbon] = useState(0)
  const [step, setStep] = useState(0)
  const [result, setResult] = useState(false)
  const selected = papers[paper]

  const next = () => {
    if (step < 2) setStep(step + 1)
    else setResult(true)
  }
  const restart = () => { setStep(0); setPaper(0); setRibbon(0); setResult(false) }

  return (
    <GameShell title="Elf Gift-Wrapping Shop" emoji="🎁" onClose={onClose}
      badge={<span className="chip">Wrapping station · Step {step + 1} of 3</span>}>
      <div style={{maxWidth:760,margin:'0 auto',padding:'12px 18px',color:'#24334a'}}>
        <h2 style={{textAlign:'center',margin:'4px 0 8px'}}>Help the elves wrap Santa's presents!</h2>
        <p style={{textAlign:'center',margin:'0 0 18px'}}>Choose the paper, add a ribbon, then finish the present.</p>
        <div style={{display:'flex',justifyContent:'center',alignItems:'center',minHeight:220,background:'linear-gradient(145deg,#e8f5ff,#fff7e8)',borderRadius:22,border:'2px solid #d8e7f2',marginBottom:18}}>
          <div style={{position:'relative',width:190,height:140,background:selected.colour,borderRadius:12,boxShadow:'0 14px 24px #1d355722',transform:'rotate(-4deg)',border:'5px solid #ffffff55'}}>
            <div style={{position:'absolute',inset:'0 42%',background:selected.stripe,opacity:0.95}}/>
            <div style={{position:'absolute',inset:'42% 0',background:selected.stripe,opacity:0.95}}/>
            {step>=1 && <div style={{position:'absolute',left:'36%',top:-24,width:54,height:38,border:`9px solid ${ribbons[ribbon]}`,borderRadius:'50%',transform:'rotate(-25deg)'}}/>}
            {step>=1 && <div style={{position:'absolute',right:'34%',top:-24,width:54,height:38,border:`9px solid ${ribbons[ribbon]}`,borderRadius:'50%',transform:'rotate(25deg)'}}/>}
            {step>=2 && <div style={{position:'absolute',left:'47%',top:-8,width:14,height:155,background:ribbons[ribbon],borderRadius:8}}/>}
          </div>
        </div>
        {step===0 && <>
          <h3 style={{textAlign:'center'}}>1. Pick wrapping paper</h3>
          <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap'}}>
            {papers.map((p,i)=><button key={p.name} onClick={()=>setPaper(i)} style={{padding:'12px 16px',borderRadius:14,border:paper===i?'3px solid #f0a92f':'2px solid #d5dce5',background:p.colour,color:'white',fontWeight:800,minWidth:118}}>{p.name}</button>)}
          </div>
        </>}
        {step===1 && <>
          <h3 style={{textAlign:'center'}}>2. Choose a ribbon</h3>
          <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap'}}>
            {ribbons.map((c,i)=><button key={c} aria-label={'Ribbon colour '+(i+1)} onClick={()=>setRibbon(i)} style={{width:62,height:62,borderRadius:'50%',background:c,border:ribbon===i?'5px solid #26384d':'2px solid #ffffff',boxShadow:'0 2px 8px #0002'}}/>)}
          </div>
        </>}
        {step===2 && <>
          <h3 style={{textAlign:'center'}}>3. Tie the bow and finish!</h3>
          <p style={{textAlign:'center'}}>Your present is wrapped. Send it down the workshop delivery chute!</p>
        </>}
        <div style={{display:'flex',justifyContent:'center',gap:10,marginTop:22}}>
          {step>0 && <button onClick={()=>setStep(step-1)} style={{padding:'12px 22px',borderRadius:14,border:0,background:'#e7edf3',fontWeight:800}}>Back</button>}
          <button onClick={next} style={{padding:'13px 28px',borderRadius:14,border:0,background:'#1d8056',color:'white',fontWeight:900,fontSize:16}}>{step===2?'Finish present':'Next step'}</button>
        </div>
      </div>
      {result && <ResultCard emoji="🎁" title="Beautifully wrapped!" subtitle="The elves have added your present to Santa's delivery pile." stars={5} onReplay={restart} onDone={()=>onFinish(5)}/>}
    </GameShell>
  )
}

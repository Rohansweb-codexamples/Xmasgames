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
        <div style={{display:'flex',justifyContent:'center',alignItems:'center',minHeight:260,background:'linear-gradient(145deg,#e8f5ff,#fff7e8)',borderRadius:22,border:'2px solid #d8e7f2',marginBottom:18,perspective:850,overflow:'hidden'}}>
          <div style={{position:'relative',width:190,height:150,transformStyle:'preserve-3d',transform:'rotateX(-18deg) rotateY(-28deg)',filter:'drop-shadow(0 22px 16px #24364b40)'}}>
            <div style={{position:'absolute',inset:0,background:selected.colour,border:'3px solid #ffffffaa',borderRadius:5,transform:'translateZ(38px)',boxShadow:'inset 0 0 0 2px #00000010'}}/>
            <div style={{position:'absolute',left:0,right:0,top:0,height:76,background:selected.colour,border:'3px solid #ffffff88',transformOrigin:'top',transform:'rotateX(90deg) translateZ(0px)'}}/>
            <div style={{position:'absolute',top:0,right:0,width:76,height:150,background:'#00000018',border:'2px solid #ffffff55',transformOrigin:'right',transform:'rotateY(90deg) translateZ(0px)'}}/>
            <div style={{position:'absolute',left:0,top:0,bottom:0,width:76,background:'#ffffff12',border:'2px solid #ffffff55',transformOrigin:'left',transform:'rotateY(-90deg) translateZ(0px)'}}/>
            <div style={{position:'absolute',left:'42%',top:0,bottom:0,width:'16%',background:selected.stripe,transform:'translateZ(42px)',boxShadow:'0 0 3px #0004'}}/>
            <div style={{position:'absolute',left:0,right:0,top:'42%',height:'16%',background:selected.stripe,transform:'translateZ(43px)'}}/>
            <div style={{position:'absolute',left:'42%',top:0,bottom:0,width:'16%',background:ribbons[ribbon],transform:'translateZ(3px)',opacity:step>=1?1:0.0}}/>
            <div style={{position:'absolute',left:'31%',top:-31,width:62,height:43,border:`10px solid ${ribbons[ribbon]}`,borderRadius:'50%',transform:'translateZ(54px) rotate(-22deg)',opacity:step>=1?1:0}}/>
            <div style={{position:'absolute',right:'31%',top:-31,width:62,height:43,border:`10px solid ${ribbons[ribbon]}`,borderRadius:'50%',transform:'translateZ(54px) rotate(22deg)',opacity:step>=1?1:0}}/>
            <div style={{position:'absolute',left:'46%',top:-9,width:18,height:30,background:ribbons[ribbon],borderRadius:7,transform:'translateZ(57px)',opacity:step>=1?1:0}}/>
          </div>
          <div style={{position:'absolute',alignSelf:'flex-end',marginBottom:12,fontWeight:800,color:'#56677b'}}>3D PRESENT PREVIEW</div>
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

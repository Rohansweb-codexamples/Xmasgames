import { useMemo, useState } from 'react'
import GameShell from '../../components/GameShell'
import ResultCard from '../../components/ResultCard'

const papers = [
  { name: 'Santa red', base: '#c9343d', accent: '#ffe3a0', pattern: 'stars' },
  { name: 'Evergreen', base: '#176b4a', accent: '#f5d16c', pattern: 'snowflakes' },
  { name: 'Winter blue', base: '#397bb8', accent: '#ffffff', pattern: 'stripes' },
  { name: 'Candy pink', base: '#e982b2', accent: '#fff4d8', pattern: 'dots' },
  { name: 'Golden holly', base: '#b88a27', accent: '#214f39', pattern: 'holly' },
  { name: 'Midnight', base: '#29365e', accent: '#f6d878', pattern: 'stars' },
]
const ribbons = [
  { name: 'Gold', colour: '#f5c64e' },
  { name: 'Snow white', colour: '#fff8e8' },
  { name: 'Berry red', colour: '#d83c4c' },
  { name: 'Pine green', colour: '#2c9a68' },
  { name: 'Icy blue', colour: '#7bd4ef' },
]
const tags = ['To: Ava', 'To: Oliver', 'To: Mia', 'To: Sam', 'To: Santa']
const orders = [
  { item: 'A teddy bear', size: 'Medium', shape: 'soft' },
  { item: 'A toy train', size: 'Large', shape: 'long' },
  { item: 'A little robot', size: 'Small', shape: 'small' },
]
const sizes = [
  { name: 'Small', width: 126, height: 92, depth: 88 },
  { name: 'Medium', width: 160, height: 112, depth: 112 },
  { name: 'Large', width: 188, height: 128, depth: 130 },
]

function patternStyle(paper) {
  const common = { backgroundColor: paper.base }
  if (paper.pattern === 'stripes') return { ...common, backgroundImage: `repeating-linear-gradient(45deg, transparent 0 12px, ${paper.accent} 12px 17px)` }
  if (paper.pattern === 'dots') return { ...common, backgroundImage: `radial-gradient(${paper.accent} 2px, transparent 3px)`, backgroundSize: '19px 19px' }
  if (paper.pattern === 'snowflakes') return { ...common, backgroundImage: `radial-gradient(circle at 25% 30%, ${paper.accent} 0 2px, transparent 3px), radial-gradient(circle at 75% 70%, ${paper.accent} 0 2px, transparent 3px)`, backgroundSize: '32px 32px' }
  if (paper.pattern === 'holly') return { ...common, backgroundImage: `radial-gradient(ellipse at 30% 30%, ${paper.accent} 0 4px, transparent 5px), radial-gradient(ellipse at 70% 70%, #d84942 0 4px, transparent 5px)`, backgroundSize: '34px 34px' }
  return { ...common, backgroundImage: `radial-gradient(circle, ${paper.accent} 0 2px, transparent 3px), radial-gradient(circle, ${paper.accent} 0 1px, transparent 2px)`, backgroundPosition: '0 0, 12px 12px', backgroundSize: '24px 24px' }
}

export default function WrapPresents({ onClose, onFinish }) {
  const [orderIndex, setOrderIndex] = useState(0)
  const [step, setStep] = useState(0)
  const [size, setSize] = useState(1)
  const [paperIndex, setPaperIndex] = useState(0)
  const [ribbonIndex, setRibbonIndex] = useState(0)
  const [tagIndex, setTagIndex] = useState(0)
  const [wrapped, setWrapped] = useState(false)
  const [result, setResult] = useState(false)
  const order = orders[orderIndex]
  const paper = papers[paperIndex]
  const ribbon = ribbons[ribbonIndex]
  const boxSize = sizes[size]
  const paperLook = useMemo(() => patternStyle(paper), [paper])

  const restartGift = () => {
    setStep(0)
    setSize(order.size === 'Large' ? 2 : order.size === 'Small' ? 0 : 1)
    setPaperIndex(0)
    setRibbonIndex(0)
    setTagIndex(orderIndex)
    setWrapped(false)
  }
  const next = () => {
    if (step < 4) setStep(step + 1)
    else {
      setWrapped(true)
      if (orderIndex === orders.length - 1) setResult(true)
      else {
        const nextOrder = orderIndex + 1
        setOrderIndex(nextOrder)
        setStep(0)
        setSize(orders[nextOrder].size === 'Large' ? 2 : orders[nextOrder].size === 'Small' ? 0 : 1)
        setPaperIndex(0)
        setRibbonIndex(0)
        setTagIndex(nextOrder)
        setWrapped(false)
      }
    }
  }
  const back = () => setStep(Math.max(0, step - 1))
  const replay = () => {
    setOrderIndex(0)
    setStep(0)
    setSize(1)
    setPaperIndex(0)
    setRibbonIndex(0)
    setTagIndex(0)
    setWrapped(false)
    setResult(false)
  }

  return (
    <GameShell title="Elf Gift-Wrapping Workshop" emoji="🎁" onClose={onClose}
      badge={<span className="chip">Order {orderIndex + 1} of {orders.length} · Step {step + 1} of 5</span>}>
      <div style={{maxWidth:980,margin:'0 auto',padding:'14px 18px 26px',color:'#24334a'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,flexWrap:'wrap',marginBottom:12}}>
          <div>
            <div style={{fontSize:12,fontWeight:900,letterSpacing:1.4,color:'#32805d'}}>NORTH POLE WORKSHOP · PACKING LINE 04</div>
            <h2 style={{margin:'4px 0',fontSize:25}}>Wrap {order.item}</h2>
            <div style={{color:'#64748b'}}>Order {orderIndex + 1}: make a lovely present for the delivery team.</div>
          </div>
          <div style={{display:'flex',gap:6}}>
            {orders.map((item,i)=><div key={item.item} title={item.item} style={{width:34,height:8,borderRadius:8,background:i<=orderIndex?'#269568':'#dce5e9'}} />)}
          </div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'minmax(0,1.1fr) minmax(250px,.9fr)',gap:16,alignItems:'stretch'}}>
          <section style={{background:'linear-gradient(145deg,#edf7fb,#fff7e8)',border:'1px solid #d6e5ea',borderRadius:22,minHeight:300,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:18,overflow:'hidden'}}>
            <div style={{fontSize:12,fontWeight:900,letterSpacing:1,color:'#64748b',marginBottom:20}}>YOUR PRESENT ON THE PACKING TABLE</div>
            <div style={{height:190,width:'100%',display:'flex',alignItems:'center',justifyContent:'center',perspective:900}}>
              <div style={{position:'relative',width:boxSize.width,height:boxSize.height,transformStyle:'preserve-3d',transform:'rotateX(-19deg) rotateY(-30deg)',filter:'drop-shadow(0 20px 13px #24364b44)',transition:'all .35s'}}>
                <div style={{position:'absolute',inset:0,...paperLook,border:'2px solid #ffffffaa',borderRadius:5,transform:'translateZ(34px)',boxShadow:'inset 0 0 0 2px #00000012'}}/>
                <div style={{position:'absolute',left:0,right:0,top:0,height:34,background:paper.base,filter:'brightness(1.13)',transformOrigin:'top',transform:'rotateX(90deg) translateZ(0px)'}}/>
                <div style={{position:'absolute',top:0,right:0,width:34,height:'100%',background:'#00000024',transformOrigin:'right',transform:'rotateY(90deg) translateZ(0px)'}}/>
                <div style={{position:'absolute',left:0,top:0,bottom:0,width:34,background:'#ffffff22',transformOrigin:'left',transform:'rotateY(-90deg) translateZ(0px)'}}/>
                <div style={{position:'absolute',left:'43%',top:0,bottom:0,width:'14%',background:ribbon.colour,transform:'translateZ(37px)',boxShadow:'0 0 3px #0004'}}/>
                <div style={{position:'absolute',left:0,right:0,top:'43%',height:'14%',background:ribbon.colour,transform:'translateZ(38px)'}}/>
                {step>=2 && <>
                  <div style={{position:'absolute',left:'28%',top:-25,width:'28%',height:38,border:`9px solid ${ribbon.colour}`,borderRadius:'50%',transform:'translateZ(48px) rotate(-22deg)'}}/>
                  <div style={{position:'absolute',right:'28%',top:-25,width:'28%',height:38,border:`9px solid ${ribbon.colour}`,borderRadius:'50%',transform:'translateZ(48px) rotate(22deg)'}}/>
                  <div style={{position:'absolute',left:'46%',top:-8,width:15,height:29,background:ribbon.colour,borderRadius:7,transform:'translateZ(51px)'}}/>
                </>}
                {step>=3 && <div style={{position:'absolute',right:-25,bottom:8,padding:'5px 8px',background:'#fff8d9',color:'#684b27',fontSize:10,fontWeight:900,borderRadius:4,transform:'translateZ(46px) rotate(8deg)',boxShadow:'0 3px 7px #0003'}}>{tags[tagIndex]}</div>}
                {wrapped && <div style={{position:'absolute',inset:-10,border:'3px dashed #249568',borderRadius:10,transform:'translateZ(55px)'}}/>}
              </div>
            </div>
            <div style={{fontWeight:900,color:'#43566b',marginTop:18}}>{wrapped?'READY FOR SANTA’S SACK':'3D PRESENT PREVIEW'}</div>
            <div style={{fontSize:12,color:'#64748b',marginTop:4}}>{boxSize.name} box · {paper.name} paper · {ribbon.name} ribbon</div>
          </section>

          <section style={{background:'#fff',border:'1px solid #e0e7eb',borderRadius:22,padding:18,display:'flex',flexDirection:'column'}}>
            <div style={{fontSize:12,fontWeight:900,letterSpacing:1.2,color:'#32805d'}}>WORKSHOP INSTRUCTIONS</div>
            <h3 style={{fontSize:20,margin:'8px 0 6px'}}>{['Choose the box','Pick wrapping paper','Add a ribbon','Write the gift tag','Seal and send'][step]}</h3>
            <p style={{margin:'0 0 16px',color:'#64748b',fontSize:14,lineHeight:1.5}}>
              {[
                'Choose a box that fits the toy. The elves have left three sizes on the bench.',
                'Pick a festive paper design. Each roll has its own Christmas pattern.',
                'Choose a ribbon colour and tie a big bow on top.',
                'Add the right name tag so Santa knows who gets this present.',
                'Check your finished present, then send it down the delivery chute.',
              ][step]}
            </p>

            {step===0 && <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8}}>
              {sizes.map((item,i)=><button key={item.name} onClick={()=>setSize(i)} style={{border:size===i?'3px solid #249568':'1px solid #d7e0e5',background:size===i?'#e9f7ef':'#f8fafb',borderRadius:13,padding:'12px 6px',fontWeight:900,color:'#31445a'}}>
                <div style={{height:48,display:'flex',alignItems:'center',justifyContent:'center'}}><div style={{width:28+i*10,height:23+i*8,background:'#c99a61',border:'3px solid #9d7144',boxShadow:'inset 0 0 0 3px #e8c28c'}}/></div>
                {item.name}
              </button>)}
            </div>}

            {step===1 && <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
              {papers.map((item,i)=><button key={item.name} onClick={()=>setPaperIndex(i)} style={{...patternStyle(item),minHeight:58,border:paperIndex===i?'3px solid #249568':'2px solid #ffffff',borderRadius:12,color:'#fff',fontWeight:900,textShadow:'0 1px 4px #0008',boxShadow:paperIndex===i?'0 0 0 2px #249568':'0 2px 5px #0002'}}>{item.name}</button>)}
            </div>}

            {step===2 && <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:9}}>
              {ribbons.map((item,i)=><button key={item.name} onClick={()=>setRibbonIndex(i)} style={{border:ribbonIndex===i?'3px solid #249568':'1px solid #d7e0e5',background:ribbonIndex===i?'#e9f7ef':'#fff',borderRadius:12,padding:10,color:'#31445a',fontWeight:800}}>
                <div style={{height:34,borderRadius:8,background:item.colour,boxShadow:'inset 0 0 0 1px #0002'}}/>
                <div style={{fontSize:12,marginTop:6}}>{item.name}</div>
              </button>)}
            </div>}

            {step===3 && <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
              {tags.map((tag,i)=><button key={tag} onClick={()=>setTagIndex(i)} style={{padding:13,borderRadius:12,border:tagIndex===i?'3px solid #249568':'1px solid #d7e0e5',background:tagIndex===i?'#e9f7ef':'#fff',fontWeight:900,color:'#45566a'}}>{tag}</button>)}
            </div>}

            {step===4 && <div style={{background:'#eff8f1',border:'1px solid #cce8d5',borderRadius:14,padding:14,color:'#285c43'}}>
              <div style={{fontSize:17,fontWeight:900}}>Final quality check</div>
              <ul style={{paddingLeft:20,lineHeight:1.8,margin:'8px 0'}}>
                <li>{boxSize.name} box selected</li><li>{paper.name} wrapping paper</li><li>{ribbon.name} ribbon and bow</li><li>{tags[tagIndex]} gift tag</li>
              </ul>
              Everything is ready. Press “Send present” to move it to Santa’s sack.
            </div>}

            <div style={{display:'flex',gap:8,marginTop:'auto',paddingTop:20}}>
              {step>0 && <button onClick={back} style={{padding:'12px 18px',borderRadius:12,border:'1px solid #d7e0e5',background:'#f5f7f8',fontWeight:900,color:'#45566a'}}>Back</button>}
              <button onClick={next} style={{flex:1,padding:'13px 18px',borderRadius:12,border:0,background:'#21865b',color:'#fff',fontWeight:900,fontSize:15}}>
                {step===4?(orderIndex===orders.length-1?'Finish all presents':'Send present'):'Continue'}
              </button>
            </div>
          </section>
        </div>
      </div>
      {result && <ResultCard emoji="🎁" title="Three presents wrapped!" subtitle="The gifts are labelled, checked and loaded into Santa’s delivery sack. Excellent work, elf!" stars={5} onReplay={replay} onDone={()=>onFinish(5)}/>}
    </GameShell>
  )
}

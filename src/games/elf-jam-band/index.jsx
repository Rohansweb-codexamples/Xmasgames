import { useState } from 'react'

export default function ElfJamBand({ onClose }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <section style={{ position:'fixed', inset:0, zIndex:200, display:'flex', flexDirection:'column', background:'#07172b' }}>
      <div style={{ flex:'0 0 48px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, padding:'0 14px', background:'#0b2035', color:'#fff5df', borderBottom:'1px solid #ffffff30', fontFamily:'Arial, sans-serif' }}>
        <strong style={{ fontSize:12, letterSpacing:'.12em' }}>ELF JAM BAND</strong>
        <button onClick={onClose} style={{ border:'1px solid #ffffff55', borderRadius:22, padding:'7px 14px', background:'#17364b', color:'white', fontWeight:800, cursor:'pointer' }}>Back to 3D village</button>
      </div>
      {!loaded && <div style={{ position:'absolute', top:48, bottom:0, left:0, right:0, display:'grid', placeItems:'center', color:'#fff5df', fontFamily:'Arial,sans-serif' }}>Loading the Elf Jam Band…</div>}
      <iframe title="Elf Jam Band" src="/elf-jam-band/" onLoad={()=>setLoaded(true)} allow="autoplay; fullscreen" style={{ flex:1, width:'100%', minHeight:0, border:0, background:'#07172b' }} />
    </section>
  )
}

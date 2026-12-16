'use client'
import { useEffect, useRef, useState } from 'react'
import { marks, type Controls } from './model'
import {Boundary} from './boundary'
import dynamic from 'next/dynamic'
import { Icon } from './icons'

const Stage=dynamic(()=>import('../scene/stage'),{ssr:false})
type Panel = 'Settings'|'Controls'|'Destinations'
export default function Prototype() {
  const [panel, setPanel] = useState<Panel|null>(null)
  const [debug,setDebug] = useState(false)
  const [hidden,setHidden] = useState(false)
  const [ready,setReady] = useState(false)
  const [run,setRun] = useState(false)
  const [motion,setMotion] = useState('System')
  const [system,setSystem] = useState<boolean|null>(null)
  const [lite,setLite] = useState(false)
  const [error,fail] = useState('')
  const [state,status] = useState('Loading')
  const controls = useRef<Controls|null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const reduced = motion==='Reduced'||(motion==='System'&&system===true)
  const offline = lite||!!error
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    const sync=()=>setSystem(media.matches)
    sync()
    media.addEventListener('change',sync)
    return ()=>media.removeEventListener('change',sync)
  },[])
  useEffect(()=>{
    const change=()=>setHidden(document.hidden)
    document.addEventListener('visibilitychange',change)
    return ()=>document.removeEventListener('visibilitychange',change)
  },[])
  useEffect(()=>{
    if(offline){setReady(false);return}
    try{
      const probe=document.createElement('canvas').getContext('webgl2')
      if(!probe){fail('WebGL 2 unavailable');return}
      probe.getExtension('WEBGL_lose_context')?.loseContext()
      setReady(true)
    }catch{fail('Graphics unavailable')}
  },[offline])
  useEffect(()=>{
    if(offline||state!=='Loading')return
    const timer=setTimeout(()=>fail('Scene loading timed out'),15000)
    return ()=>clearTimeout(timer)
  },[offline,state])
  function open(name:Panel) {
    controls.current?.cancel()
    setPanel(name)
    dialog.current?.showModal()
  }
  function retry() { setLite(false); fail(''); status('Loading') }
  const moving = ['Walking','Running','Turning','Stopping'].includes(state)
  return <main>
    <header>
      <div className="brand"><Icon name="glasses"/>STROKE <span>/</span> SYNTAX</div>
      <nav aria-label="Tools">
        <button title="Destinations" aria-label="Destinations" onClick={()=>open('Destinations')}><Icon name="map"/></button>
        <button title="Controls" aria-label="Controls" onClick={()=>open('Controls')}><Icon name="help"/></button>
        <button title="Settings" aria-label="Settings" onClick={()=>open('Settings')}><Icon name="settings"/></button>
      </nav>
    </header>
    <section className="intro">
      <div className="mono kicker">Phase 02 <span>/</span> Prototype v0.2</div>
      <h1>Spatial Z<span>.</span></h1>
      <p>{offline?'Lightweight view':reduced?'Select a point to reposition Z.':'Click or tap the grid to move Z.'}</p>
    </section>
    {!offline ? <div id="stage">{system!==null&&ready&&<Boundary fail={fail}><Stage controls={controls} options={{run,reduced,paused:panel!==null||hidden}} status={status} fail={fail}/></Boundary>}</div> :
      <section className="fallback"><h2 role="status">{error||'Destinations'}</h2>
        {marks.map(m=><p key={m.id}><b>{m.id} / {m.name}</b> — {m.text}</p>)}
        <button onClick={()=>{if(error==='Scene failed to load')location.reload();else retry()}}>{error?'Retry 3D':'Return to 3D'}</button>
      </section>}
    {!offline && <>
      {process.env.NODE_ENV==='development'&&debug&&<pre id="diagnostics">Sampling…</pre>}
      <div className="readout mono"><i/><span role="status">{state}</span></div>
      <div className="dock" aria-label="Movement and gestures" role="group">
        {(['walk','run'] as const).map((name,i)=><button key={name} aria-pressed={run===!!i} onClick={()=>setRun(!!i)} disabled={reduced}><Icon name={name}/>{i?'Run':'Walk'}</button>)}
        <em/>
        <button disabled={state==='Loading'} onClick={()=>controls.current?.gesture('Wave')}><Icon name="wave"/>Wave</button>
        <button disabled={state==='Loading'} onClick={()=>controls.current?.gesture('Adjust')}><Icon name="glasses"/>Adjust</button>
      </div>
      <button disabled={state==='Loading'} className="reset" title={moving?'Stop movement':'Reset view'} aria-label={moving?'Stop movement':'Reset view'} onClick={()=>moving?controls.current?.cancel():controls.current?.reset()}><Icon name={moving?'stop':'center'}/></button>
    </>}
    <dialog ref={dialog} onClose={()=>setPanel(null)} aria-labelledby="title">
      <button className="close" aria-label="Close" onClick={()=>dialog.current?.close()}><Icon name="close"/></button>
      <h2 id="title">{panel}</h2>
      {panel==='Settings'&&<>
        <label>Motion<select aria-label="Motion" value={motion} onChange={e=>setMotion(e.target.value)}>
          <option>System</option><option>Standard</option><option>Reduced</option>
        </select></label>
        <label>Lightweight view<input type="checkbox" checked={lite} onChange={e=>{if(e.target.checked)setLite(true);else retry()}}/></label>
        {process.env.NODE_ENV==='development'&&<label>Diagnostics<input type="checkbox" checked={debug} onChange={e=>setDebug(e.target.checked)}/></label>}
        <p>Reduced motion uses instant travel and still poses.</p>
      </>}
      {panel==='Controls'&&<>
        <p>Click or tap the grid to move. Select Run for a faster pace. Choose a letter to visit a shape.</p>
        <p>Focus the scene with Tab or a click. Use WASD or arrow keys to move, hold Shift to run and press Escape to stop.</p>
        <p>Wave and Adjust pose Z. The frame button returns Z to the starting point.</p>
      </>}
      {panel==='Destinations'&&marks.map((m,i)=><article key={m.id}><strong>{m.id} / {m.name}</strong><p>{m.text}</p>
        {!offline&&<button disabled={state==='Loading'} onClick={()=>{dialog.current?.close();controls.current?.go(i)}}>Go to {m.id}</button>}</article>)}
    </dialog>
    <noscript><style>{'.readout,.dock,.reset,nav,.intro p{display:none}'}</style><section className="fallback">JavaScript is required for movement.{marks.map(m=><p key={m.id}>{m.id} — {m.text}</p>)}</section></noscript>
  </main>
}

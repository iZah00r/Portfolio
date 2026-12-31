'use client'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {useState,useRef,useEffect} from 'react'
import {powers} from '../scene/powers'
import {Atlas} from './atlas'
import {Corridor,type WorldId} from '../scene/corridor'
import {Expedition,names,sites,levels} from '../scene/geography'
import {marks,type Controls} from '../app/model'
import {Boundary} from '../app/boundary'
import {sonic} from './sound'
import {useSettings} from './settings'
import {profile} from './profile'
import {portfolio,zoneProjects,type Mode} from './catalog'
import {forgeDuration,genesisDuration} from './construction'
import {carryLine} from './line'
import {Experiment} from './lab'
import {ExhibitionFrame,Unfold} from './unfold'
import {ProjectDetails} from './projects'
import {systems} from './systems'
import {ApiSample} from './api-sample'
import './syntax.css'
import {studios as creativeStudios,sample} from './design'
import './origin.css'
import './atelier.css'
import './stroke.css'
import './nexus.css'
import './framework.css'
import {Workspace,Inspector} from './workspace'

import {PointZero} from './point-zero'
let returningTo=-1
const traversed=new Set<string>()
const Stage=dynamic(()=>import('../scene/stage'),{ssr:false})
const stages=['Idea','Sketch','Vector','Shape','Typography','Color','Composition','Artwork']
function Instruments({trip,reduced,trace}:{trip:Expedition,reduced:boolean,trace:()=>void}){
 const s=trip.studio
 const [,refresh]=useState('')
 useEffect(()=>{
   const timer=setInterval(()=>refresh([trip.active,s.core,s.tool,s.phase,s.color].join()),160)
   return ()=>clearInterval(timer)
 },[trip,s])
 const i=trip.active
 function choose(tool:string){
   s.tool=tool;s.age=reduced?3:0
   if(!reduced)trace()
   if(!tool)Object.assign(s,{playing:false,core:false,phase:0,color:'#7658d2'})
   refresh(tool)
 }
 return <>
 <details name="creative-tools" className="pigments">
 <summary title="Creative instruments" aria-label="Creative instruments">✎</summary><section>
 {['Vector Pen','Anchor','Shape','Pigment','Typography','Layers','Motion','Reset'].map((t,n)=><button key={t} style={{'--angle':n*45+'deg'} as React.CSSProperties} disabled={i<0||i>=6&&(t==='Layers'||t==='Motion')} aria-pressed={s.tool===t} onClick={()=>choose(t==='Reset'?'':t)}>{t}</button>)}
 {s.tool==='Pigment'&&<div>{['#7658d2','#ed889e','#47ad97','#efaa43','#24212b'].map((c,j)=><button key={c} aria-label={['Violet','Rose','Mint','Amber','Ink'][j]} style={{background:c}} onClick={()=>{s.color=c;choose('Pigment')}}/>)}</div>}
 </section></details>
 {i===6&&<button className="imprint" onClick={()=>{s.core=!s.core;s.age=0;s.phase=0;s.playing=s.core&&!reduced;if(!reduced)trace()}}>{s.core?'Close ×':'Imagination Unleashed'}</button>}
 {(i>=0&&i<6||s.core)&&<details name="creative-tools" className="study" key={i} open={s.core||undefined}>
 <summary>{['Interface Evolution','Identity Forging','Composition Unfolding','Motion Sculpting','Playable Design','Creative Sandbox','Imagination Unleashed'][i]}</summary>
 <section>
 <small>Illustrative study · {s.core?stages[Math.round(s.phase*7)]:i===0?['User Flow','Wireframe','Visual Design','Design System','Prototype'][Math.round(s.phase*4)]:['Responsive width','Rotate mark','Layer depth','Keyframe','Jump arc','Curve bend'][i]}</small>
 <input aria-label="Creative time travel" type="range" min="0" max="100" value={Math.round(s.phase*100)} onChange={e=>{s.playing=false;s.phase=+e.target.value/100;refresh(e.target.value)}}/>
 {!reduced&&<button onClick={()=>{if(s.phase>=1)s.phase=0;s.playing=!s.playing;refresh(String(s.playing))}}>{s.playing?'Pause':'Play'}</button>}
 <button onClick={()=>choose('')}>Reset</button>
 </section></details>}
 </>
}
export function Preview({children,world,sampleMode=false}:{sampleMode?:Mode,children:React.ReactNode,world?:'stroke'|'syntax'}){
 const art=world==='stroke'
 const engineering=world==='syntax'
 const studios=engineering?systems:creativeStudios
 const core=engineering?'System Core':'Creative Core'
 const zoned=!!world
 const [trip]=useState(()=>{
   const t=new Expedition(zoned,engineering)
   if(!zoned&&returningTo>=0){
     t.current=t.active=returningTo;t.position.copy(sites[t.current]);t.altitude=levels[t.current]
     t.visit(t.current)
   }
   return t
 })
 const [corridor]=useState(()=>new Corridor())
 const [shifting,shift]=useState(false)
 const [routing,route]=useState(false)
 useEffect(()=>{if(!zoned)returningTo=-1},[zoned])
 const {prefs,ready,update,mix}=useSettings()
 const vision=prefs.vision==='On'
 const toggleVision=()=>update('vision',vision?'Off':'On')
 const router=useRouter()
 const [active,select]=useState(-1)
 const work=world&&active>=0?zoneProjects(portfolio(zoned&&!sampleMode?"demo":sampleMode).projects,world,active):[]
 const [display,setDisplay]=useState<import('../app/model').Presentation>()
 const [feedback,announce]=useState("")
 useEffect(()=>{
   if(!feedback)return
   const timer=setTimeout(()=>announce(""),2200)
   return ()=>clearTimeout(timer)
 },[feedback])
 const [reading,setReading]=useState(false)
 const browseAfterClose=useRef(false)
 const trigger=useRef<HTMLElement|null>(null)
 const experimental=zoned&&active===studios.length-1
 function openLab(){
   if(display?.closing)return
   setReading(false)
   browseAfterClose.current=false
   if(!display)trigger.current=document.activeElement as HTMLElement
   controls.current?.cancel()
   if(!reduced)controls.current?.gesture('Trace')
   setDisplay({lab:true,technical:engineering,step:0,closing:false,projectIndex:0,fusion:false})
 }
 function openProjects(projectIndex=0){
   if(work[projectIndex]?.permission!=='demo'){gallery.current?.showModal();return}
   browseAfterClose.current=false
   trigger.current=document.activeElement as HTMLElement
   controls.current?.cancel()
   const fusion=work[projectIndex].worlds.length>1
   if(!reduced&&!fusion)controls.current?.gesture('Trace')
   trip.runtime.skip=false
   if(engineering){
     trip.runtime.repeatView=trip.runtime.presented.has(active)
     trip.runtime.presented.add(active)
     trip.runtime.running=false
   }
   setDisplay({step:0,closing:false,projectIndex,technical:engineering,fusion})
 }
 function switchView(technical:boolean){
   if(!display||display.closing||technical===display.technical)return
   setReading(false)
   if(!reduced)controls.current?.gesture('Trace')
   setDisplay({...display,technical,step:0})
 }
 function closeProjects(){
   setReading(false)
   setDisplay(old=>old&&{...old,closing:true})
 }
 const gallery=useRef<HTMLDialogElement>(null)
 const [finished,finish]=useState(()=>studios.map(()=>false))
 const exhibition=useRef<HTMLDialogElement>(null)
 function center(){select(-1);controls.current?.reset()}
 function touch(){
   if(!reduced)controls.current?.gesture('Trace')
   finish(old=>old.map((value,i)=>i===active?!value:value))
 }
 const title=world?.toUpperCase()??'Origin'
 const [error,fail]=useState(''),[state,status]=useState('Loading')
 const [hidden,setHidden]=useState(false),[system,setSystem]=useState(false)
 const epoch=useRef<number|null>(null)
 const [opening,start]=useState<number|null>(null)
 const controls=useRef<Controls|null>(null),worlds=useRef<HTMLDialogElement>(null)
 const permitted=ready&&prefs.lightweight==='Off'&&prefs.mode!=='Quick Access'
 const reduced=prefs.motion==='Reduced'||(prefs.motion==='System'&&system)
 function finishShift(){
   if(!corridor.pending)return
   corridor.pending=false
   const target=corridor.to
   if(target==='origin')returningTo=engineering?1:0
   if(!reduced)carryLine(target==='syntax'||target==='origin'&&engineering,target==='origin')
   route(true)
   router.push(target==='origin'?'/':'/'+target)
 }
 function travel(target:WorldId){
   if(shifting||routing)return
   const source=world??'origin',key=source+'-'+target
   controls.current?.cancel()
   router.prefetch(target==='origin'?'/':'/'+target)
   sonic.core?.play(target==='stroke'?'rise':target==='syntax'?'bit':'chime','power',undefined,.47)
   corridor.begin(source,target,traversed.has(key));traversed.add(key)
   if(reduced){finishShift();return}
   shift(true)
 }
 useEffect(()=>{
   if(!shifting||routing)return
   const key=(e:KeyboardEvent)=>{
     if(e.key==='Escape'){sessionStorage.removeItem("atlas.onward");corridor.pending=false;shift(false);return}
     if(e.key==='Enter')finishShift()
   }
   const timer=setTimeout(finishShift,reduced?0:corridor.duration)
   window.addEventListener('keydown',key)
   return ()=>{clearTimeout(timer);window.removeEventListener('keydown',key)}
 },[shifting,routing,reduced])
 useEffect(()=>{
   const media=matchMedia('(prefers-reduced-motion: reduce)')
   const sync=()=>setSystem(media.matches)
   const visibility=()=>setHidden(document.hidden||!!document.querySelector('dialog[open]:not(.unfold,.presenter,.observatory)'))
   document.addEventListener('toggle',visibility,true)
   sync();visibility();media.addEventListener('change',sync);document.addEventListener('visibilitychange',visibility)
   return ()=>{document.removeEventListener('toggle',visibility,true);media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',visibility)}
 },[])
 useEffect(()=>{
   if(!permitted||error)return
   const probe=document.createElement('canvas').getContext('webgl2')
   if(!probe){fail('WebGL unavailable');return}
   probe.getExtension('WEBGL_lose_context')?.loseContext()
   if(!zoned)try{if(prefs.opening==='Always'||prefs.opening!=='Skip'&&!localStorage.getItem('origin.seen')||new URLSearchParams(location.search).get("intro")==="full"){
     if(!reduced&&trip.current===2)start(Infinity)
     localStorage.setItem('origin.seen','1')
   }}catch{}
   status('Loading')
   const timer=setTimeout(()=>{if(!controls.current)fail('Scene loading timed out')},15000)
   return ()=>clearTimeout(timer)
 },[permitted,error,zoned])
 useEffect(()=>{
   if(!display){
     const opener=trigger.current
     trigger.current=null
     if(opener?.isConnected){
       if(browseAfterClose.current)worlds.current?.showModal()
       else opener.focus({preventScroll:true})
     }
     return
   }
   const timer=setTimeout(()=>{
     if(display.closing)setDisplay(undefined)
     else if(!(zoned&&display.lab))setReading(true)
   },reduced?50:display.fusion?(display.closing?740:2500):display.closing?420:engineering?(trip.runtime.repeatView?650:3600):1650)
   return ()=>clearTimeout(timer)
 },[!!display,display?.closing,display?.technical,display?.lab?display.step:-1,reduced])
 useEffect(()=>{
   if(error||!permitted){sonic.core?.leave();setReading(false);setDisplay(undefined);select(-1)}
 },[error,permitted])
 useEffect(()=>{
   if(!permitted||error||prefs.visionShortcut==='Off')return
   function shortcut(e:KeyboardEvent){
     if(e.defaultPrevented||e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.key.toLowerCase()!=='v')return
     if(document.querySelector('dialog[open]:not(.unfold)'))return
     if(e.target instanceof HTMLElement&&(e.target.isContentEditable||e.target.closest('input,select,textarea,form,[role=textbox]')))return
     toggleVision()
   }
   window.addEventListener('keydown',shortcut)
   return ()=>window.removeEventListener('keydown',shortcut)
 },[permitted,error,vision,prefs.visionShortcut])
 useEffect(()=>{
   if(!world||!permitted||error||display||shifting)return
   const home=document.querySelector('.mast .brand')
   const returning=(e:Event)=>{
     if(e instanceof MouseEvent&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();travel('origin')}
   }
   home?.addEventListener('click',returning,true)
   return ()=>home?.removeEventListener('click',returning,true)
 },[world,permitted,reduced,error,engineering,display,shifting])
 const expanded=useRef(false)
 useEffect(()=>{
   if(zoned&&state!=='Loading'&&!expanded.current){
     expanded.current=true
     if(zoned&&!reduced){
       try{
         const replay=prefs.opening==='Always'||new URLSearchParams(location.search).get('intro')==='full'
         if(replay||prefs.opening!=='Skip')start(performance.now()-(replay||!localStorage.getItem(engineering?'syntax.seen':'stroke.seen')?0:engineering?17500:14600))
         localStorage.setItem(engineering?'syntax.seen':'stroke.seen','1')
       }catch{if(prefs.opening!=='Skip')start(performance.now())}
     }else if(!reduced)start(performance.now())
   }
 },[zoned,state,reduced])
 useEffect(()=>{
   if(opening===null)return
   if(reduced||!permitted||error){start(null);return}
   if(opening===Infinity&&state!=='Loading'){const now=performance.now();start(Math.max(now-1930,epoch.current??now));return}
   const skip=(e?:Event)=>{
     if(e?.target instanceof Element&&e.target.closest('.resonance')||e instanceof KeyboardEvent&&e.key==='Tab')return
     start(null)
   }
   const timer=opening===Infinity?undefined:setTimeout(skip,Math.max(0,opening+(engineering?20000:art?17000:(genesisDuration+forgeDuration)*1000)-performance.now()))
   window.addEventListener('pointerdown',skip,true)
   window.addEventListener('keydown',skip,true)
   return ()=>{clearTimeout(timer);window.removeEventListener('pointerdown',skip,true);window.removeEventListener('keydown',skip,true)}
 },[opening,reduced,permitted,error,zoned,state])
 useEffect(()=>{
   if(!zoned||state==='Loading'||opening!==null||!expanded.current)return
   let raw
   try{raw=sessionStorage.getItem('atlas.onward')
   if(!raw)return
   sessionStorage.removeItem('atlas.onward')}catch{return}
   const target=/^\[([12]),([0-8])\]$/.exec(raw)
   if(target&&+target[1]===(engineering?2:1)&&trip.map.sites[+target[2]]){
     const id=+target[2]
     window.requestAnimationFrame(()=>{trip.method='Fly';trip.go(id)})
   }
 },[zoned,engineering,trip,state,opening])
 if(!permitted||error)return <>{!ready&&!zoned&&<PointZero epoch={epoch}/>}<div className={ready?'':'origin-pending'}>
   {error&&<aside role="status">{error}. Lightweight view. <button onClick={()=>fail('')}>Retry 3D</button></aside>}{children}</div></>
 const intro=opening!==null&&!reduced
 const assembling=zoned&&!reduced&&!expanded.current&&state==='Loading'
 const moving=['Running','Walking','Turning','Stopping'].includes(state)
 const shortcutEnabled=prefs.visionShortcut==='On'
 const visionButton=<button className="vision-toggle" aria-label="Vision Mode" aria-keyshortcuts={shortcutEnabled?'V':undefined}
   aria-pressed={vision} title={art?"Designer’s Eye (V)":shortcutEnabled?'Vision Mode (V)':'Vision Mode'} onClick={toggleVision}>
   <svg width="32" height="20" viewBox="0 0 54 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3">
     <circle cx="13" cy="12" r="10"/><circle cx="41" cy="12" r="10"/><path d="M23 11Q27 8 31 11"/>
   </svg><span>{engineering?"Debug":"Vision"}{!engineering&&shortcutEnabled&&' · V'}</span>
 </button>
 return <section data-still={reduced||undefined} data-shift={shifting||routing||undefined} data-genesis={intro||undefined} className={'origin'+(art?' imaginarium':'')+(engineering?' engineering':'')+(zoned?' design-world'+(intro?' expanding':''):intro&&opening!==Infinity?' opening':'')} aria-label={title} data-state={state}>
   <Boundary fail={fail}><Stage corridor={corridor} expedition={trip} controls={controls} status={status} fail={fail} opening={assembling?Infinity:intro?opening:null}
     display={display}
     zone={zoned?{active,finished,openProjects:work.length?()=>openProjects():experimental?openLab:undefined}:undefined}
     enter={zoned?select:i=>travel(i?'syntax':'stroke')}
     options={{vision,steady:prefs.camera==='Steady',interactions:prefs.interactions==='On',form:engineering?'Engineer':zoned?'Creator':'Origin',run:false,reduced,paused:hidden||reading,quality:prefs.quality,manual:true}}/></Boundary>
   {(shifting||routing)&&<div className="passage">{routing?<span role="status">Opening {corridor.to}…</span>:<button autoFocus onClick={finishShift}>Skip transition →</button>}</div>}
   {!zoned&&(state==='Loading'||intro)&&<PointZero epoch={epoch} opening={opening} still={reduced||opening===null} ready={state!=='Loading'}/>}
   {(intro||state==='Loading')&&prefs.sound==='On'?<div className="resonance"><button onClick={()=>update('sound','Off')}>Mute sound</button></div>:!mix.answered&&(intro||state==='Loading')&&<div className="resonance">RESONANCE <button onClick={()=>update('sound','On')}>Enable sound</button><button onClick={()=>update('sound','Off')}>Continue silently</button></div>}
   {intro&&<><button className="bypass" onClick={()=>start(null)}>Skip intro →</button></>}
   {!intro&&!display&&!reading&&<div className="power-tools">
     <details name={art?'creative-tools':undefined}><summary>Powers</summary><div>
     {powers.map((name,i)=> <button key={name} style={engineering?undefined:{'--angle':i*40+'deg'} as React.CSSProperties} onClick={e=>{
       const panel=e.currentTarget.closest('details')!
       const result=controls.current?.power?.(name)??'Loading'
       announce(result)
       if(result===name||result==='Released')panel.open=false
     }}>{i+1} · {engineering?(['Data Dash','Air Dash','Cursor Boost','Power Leap','Execution Pulse','Packet Surf','Acrobatic Ascent','Line Swing','Reality Break'][i]):name}</button>)}
     <small>Focus the grid for keys 1–9. Repeat to release. Escape stops movement.</small>
     </div></details><output>{feedback}</output>
   </div>}
   {art&&!display&&!intro&&!reading&&<><Atlas trip={trip} enter={center} onZone={select}/><Instruments trip={trip} reduced={reduced} trace={()=>controls.current?.gesture('Trace')}/></>}
   {!zoned&&<Atlas trip={trip} enter={i=>travel(i?'syntax':'stroke')}/>}
   {engineering&&!intro&&!reading&&!display&&<><Atlas trip={trip} enter={center} onZone={select}/><Workspace trip={trip} vision={vision} reduced={reduced} trace={()=>controls.current?.gesture("Trace")} /><header className="sys-top"><b>SYNTAX <small>Infinite Framework</small></b><button onClick={()=>travel("origin")}>Origin</button> / <button onClick={()=>travel("stroke")}>Stroke</button> /</header></>}
   {art&&<a className="art-brand" onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();travel("origin")}}} href="/">STROKE <em>/</em><small>THE INFINITE IMAGINARIUM</small></a>}
   {zoned?<><div className="studio-heading" hidden={active<0} aria-live="polite">
    <h1>{active<0?title:zoned?trip.map.names[active]:studios[active].name}<span aria-hidden="true">{engineering?'_':'.'}</span></h1>
    {active<0?<p className="core-name">{art?'Where imagination becomes form.':core}{sampleMode==='demo'&&' · Demo'}</p>:<p>{engineering&&(vision||finished[active])?systems[active].flow:studios[active].text}</p>}
   </div>
   {active>=0&&<div className="studio-tools">
     <button onClick={center}>← Core</button>
     <button aria-pressed={finished[active]} onClick={touch}>{engineering?(finished[active]?'Disconnect':'Engineer’s Command'):finished[active]?'Undo touch':'Creator’s Touch'}</button>
     {experimental&&<button onClick={openLab}>Experiment</button>}
     {(zoned||sampleMode==='demo')&&work.some(p=>p.worlds.length>1)?work.map((p,i)=>
       <button key={p.id} onClick={()=>openProjects(i)}>{p.title}{p.worlds.length>1?' · Fusion':''} (Demo)</button>
     ):work.length>0&&<button onClick={()=>openProjects()}>{work[0]?.permission==='demo'?'Demo':sampleMode?'Sample project':'Projects'} ({work.length})</button>}
     {active===(engineering?1:2)&&<button onClick={()=>exhibition.current?.showModal()}>View sample ↗</button>}
   </div>}
   {active>=0&&!work.length&&<p className="empty-zone">No published projects in {studios[active].name} yet.</p>}
   {display?.lab&&<ExhibitionFrame label="Interactive experiment" closing={display.closing} reduced={reduced} close={closeProjects}>
     <header><small>{title} / Lab</small><nav>{visionButton}<button onClick={closeProjects}>Close ×</button></nav></header>
     <Experiment studio={art?trip.studio:undefined} spatial technical={engineering} gesture={name=>{
       if(reduced||display.closing)return
       setDisplay({...display,step:display.step+1})
       setReading(false)
       controls.current?.gesture(name)
     }}/>
   </ExhibitionFrame>}
   {display&&!display.lab&&work[display.projectIndex]&&<Unfold firstRun={engineering&&!trip.runtime.repeatView} inspector={engineering&&display.technical?<Inspector index={active}/>:undefined} skip={engineering?()=>trip.runtime.skip=true:undefined} experiment={experimental?openLab:undefined} perspective={display.fusion?display.technical:undefined}
     switchView={switchView} visionButton={visionButton} project={work[display.projectIndex]} step={display.step} closing={display.closing} reduced={reduced}
     change={step=>setDisplay(old=>old&&{...old,step})} close={closeProjects} browse={()=>{browseAfterClose.current=true;closeProjects()}}/>}
   {sampleMode!=='demo'&&<dialog ref={gallery} className="gallery" aria-label="Project exhibition" onClose={()=>gallery.current?.querySelectorAll('video').forEach(video=>video.pause())}>
     <form method="dialog"><button>Close projects</button></form>
     {work.map(p=><article key={p.id}>
       <h2>{p.title}</h2>
       <ProjectDetails project={p}/>
       <Link className="action" href={'/work/'+p.slug}>Read case study ↗</Link>
     </article>)}
   </dialog>}
   <dialog ref={exhibition} aria-label="Sample exhibition">
     {engineering?<ApiSample/>:<><small>Composition · Sample exhibition</small>
     <h2>{sample.title}</h2>
     <svg viewBox="0 0 128 170" height="260" role="img" aria-label={sample.description}>
       <rect width="128" height="170" fill="#fffdf6"/>
       {Array.from({length:9},(_,i)=><rect key={i} x={12+i*12} y="12" width="6.8" height="138" fill="#6548f5"/>)}
       <circle cx="48" cy="64" r="48" fill="#ff5436"/><circle cx="106" cy="140" r="18" fill="#f5cd47"/>
     </svg>
     <p>{sample.description}</p></>}
     <form method="dialog"><button>Close exhibition</button></form>
   </dialog></>:<div className="identity"><h1>{profile.name}</h1><p>{profile.title.split(' & ')[0]} <span>&amp;</span> {profile.title.split(' & ')[1]}</p></div>}
   {!zoned&&<div className="nexus-bar"><strong>ORIGIN<small>THE INFINITE ATELIER</small></strong><button onClick={()=>travel('stroke')}>STROKE</button><button onClick={()=>travel('syntax')}>SYNTAX</button></div>}
   <div className="location"><i/> {engineering?'System Core':zoned?'Design World':'Origin'}{sampleMode==='demo'&&' · Demo'}</div>
   <nav className="dock" aria-label={title+' controls'}>
     <button aria-label={art?"Creative Index":undefined} onClick={()=>{if(engineering)document.querySelector<HTMLButtonElement>('.engineering .compass[data-create] button[aria-expanded=true]')?.click();controls.current?.cancel();worlds.current?.showModal()}}><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="9"/><ellipse cx="10" cy="10" rx="4" ry="9"/><path d="M1 10h18"/></svg>{art?<><span>Index</span><svg aria-hidden="true" width="23" height="18" viewBox="0 0 23 18"><path d="M0 1H23M0 9H23M0 17H23" stroke="currentColor" strokeWidth="2"/></svg></>:zoned?'Menu':'Index'}</button>
     <button disabled={state==='Loading'} aria-label="Return Z to center" title="Return to center" onClick={center}>
       <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
         <circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2" fill="currentColor"/>
         <path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>
       </svg>
     </button>
     {visionButton}
     {moving?<button className="hint" onClick={()=>controls.current?.cancel()}>Stop movement ×</button>:prefs.hints==='On'&&active<0&&<span className="hint">{state==='Loading'?'Opening '+title+'…':prefs.mode==='Explore'?'Focus the grid · WASD or arrow keys to move':zoned?'Tap to move · Select a zone':'Tap to move · Atlas for guided travel'}</span>}
     <Link href="/lite">Quick Access <span>↗</span></Link>
   </nav>
   {zoned?<dialog className="world-menu" ref={worlds} aria-label="Choose a zone">
    <h2>{art?'Creative Index':'System Navigator'}</h2>
    {engineering&&<p>Current location · {trip.map.names[trip.active]??trip.mode}</p>}
    {zoned&&<><label>Travel by <select onFocus={e=>e.currentTarget.value=trip.method} defaultValue={trip.method} onChange={e=>trip.method=e.target.value}><option>Fly</option><option>Walk</option><option>Guide</option><option>Quick Access</option></select></label> <Link href="/work?demo=1">Demo projects ↗</Link></>}
    {sampleMode==='demo'&&<Link className="textlink" href="/work?demo=1">Demonstration projects</Link>}
    <form method="dialog">
     {studios.map((s,i)=><button key={s.name} disabled={state==='Loading'} onClick={()=>{if(zoned&&trip.method==="Quick Access"){const d=zoneProjects(portfolio("demo").projects,world!,i)[0];if(d){router.push("/work/"+d.slug);return}}select(-1);controls.current?.go(i)}} data-scout={i} className="destination"><span>0{i+1}</span> {zoned?trip.map.names[i]:s.name} <span>→</span></button>)}
     <button onClick={()=>{worlds.current?.close();exhibition.current?.showModal()}} type="button">Sample exhibition ↗</button>
     {art&&<><button type="button" onClick={()=>{worlds.current?.close();document.querySelector<HTMLButtonElement>('.mast .tools')?.click()}}>Settings</button><button type="button" onClick={()=>{worlds.current?.close();document.querySelector<HTMLButtonElement>('.imaginarium .atlas-access')?.click()}}>Creative Atlas</button><Link href="/lite">Quick Access ↗</Link><button onClick={()=>trip.go(7)}>First Stroke</button>{!reduced&&<button onClick={()=>location.assign(location.pathname+'?intro=full'+(sampleMode==='demo'?'&demo=1':''))}>Replay Creative Genesis</button>}</>}
     {engineering&&<><button onClick={()=>trip.go(8)}>Arrival Terminal</button><button type="button" onClick={()=>{worlds.current?.close();document.querySelector<HTMLButtonElement>(".mast .tools")?.click()}}>Settings</button>{!reduced&&<button onClick={()=>location.assign("/syntax?intro=full")}>Replay System Genesis</button>}</>}
     <button onClick={center}>{engineering?"System Core":"Return to core"}</button>
     <button onClick={()=>travel('origin')}>← Origin</button>
     <button onClick={()=>travel(engineering?'stroke':'syntax')}>{engineering?'STROKE':'SYNTAX'} →</button>
     <button>Close</button>
    </form>
   </dialog>:<dialog className="world-menu" ref={worlds} aria-label="Choose a world">
    <h2>Atelier Index</h2>
    {!reduced&&<button onClick={()=>location.assign('/?intro=full')}>Replay World Forge</button>}
    <label>Travel by <select defaultValue={trip.method} onChange={e=>trip.method=e.target.value}><option>Fly</option><option>Walk</option><option disabled={trip.airborne}>Guide</option><option>Quick Access</option></select></label>
    <form method="dialog"><button onClick={center}>Origin · Center</button>
    {marks.map((m,i)=><button className={'destination '+m.id+'-link'} key={m.id} disabled={state==='Loading'} onClick={()=>trip.method==='Quick Access'?router.push('/'+m.id):controls.current?.go(i)}>{m.name} · {m.text} <span>→</span></button>)}</form>
    <form method="dialog" className="index-list">
    {[3,6,7,9,8,10,4,5,2].map(i=>{
      const direct=['','','','/about','','','/experience','/skills','/resume','/work','/contact'][i]
      return <div key={i}><button onClick={()=>trip.method==='Quick Access'&&direct?router.push(direct):trip.go(i)}>{names[i]}</button>
      {direct&&<Link href={direct}>Read ↗</Link>}</div>
    })}
    </form>
    <Link className="textlink" href="/lite">Lightweight portfolio ↗</Link>
    <form method="dialog"><button>Close</button></form>
   </dialog>}
 </section>
}

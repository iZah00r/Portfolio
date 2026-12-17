'use client'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {useState,useRef,useEffect} from 'react'
import {marks,type Controls} from '../app/model'
import {Boundary} from '../app/boundary'
import {useSettings} from './settings'
import './origin.css'

const Stage=dynamic(()=>import('../scene/stage'),{ssr:false})
export function Preview({children}:{children:React.ReactNode}){
 const {prefs,ready}=useSettings()
 const router=useRouter()
 const [error,fail]=useState(''),[state,status]=useState('Loading')
 const [hidden,setHidden]=useState(false),[system,setSystem]=useState(false)
 const [opening,start]=useState<number|null>(null)
 const controls=useRef<Controls|null>(null),worlds=useRef<HTMLDialogElement>(null)
 const permitted=ready&&prefs.lightweight==='Off'&&prefs.mode!=='Quick Access'
 const reduced=prefs.motion==='Reduced'||(prefs.motion==='System'&&system)
 useEffect(()=>{
   const media=matchMedia('(prefers-reduced-motion: reduce)')
   const sync=()=>setSystem(media.matches)
   const visibility=()=>setHidden(document.hidden||!!document.querySelector('dialog[open]'))
   document.addEventListener('toggle',visibility,true)
   sync();visibility();media.addEventListener('change',sync);document.addEventListener('visibilitychange',visibility)
   return ()=>{document.removeEventListener('toggle',visibility,true);media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',visibility)}
 },[])
 useEffect(()=>{
   if(!permitted||error)return
   const probe=document.createElement('canvas').getContext('webgl2')
   if(!probe){fail('WebGL unavailable');return}
   probe.getExtension('WEBGL_lose_context')?.loseContext()
   try{if(!localStorage.getItem('origin.seen')){
     start(performance.now())
     localStorage.setItem('origin.seen','1')
   }}catch{}
   status('Loading')
   const timer=setTimeout(()=>{if(!controls.current)fail('Scene loading timed out')},15000)
   return ()=>clearTimeout(timer)
 },[permitted,error])
 useEffect(()=>{
   if(opening===null)return
   if(reduced||!permitted||error){start(null);return}
   const skip=()=>start(null)
   const timer=setTimeout(skip,Math.max(0,opening+8000-performance.now()))
   window.addEventListener('pointerdown',skip,true)
   window.addEventListener('keydown',skip,true)
   return ()=>{clearTimeout(timer);window.removeEventListener('pointerdown',skip,true);window.removeEventListener('keydown',skip,true)}
 },[opening,reduced,permitted,error])
 if(!permitted||error)return <div className={ready?'':'origin-pending'}>
   {error&&<aside role="status">{error}. Lightweight view. <button onClick={()=>fail('')}>Retry 3D</button></aside>}{children}</div>
 const intro=opening!==null&&!reduced
 const moving=['Running','Walking','Turning','Stopping'].includes(state)
 return <section className={'origin'+(intro?' opening':'')} aria-label="Origin" data-state={state}>
   <Boundary fail={fail}><Stage controls={controls} status={status} fail={fail} opening={intro?opening:null}
     enter={i=>router.push('/'+marks[i].id)}
     options={{form:'Origin',run:false,reduced,paused:hidden,quality:prefs.quality,manual:prefs.mode==='Explore'}}/></Boundary>
   {intro&&<><i className="seed"/><button className="bypass" onClick={()=>start(null)}>Skip intro →</button></>}
   <div className="identity"><h1>Zahoor Ullah</h1><p>Creative Developer <span>&amp;</span> Software Engineer</p></div>
   <div className="location"><i/> Origin</div>
   <nav className="dock" aria-label="Origin controls">
     <button onClick={()=>{controls.current?.cancel();worlds.current?.showModal()}}><svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="9"/><ellipse cx="10" cy="10" rx="4" ry="9"/><path d="M1 10h18"/></svg>Worlds</button>
     <button disabled={state==='Loading'} aria-label="Return Z to center" title="Return to center" onClick={()=>controls.current?.reset()}>◎</button>
     {moving?<button className="hint" onClick={()=>controls.current?.cancel()}>Stop movement ×</button>:prefs.hints==='On'&&<span className="hint">{state==='Loading'?'Opening Origin…':prefs.mode==='Explore'?'Focus the grid · WASD or arrow keys to move':'Tap to move · Select a portal to enter'}</span>}
     <Link href="/lite">Quick Access <span>↗</span></Link>
   </nav>
   <dialog ref={worlds} aria-label="Choose a world">
    <h2>Choose a world</h2>
    <form method="dialog"><button onClick={()=>controls.current?.reset()}>Origin · Center</button>
    {marks.map((m,i)=><button key={m.id} disabled={state==='Loading'} onClick={()=>controls.current?.go(i)}>{m.name} · {m.text} →</button>)}</form>
    <nav><Link href="/about">About</Link><Link href="/resume">Resume</Link><Link href="/contact">Contact</Link></nav>
    <form method="dialog"><button>Close</button></form>
   </dialog>
 </section>
}

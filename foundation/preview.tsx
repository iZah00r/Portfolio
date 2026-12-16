'use client'
import dynamic from 'next/dynamic'
import {useState,useRef,useEffect} from 'react'
import type {Controls} from '../app/model'
import {Boundary} from '../app/boundary'
import {useSettings} from './settings'
const Stage=dynamic(()=>import('../scene/stage'),{ssr:false})
export function Preview(){
 const {prefs,ready}=useSettings()
 const [open,setOpen]=useState(false),[error,fail]=useState(''),[state,status]=useState('Loading'),[hidden,setHidden]=useState(false),[system,setSystem]=useState(false)
 const [session,setSession]=useState(0)
 const controls=useRef<Controls|null>(null),launch=useRef<HTMLButtonElement>(null)
 const permitted=ready&&prefs.lightweight==='Off'&&prefs.mode!=='Quick Access'
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)')
 const sync=()=>setSystem(media.matches),visibility=()=>setHidden(document.hidden)
 sync();media.addEventListener('change',sync);document.addEventListener('visibilitychange',visibility)
 return ()=>{media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',visibility)}},[])
 useEffect(()=>{if(!permitted)setOpen(false)},[permitted])
 useEffect(()=>{if(!open||error||state!=='Loading')return;const timer=setTimeout(()=>fail('Scene loading timed out'),15000);return ()=>clearTimeout(timer)},[open,error,state])
 function start(){fail('');status('Loading');setSession(n=>n+1);setOpen(true)}
 if(!permitted)return null
 return <section className="preview">{open?<><div className="toolbar"><strong>Spatial Z</strong><span role="status">{error||state}</span><button onClick={()=>{setOpen(false);requestAnimationFrame(()=>launch.current?.focus())}}>Close study</button></div>{error?<div className="notice"><p>The text index is available below.</p><button onClick={start}>Retry scene</button></div>:<div className="canvas"><Boundary key={session} fail={fail}><Stage controls={controls} status={status} fail={fail} options={{run:false,reduced:prefs.motion==='Reduced'||(prefs.motion==='System'&&system),paused:hidden,quality:prefs.quality,manual:prefs.mode==='Explore'}}/></Boundary></div>}{prefs.hints==='On'&&<p>{prefs.mode==='Explore'?'Focus the grid and use the arrow keys.':'Select a marker or click the grid for guided travel.'}</p>}{process.env.NODE_ENV==='development'&&<details><summary>Diagnostics</summary><pre id="diagnostics"/></details>}</>:<button ref={launch} className="textlink" onClick={start}>Launch Spatial Z study ↗</button>}</section>
}

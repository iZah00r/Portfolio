'use client'
import Link from 'next/link'
import {useState,useEffect} from 'react'
import {curve,lookup,network} from './experiment'
import {useSettings} from './settings'
import type {Gesture} from '../app/model'
import './lab.css'

function Terminal(){
  const [reply,respond]=useState(lookup('help'))
  return <details><summary>Simulated terminal</summary>
    <form onSubmit={e=>{
      e.preventDefault()
      const input=e.currentTarget.elements.namedItem('command') as HTMLInputElement
      respond(lookup(input.value))
      input.value=''
    }}>
      <input name="command" maxLength={24} autoComplete="off" aria-label="Portfolio command" placeholder="help"/>
      <button>Run</button>
    </form>
    <div role="status">{reply.href?<Link href={reply.href}>{reply.text} ↗</Link>:reply.text}</div>
  </details>
}

const initial=[5,2,4,1,3]
const edges=[true,true,true,true]
const letters='ABCDE'
type Props={studio?:import('../scene/geography').Expedition['studio'];technical:boolean;spatial?:boolean;gesture?:(name:Gesture)=>void}

export function Experiment({studio,technical,spatial,gesture}:Props){
  const {prefs}=useSettings()
  const [bend,setBend]=useState(62)
  const [copies,setCopies]=useState(12)
  const [color,setColor]=useState('#6548f5')
  useEffect(()=>{if(studio)Object.assign(studio,{bend,copies,ink:color})},[studio,bend,copies,color])
  const [links,connect]=useState(edges)
  const [tick,advance]=useState(0)
  const [running,run]=useState(false)
  const [secret,reveal]=useState(false)
  const [revision,setRevision]=useState(0)
  function reset(){
    run(false);advance(0);connect(edges);setBend(62);setCopies(12);setColor('#6548f5')
    reveal(false);setRevision(n=>n+1)
  }
  const limit=edges.length**2
  const vision=prefs.vision==='On'
  useEffect(()=>{
    if(!running)return
    if(tick>=limit){run(false);return}
    const timer=setTimeout(()=>advance(t=>t+1),650)
    return ()=>clearTimeout(timer)
  },[running,tick,limit])
  let state={values:initial,edge:-1,action:'Ready'}
  for(let i=0;i<tick;i++)state=network(state.values,links,i)
  const accent=technical?(spatial?'#22d3ee':'currentColor'):color
  const mark=technical?'</>':'∞'
  const title=technical?'Signal sort':'Curve loom'
  return <>
    <div className={spatial?'unfold-view lab-view':'lab-view'}>
      <svg viewBox="-120 -120 240 240" role="img" aria-label={technical?'Connected values '+state.values.join(', '):copies+' rotated curves, bend '+bend+', color '+color}
        fill="none" stroke={accent} strokeWidth="1.3">
        {vision&&<g stroke="currentColor" opacity=".32" strokeDasharray="2 4">
          {[-90,-45,0,45,90].map(i=><path key={i} d={'M-106 '+i+'h212 M'+i+' -106v212'}/>)}
        </g>}
        {technical?<>
          {links.map((on,i)=><path key={i} d={'M'+(i*48-96)+' 46h48'} strokeDasharray={on?'':'2 5'} opacity={on?1:.35} strokeWidth={state.edge===i?4:1}/>)}
          {state.values.map((value,i)=><g key={i} transform={'translate('+(i*48-96)+' 46)'}>
            <rect x="-10" y={-24-value*21} width="20" height={value*21} fill={accent} fillOpacity={state.edge>=0&&(state.edge===i||state.edge===i-1) ? .65 : .1}/>
            <circle r="14" fill="var(--bg)"/>
            <text y="5" textAnchor="middle" stroke="none" fill="currentColor">{value}</text>
            <text y="39" textAnchor="middle" stroke="none" fill="currentColor">{letters[i]}</text>
          </g>)}
        </>:<>
          {Array.from({length:copies},(_,i)=><path key={i} transform={'rotate('+360*i/copies+')'} d={curve(bend)} fill={color} fillOpacity=".075"/>)}
          {vision&&<path d={'M0 0L'+bend+' -28L'+(-bend)+' -84L0 -98'} stroke="currentColor" strokeDasharray="3 3"/>}
        </>}
        {secret&&<text textAnchor="middle" stroke="none" fill="currentColor" y="117">{technical?'01 · Z · 10':'○—○'}</text>}
      </svg>
    </div>
    <article className={'lab-controls'+(spatial?' unfold-copy':'')}>
      <small>Interactive demonstration · {technical?'SYNTAX':'STROKE'}</small>
      <h2>{title}</h2>
      {technical?<>
        <p>Bubble sort compares neighbors from left to right. Switch a link off to split the chain. Editing links restarts the simulation.</p>
        <div className="lab-actions" role="group" aria-label="Node connections">
          {links.map((on,i)=><button key={i} aria-pressed={on} onClick={()=>{
            run(false);advance(0);connect(links.map((v,j)=>j===i?!v:v))
          }}>{letters[i]}{on?'—':' · '}{letters[i+1]}</button>)}
        </div>
        <div className="lab-actions">
          <button disabled={running||tick>=limit} onClick={()=>advance(t=>t+1)}>Step</button>
          <button disabled={tick>=limit} onClick={()=>run(!running)}>{running?'Pause':'Simulate'}</button>
        </div>
        <div role="status">{tick}/{limit} · {state.action} {tick>0&&letters.slice(state.edge,state.edge+2)} · {state.values.join(' ')}</div>
        <Terminal key={revision}/>
      </>:<>
        <p>Rotate a Bézier loop around a shared point. Reverse the bend to change the weave.</p>
        <label>Bend <input type="range" min="-96" max="96" value={bend} onChange={e=>setBend(+e.target.value)}/>{bend}</label>
        <label>Copies <input type="range" min="3" max="24" value={copies} onChange={e=>setCopies(+e.target.value)}/>{copies}</label>
        <label>Ink <input type="color" value={color} onChange={e=>setColor(e.target.value)}/>{color}</label>
      </>}
      <div className="lab-actions">
        <button onClick={reset}>Reset</button>
        <button aria-label={technical?'Inspect code symbol':'Inspect infinity symbol'} aria-pressed={secret} onClick={()=>{
          reveal(!secret)
          if(!secret&&prefs.interactions==='On')gesture?.(technical?'Adjust':'Wave')
        }}>{mark}</button>
      </div>
      <div role="status">{secret&&(technical?'01 · Z · 10 — Focus restored.':'○—○　Everything begins with a line.')}</div>
      {spatial?<Link href={technical?'/lab?mode=syntax':'/lab'}>Lightweight Lab ↗</Link>:<Link href={technical?'/syntax?demo=1':'/stroke?demo=1'}>{technical?'SYNTAX · Lab':'STROKE · Experiment'} ↗</Link>}
    </article>
  </>
}

export function Lab({engineering}:{engineering:boolean}){
  const [technical,select]=useState(engineering)
  return <section className="lab-page">
    <div className="lab-actions">{['STROKE','SYNTAX'].map((name,i)=>
      <button key={name} aria-pressed={technical===!!i} onClick={()=>select(!!i)}>{name}</button>)}</div>
    <div className="lab-grid"><Experiment key={String(technical)} technical={technical}/></div>
  </section>
}

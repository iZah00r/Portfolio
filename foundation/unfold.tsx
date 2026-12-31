import Link from 'next/link'
import {useEffect,useRef} from 'react'
import type {Project} from './catalog'
import {DemoArt} from './demo-art'
import {ProjectMedia} from './projects'
import {palettes,processes} from './process'
import {systems} from './systems'
import './unfold.css'

export function Unfold({firstRun,inspector,skip,experiment,perspective,switchView,visionButton,project,step,change,close,browse,closing,reduced}:{
  firstRun?:boolean
  inspector?:React.ReactNode
  skip?:()=>void
  experiment?:()=>void
  perspective?:boolean
  switchView?:(technical:boolean)=>void
  visionButton?:React.ReactNode
  project:Project
  step:number
  change:(index:number)=>void
  close:()=>void
  browse:()=>void
  closing:boolean
  reduced:boolean
}){
  const technical=perspective??project.worlds.includes('syntax')
  const zone=project.zones[perspective===false?1:0]
  const stages=perspective===false?[
    'Sketch a racing line that reads clearly through the bend.',
    'Use contrasting kerbs to define the track edges.',
    'Place a visual cue before the apex to guide steering.'
  ]:processes[zone]
  const flow=systems.find(s=>s.name===zone)?.flow.split(' → ')
  const labels=flow??['Explore','Compose','Refine']
  const colors=palettes[zone as keyof typeof palettes]
  return <ExhibitionFrame closing={closing} reduced={reduced} close={close}>
    <header>
      <small>{technical?'SYNTAX':'STROKE'}　/　{zone}</small>
      <nav>{skip&&!reduced&&<button onClick={skip}>Skip transition</button>}{visionButton} <button onClick={browse}>Zones</button> <button onClick={close}>Close projects ×</button></nav>
    </header>
    <div className="unfold-view">
      <div className="source-art" hidden><DemoArt project={project}/></div>
      {flow?<ol className="flow" aria-label="Component data flow">
        {flow.map((name,i)=><li key={name} aria-current={i===step?'step':undefined}>
          {i>0&&<span aria-hidden="true">→</span>}{name}
        </li>)}
      </ol>:<div className="palette" aria-label="Color palette">
        {colors.map(color=><span key={color}><i style={{backgroundColor:color}}/>{color}</span>)}
      </div>}
    </div>
    <article className="unfold-copy" data-first={firstRun&&!reduced||undefined}>
      <small>Demonstration · {project.category}</small>
      <h2>{project.title}</h2>
      {perspective!==undefined?<div className="fusion-switch" role="group" aria-label="Fusion · From Form to Function">
        <small>Fusion · From Form to Function</small>
        {['Creative','Technical'].map((name,i)=><button key={name} aria-current={perspective===!!i}
          onClick={()=>switchView?.(!!i)}>{name}</button>)}
      </div>:<p>{project.description}</p>}
      {inspector}
      <h3>{technical?'Processing stages':'Design process'}</h3>
      <div className="timeline" role="group" aria-label="Project process">
        {labels.map((label,i)=><button key={label} aria-pressed={step===i} onClick={()=>change(i)}>{label}</button>)}
      </div>
      <p aria-live="polite">{stages[step]}</p>
      {!technical&&<div className="type-specimen"><strong>Aa</strong> Space Grotesk　/　Inter</div>}
      {experiment&&<button onClick={experiment}>Try experiment</button>}
      <Link className="action" href={'/work/'+project.slug}>Read case study ↗</Link>
      <div className="project-details"><ProjectMedia project={project}/></div>
    </article>
  </ExhibitionFrame>
}

export function ExhibitionFrame({children,closing,reduced,close,label='Project exhibition'}:{
  children:React.ReactNode;closing:boolean;reduced:boolean;close:()=>void;label?:string
}){
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const element=dialog.current!
    element.showModal()
    return ()=>element.close()
  },[])
  return <dialog ref={dialog} className="unfold" aria-label={label}
    data-closing={closing} data-still={reduced}
    onCancel={event=>{event.preventDefault();close()}}>{children}</dialog>
}

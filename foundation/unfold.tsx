import Link from 'next/link'
import {useEffect,useRef} from 'react'
import type {Project} from './catalog'
import {DemoArt} from './demo-art'
import {ProjectMedia} from './projects'
import {palettes,processes} from './process'
import {systems} from './systems'
import './unfold.css'

export function Unfold({visionButton,project,step,change,close,browse,closing,reduced}:{
  visionButton?:React.ReactNode
  project:Project
  step:number
  change:(index:number)=>void
  close:()=>void
  browse:()=>void
  closing:boolean
  reduced:boolean
}){
  const dialog=useRef<HTMLDialogElement>(null)
  const zone=project.zones[0]
  const technical=project.worlds.includes('syntax')
  const stages=processes[zone]
  const flow=systems.find(s=>s.name===zone)?.flow.split(' → ')
  const labels=flow??['Explore','Compose','Refine']
  const colors=palettes[zone as keyof typeof palettes]
  useEffect(()=>{
    const element=dialog.current!
    element.showModal()
    return ()=>element.close()
  },[])
  return <dialog ref={dialog} className="unfold" aria-label="Project exhibition"
    data-closing={closing} data-still={reduced}
    onCancel={event=>{event.preventDefault();close()}}>
    <header>
      <small>{technical?'SYNTAX':'STROKE'}　/　{zone}</small>
      <nav>{visionButton} <button onClick={browse}>Zones</button> <button onClick={close}>Close projects ×</button></nav>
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
    <article className="unfold-copy">
      <small>Demonstration · {project.category}</small>
      <h2>{project.title}</h2>
      <p>{project.description}</p>
      <h3>{technical?'Processing stages':'Design process'}</h3>
      <div className="timeline" role="group" aria-label="Project process">
        {labels.map((label,i)=><button key={label} aria-pressed={step===i} onClick={()=>change(i)}>{label}</button>)}
      </div>
      <p aria-live="polite">{stages[step]}</p>
      {!technical&&<div className="type-specimen"><strong>Aa</strong> Space Grotesk　/　Inter</div>}
      <Link className="action" href={'/work/'+project.slug}>Read case study ↗</Link>
      <div className="project-details"><ProjectMedia project={project}/></div>
    </article>
  </dialog>
}

import {useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {names,itinerary,type Expedition} from '../scene/geography'
import {fields,historyItems,phases,work} from '../scene/presentation'
import {groups,services,profile} from './profile'
import {demos} from './demos'
import {DemoArt} from './demo-art'
import {processes} from './process'
import './presenter.css'

const labels=['Creative gesture','Data pathways','Place of return','Identity reveal','Form and logic','Spatial command','The living timeline','Skill invocation','Document forging','Project awakening','Connection protocol']
const clusters=[
 ['JavaScript','React','REST APIs','Django','SQL','MySQL','Go','PHP','Java'],
 ['UI/UX','Prototyping','Figma'],
 ['Game design','Level design','Unity','Unreal Engine','C#','C++','C','2D/3D assets'],
 ['Graphic design','Branding','Motion graphics','Adobe Creative Suite'],
 ['Python','AI','Machine learning'],[...groups.Tools]]
const examples=['Frontend → API → Backend → Database','Research → Wireframe → Visual design → Prototype','Jump across the rising platforms.','Type, shape and color','Connected layers','Development workflow']
const related:Record<string,string>={bloop:'Game design · Development · Visual design',den:'UI/UX · Development',ultrasoft:'Backend development',club:'Visual design · Development'}
export function Presenter({trip,enter,map,done}:{trip:Expedition,enter:(n:number)=>void,map:()=>void,done:()=>void}){
 const modal=useRef<HTMLDialogElement>(null)
 const [id]=useState(trip.show.id)
 const show=trip.show
 const [j,pick]=useState(show.index),[step,stage]=useState(0)
 const [skill,inspect]=useState(''),[message,say]=useState('')
 const [beat,setBeat]=useState(0)
 const [method,travel]=useState('Walk')
 const after=useRef<(()=>void)|undefined>(undefined)
 useEffect(()=>{
   const d=modal.current!
   d.showModal()
   const interval=setInterval(()=>{
     if(!show.active){
       clearInterval(interval);d.close();done();after.current?.()
     }else setBeat(show.progress>=1?7:Math.min(6,Math.floor(show.time)))
   },70)
   return ()=>{clearInterval(interval);d.close()}
 },[show,done])
 function close(next?:()=>void){
   if(show.closing)return
   after.current=next;show.close()
 }
 function select(i:number,k=0){
   if(show.closing)return
   show.select(i,k,'',method==='Fly');pick(i);stage(k);inspect('');setBeat(0)
 }
 const choices=(list:string[],value=j,change=(i:number)=>select(i))=><div className="pick">{list.map((x,k)=><button key={x} aria-pressed={value===k} onClick={()=>change(k)}>{x}</button>)}</div>
 const job=historyItems[j],project=work[j]
 const copy=async()=>{try{await navigator.clipboard.writeText(profile.email);say('Email copied')}catch{say('Select the address above to copy it manually.')}}
 return <dialog ref={modal} className="presenter" aria-labelledby="show-title" onCancel={e=>{e.preventDefault();close()}}>
   <div className="present-tools">
     <button onClick={()=>close()}>← Back</button>
     <button onClick={()=>{if(!show.closing){if(beat===7)select(j,step);else show.skip()}}}>{beat===7?'Replay':'Skip animation'}</button>
   </div>
   <small>ORIGIN　/　{String(id).padStart(2,'0')}　 {names[id]}</small>
   <h2 id="show-title">{labels[id]}</h2>
   {id<2&&<><p>{id?'Follow connected systems into the development world.':'Follow the curves into the design world.'}</p><button onClick={()=>close(()=>enter(id))}>Enter {names[id]} ↗</button></>}
   {id===2&&<><h3>{profile.name}</h3><p>{profile.title}</p><p>{profile.philosophy}</p><a href="/?intro=full">Replay POINT ZERO + World Forge ↗</a></>}
   {id===3&&<><h3>{profile.name}</h3>{profile.title}<p>{profile.biography}</p><p>{profile.education}</p>{choices(fields.slice(0,5))}<p>{services[[1,0,2,0,3][j]].description}</p><Link href="/about">About ↗</Link></>}
   {id===4&&<><p>{profile.tagline}</p>{[0,1].map(n=><button key={n} onClick={()=>close(()=>enter(n))}>Enter {names[n]} ↗</button>)}<ol>{phases.map((x,k)=><li key={x} aria-current={Math.min(6,beat)===k?'step':undefined}>{x}</li>)}</ol></>}
   {id===5&&<>{choices(names)}<p>{method==='Fly'?names[5]+' → '+names[j]:itinerary(5,j).map(i=>names[i]).join(' → ')}</p>
    {choices(['Walk','Fly','Guide'],['Walk','Fly','Guide'].indexOf(method),k=>{travel(['Walk','Fly','Guide'][k]);show.select(j,0,'',k===1)})}
    <button disabled={j===5} onClick={()=>close(()=>{trip.method=method;trip.go(j)})}>{method} to {names[j]} →</button>
    <button onClick={()=>close(map)}>Full Atlas & Quick Access ↗</button></>}
   {id===6&&<>{choices(historyItems.map(h=>h.organization),j,k=>select(k,1))}
     <h3>{job.organization}</h3>{job.title}<p>{job.start||'Dates pending'}{job.end&&' – '+job.end}</p><p>{job.description}</p>{related[job.id]&&<p>{related[job.id]}</p>}
     <small>Symbolic illustration · No project footage</small>
     <p><button onClick={()=>select(j,step?0:1)}>{step?'Return to timeline':'Illustrate milestone'}</button></p>
     <Link href="/experience">Experience ↗</Link></>}
   {id===7&&<>{choices(fields)}<h3>{examples[j]}</h3><small>Illustrative demonstration</small>
     {j===2&&<p><button onClick={()=>select(j)}>Jump again ↑</button></p>}
     {choices(clusters[j],clusters[j].indexOf(skill),k=>{inspect(clusters[j][k]);show.select(j,k+1,clusters[j][k]);setBeat(0)})}
     {skill&&<p role="status">{skill} · {Object.entries(groups).find(([,v])=>v.some(x=>x===skill))?.[0]}<br/>{demos.filter(d=>d.technologies.includes(skill)).map(d=><Link key={d.slug} href={'/work/'+d.slug}>{d.title} · Demo ↗ </Link>)}</p>}
     <Link href="/skills">All skills ↗</Link></>}
   {id===8&&<><p>{profile.name}<br/>{profile.title}</p><p>{profile.education}</p>
    {profile.resume?<><a href={profile.resume}>View CV ↗</a> <a download href={profile.resume}>Download CV ↓</a></>:<p>Illustrative preview only. The CV is unavailable for publication.</p>}</>}
   {id===9&&<><p>Demonstration projects · Illustrative stages</p>{choices(work.map(d=>d.title))}
    <h3>{project.title} · {project.category}</h3><p>{project.description}</p>
    {choices(['Concept','Process','Final result'],step,k=>select(j,k))}
    <p>{processes[project.zones[0]][step]}</p>
    {step===2&&<DemoArt project={project}/>}
    <p>{project.technologies.join(' · ')}</p>
    {project.role&&<p>{project.role}</p>}{project.outcomes?.map(o=><p key={o}>{o}</p>)}
    <Link href={'/work/'+project.slug}>Full demo case study ↗</Link></>}
   {id===10&&<><h3>{profile.email}</h3><a href={'mailto:'+profile.email}>Send email ↗</a> <button onClick={copy}>Copy email</button><p role="status">{message}</p></>}
 </dialog>
}

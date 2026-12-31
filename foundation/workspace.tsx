import {useState,useEffect} from 'react'
import {ApiSample} from './api-sample'
import type {Expedition} from '../scene/geography'

const cycles=[
 ['Mobile','Tablet','Desktop','Layers'],
 ['Request','Validate','Process','Respond'],
 ['Interface','API','Backend','Database'],
 ['Select','Filter','Read','Return'],
 ['Input','Update','Physics','Render'],
 ['Client → Gateway','Gateway → Service','Service → Store','Store → Client'],
 ['Input','Compare','Swap','Output']
]
export function Workspace({trip,vision,reduced,trace}:{trip:Expedition,vision:boolean,reduced:boolean,trace:()=>void}){
 const [,refresh]=useState('')
 const [filter,search]=useState('')
 const r=trip.runtime,i=trip.active
 useEffect(()=>{
   const id=setInterval(()=>refresh([trip.active,r.action,r.step,r.running,r.cascade>=0,vision&&trip.position.toArray().map(Math.round)].join()),140)
   return ()=>clearInterval(id)
 },[trip,r,vision])
 function run(action:string){
   r.action=action==='Reset'?'':action
   r.running=!reduced&&action==='Execute'
   r.step=action==='Compile'?2:0
   r.elapsed=0
   if(action==='Reset')search('')
   else trace()
 }
 return <>
 {vision&&<output className="sys-debug">Debugging Lens · XYZ {trip.position.x.toFixed(1)} / {trip.altitude.toFixed(1)} / {trip.position.y.toFixed(1)}</output>}
 {i===7&&<button className="sys-core" onClick={()=>{
   if(reduced)run(r.action?'Reset':'Connect')
   else r.cascade=r.cascade<0?0:-1
   trace()
 }}>{r.cascade>=0?'Skip cascade':reduced&&r.action?'Reset':'Execution Cascade'}</button>}
 <section className="commands" aria-label="Engineering commands">
 <strong>{trip.map.names[i]??'Transit'}</strong>
 <div>{['Inspect','Connect','Compile','Execute','Reset','Trace'].map(a=><button key={a} disabled={!cycles[i]&&(a==='Execute'||a==='Compile'||a==='Inspect')} aria-pressed={r.action===a} onClick={()=>run(a)}>{a}</button>)}</div>
 {r.action&&<><small>Simulation · {r.action}</small>
 {cycles[i]?<>
 <div>{cycles[i].map((stage,j)=><button key={stage} aria-pressed={r.step===j} onClick={()=>{r.running=false;r.step=j}}>{stage}</button>)}</div>
 {i===3&&<><input aria-label="Filter sample records" placeholder="Filter sample records" value={filter} onChange={e=>search(e.target.value)}/>
 {['01 · Client','02 · Service','03 · Cache'].filter(v=>v.toLowerCase().includes(filter.toLowerCase())).map(v=><button key={v} onClick={()=>{search(v);r.step=3;r.running=false}}>{v}</button>)}</>}
 {!reduced&&<button onClick={()=>r.running=!r.running}>{r.running?'Pause':'Play'}</button>}
 </>:<p>Select a platform to inspect its processing stages.</p>}</>}
 </section></>
}

const roles=[
 ['Single column','Two visible panels','Expanded workspace','Component boundaries'],
 [],
 ['Submit input','Validate request','Apply rules','Read stored data'],
 ['Select an example event','Match its owner','Read the related service','Show the joined result'],
 ['Read controls','Advance one step','Resolve motion','Draw the frame'],
 ['Forward the request','Route by service','Look up the record','Return the result'],
 ['Read values','Compare neighbors','Exchange out-of-order items','Show the sorted sequence']
]
const events=[['01','Logic','Validate'],['02','Storage','Read'],['03','Logic','Respond']]
export function Inspector({index}:{index:number}){
 const [stage,select]=useState(0)
 const [filter,search]=useState('')
 const [key,pick]=useState('')
 if(!cycles[index])return null
 const result=events.filter(row=>row.join(' ').toLowerCase().includes(filter.toLowerCase()))
 const row=result.find(e=>e[0]===key)
 return <details className="execution">
 <summary>Execution Inspector · Simulation</summary>
 {index===1?<ApiSample/>:index===3?<><label>Filter sample events <input value={filter} onChange={e=>search(e.target.value)}/></label>
 <table><thead><tr><th>Event</th><th>Service</th></tr></thead>
 <tbody>{result.map(([id,name])=><tr key={id}><td><button onClick={()=>pick(id)}>Select {id}</button></td><td>{name}</td></tr>)}</tbody></table>
 <output>{row?row.join(' → '):result.length?'Select a record':'No matching events'}</output>
 <button onClick={()=>{search('');pick('')}}>Reset</button></>:<>
 {cycles[index].map((v,j)=><button key={v} aria-pressed={j===stage} onClick={()=>select(j)}>{v}</button>)}
 <p aria-live="polite">{roles[index][stage]}</p></>}
 </details>
}

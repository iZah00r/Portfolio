'use client'
import {useState} from 'react'

const modules=[{id:'07',name:'Lab'}]
const steps=[
  ['Request','GET /api/modules/07','The client asks for module 07.'],
  ['Processing','modules.find(m => m.id === "07")','The handler looks up the ID in sample data.'],
  ['Response','200 OK\n'+JSON.stringify(modules.find(m=>m.id==='07')),'The client receives the matching record as JSON.']
]

export function ApiSample(){
  const [step,setStep]=useState(0)
  const [id,choose]=useState('07')
  const record=modules.find(row=>row.id===id)
  return <section className="api-study">
    <small>Engine · Sample exhibition</small>
    <h2>API round trip</h2>
    <p>Local simulation. No network request is sent.</p>
    <label>Module <select value={id} disabled={step!==0} onChange={e=>choose(e.target.value)}>
      <option>07</option><option>09</option><option>Invalid</option>
    </select></label>
    <ol aria-live="polite">{steps.map(([name,code,detail],i)=>
      <li key={name} aria-current={i===step?'step':undefined}>
        <strong>0{i+1} / {name}</strong>
        <pre>{i===0?"GET /api/modules/"+id:i===1?code.replace("07",id):record?code:id==="Invalid"?"400 Bad Request":"404 Not Found"}</pre>
        {step===i&&<p>{i===0?"The client requests module "+id+".":i===1?"Validate the ID → look up the module in sample storage.":record?detail:"Return a simulated error."}</p>}
      </li>)}</ol>
    <button onClick={()=>setStep((step+1)%3)}>{['Send sample request','Return sample response','Reset simulation'][step]}</button>
  </section>
}

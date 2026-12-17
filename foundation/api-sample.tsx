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
  return <section className="api-study">
    <small>Engine · Sample exhibition</small>
    <h2>API round trip</h2>
    <p>Local simulation. No network request is sent.</p>
    <ol aria-live="polite">{steps.map(([name,code,detail],i)=>
      <li key={name} aria-current={i===step?'step':undefined}>
        <strong>0{i+1} / {name}</strong>
        <pre>{code}</pre>
        {step===i&&<p>{detail}</p>}
      </li>)}</ol>
    <button onClick={()=>setStep((step+1)%3)}>{['Send sample request','Return sample response','Reset simulation'][step]}</button>
  </section>
}

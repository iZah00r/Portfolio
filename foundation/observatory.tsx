import {useEffect,useRef,useReducer} from 'react'
import {Raycaster,Vector2} from 'three'
import {charts,tier,worlds} from '../scene/observatory'
import type {Expedition} from '../scene/geography'
import './observatory.css'

export function Observatory({trip,select,leave,travel,index}:{trip:Expedition,select:(id:number)=>void,leave:()=>void,travel:(id:number,method:string,world:number)=>void,index:()=>void}){
 const a=trip.atlas,w=a.world,map=charts[w],id=a.selected
 const modal=useRef<HTMLDialogElement>(null),drag=useRef(new Map<number,Vector2>()),moved=useRef(false)
 const [,refresh]=useReducer(n=>n+1,0)
 useEffect(()=>{
   const el=modal.current!
   el.showModal()
   return ()=>el.close()
 },[])
 function reset(){
   Object.assign(a,{angle:0,zoom:1,layer:-1,stack:false,structure:false,routes:false});refresh()
 }
 function choose(j:number){
   a.selected=j;a.command=true
   if(j>=0&&a.layer!==tier(a.world,j))a.layer=-1
   select(a.world?-1:j);refresh()
 }
 function switchTo(j:number){
   if(j!==w){a.world=j;a.phase=0;reset();choose(-1)}
 }
 function zoom(k:number){a.zoom=Math.min(1.075,Math.max(.62,a.zoom*k));refresh()}
 function action(method:string){leave();travel(id,method,w)}
 const current=trip.active,route=trip.path[0]??trip.walkingTo
 const title=(i:number)=>map.names[i]+' · '+map.levels[i]+' m'
 const options=[0,1,2].map(n=><optgroup key={n} label={['Lower','Middle','Upper'][n]}>{map.names.map((_,j)=>tier(w,j)===n&&<option key={j} value={j}>{title(j)}</option>)}</optgroup>)
 return <dialog className="observatory" aria-label="Atlas Nexus" ref={modal} onCancel={e=>{e.preventDefault();leave()}}>
 <div className="model-grip" aria-hidden="true" onWheel={e=>zoom(Math.exp(-e.deltaY*.001))}
 onPointerDown={e=>{
   e.currentTarget.setPointerCapture(e.pointerId)
   drag.current.set(e.pointerId,new Vector2(e.clientX,e.clientY));moved.current=drag.current.size>1
 }} onPointerMove={e=>{
   const p=drag.current.get(e.pointerId)
   if(!p)return
   const q=new Vector2(e.clientX,e.clientY)
   if(!moved.current&&q.distanceTo(p)<4)return
   moved.current=true
   const other=[...drag.current.values()].find(v=>v!==p)
   if(other)zoom(q.distanceTo(other)/Math.max(1,p.distanceTo(other)))
   else a.angle+=(q.x-p.x)*.009
   p.copy(q)
 }} onPointerCancel={e=>drag.current.delete(e.pointerId)} onPointerUp={e=>{
   drag.current.delete(e.pointerId)
   if(moved.current||!a.camera||a.phase<.5)return
   const ray=new Raycaster()
   ray.setFromCamera(new Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),a.camera)
   const hit=a.pick?.(ray)??-1
   if(hit>=0)choose(hit)
   else if(hit<=-2&&hit>=-4)switchTo(-2-hit)
 }}/>
 <section className="atlas-info">
 <header><strong>ATLAS NEXUS</strong><button aria-label="Close Atlas Nexus" onClick={leave}>×</button></header>
 <label>World model<select value={w} onChange={e=>switchTo(+e.target.value)}>{worlds.map((name,j)=><option key={name} value={j}>{name}</option>)}</select></label>
 <small>Z · ORIGIN / {trip.map.names[current]??trip.mode} · {trip.altitude.toFixed(1)} m</small>
 {route>=0&&<small>Travelling → {trip.map.names[route]}</small>}
 <label>Destination<select value={id} onChange={e=>choose(+e.target.value)}><option value={-1}>Select destination</option>{options}</select></label>
 {id>=0&&<><small aria-live="polite">{w?'Via '+worlds[w]+' gateway':trip.airborne?'Airborne':map.itinerary(trip.current,id).map(i=>map.names[i]).join(' → ')}</small>
 <div className="atlas-actions">{w?<button onClick={()=>action('Enter')}>Enter {worlds[w]} →</button>:<>
 {['Walk','Fly','Guide','Quick Access'].map((m,i)=><button key={m} disabled={(i===0||i===2)&&trip.airborne||i===3&&[2,4,5].includes(id)} onClick={()=>action(m)}>{['Walk','Fly','Guide','Direct access'][i]}</button>)}</>}</div></>}
 <button onClick={()=>{a.expanded=!a.expanded;refresh()}} aria-expanded={a.expanded}>{a.expanded?'Collapse':'Expand'} index</button>
 </section>
 {a.expanded&&<nav aria-label="Destinations">{map.names.map((_,i)=>i).sort((i,j)=>tier(w,i)-tier(w,j)).map(i=><button key={i} aria-pressed={id===i} onClick={()=>choose(i)}>L0{tier(w,i)+1}　{map.names[i]}{!w&&current===i?' • Z':''}</button>)}<button onClick={()=>{leave();index()}}>Travel directory ↗</button></nav>}
 <div className="atlas-instruments">
 <button aria-label="Rotate left" onClick={()=>a.angle-=.32}>↶</button><button aria-label="Rotate right" onClick={()=>a.angle+=.32}>↷</button>
 <button aria-label="Zoom out model" onClick={()=>zoom(.9)}>−</button><button aria-label="Zoom in model" onClick={()=>zoom(1.11)}>+</button>
 <button aria-pressed={a.stack} onClick={()=>{a.stack=!a.stack;a.command=true;refresh()}}>{a.stack?'Compact':'Unfold'}</button>
 <select aria-label="Layers" value={a.layer} onChange={e=>{a.layer=+e.target.value;if(id>=0&&a.layer>=0&&tier(w,id)!==a.layer)choose(-1);refresh()}}><option value={-1}>All layers</option>{[0,1,2].map(j=><option key={j} value={j}>L0{j+1}{!w&&current>=0&&tier(0,current)===j?' • Z':''}</option>)}</select>
 {(['structure','routes'] as const).map(k=><button key={k} aria-pressed={a[k]} onClick={()=>{a[k]=!a[k];refresh()}}>{k}</button>)}
 <button onClick={()=>{switchTo(0);reset();choose(current)}}>Locate Z</button>
 <button onClick={reset}>Reset</button>
 </div></dialog>
}

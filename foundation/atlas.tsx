import {useSettings} from './settings'
import {Observatory} from './observatory'
import {Minimap} from './minimap'
import {Presenter} from './presenter'
import {useCallback,useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {operations} from '../scene/exploration'
import {zones} from './catalog'
import {type Expedition} from '../scene/geography'
import {profile,experience,groups} from './profile'
import {demos} from './demos'
import {DemoArt} from './demo-art'
import './atlas.css'
import './minimap.css'

export const featured=demos.filter(d=>d.featured)
export function plot(c:CanvasRenderingContext2D,t:Expedition){
 const {sites,levels,xy,names,spans,climbs}=t.map
 c.fillStyle=t.framework?'#10212e':t.creative?'#f8f6fc':'#faf9f5';c.fillRect(0,0,800,550)
 c.strokeStyle=t.framework?'#233545':'#dfddd6';c.lineWidth=1
 for(let i=0;i<800;i+=40){c.beginPath();c.moveTo(i,0);c.lineTo(i,550);c.moveTo(0,i);c.lineTo(800,i);c.stroke()}
 const point=(i:number)=>xy(sites[i].x,sites[i].y)
 for(const {points} of spans){
   c.beginPath()
   for(const p of points)c.lineTo(...xy(p.x,p.z) as [number,number])
   c.strokeStyle='#888';c.lineWidth=2;c.stroke()
 }
 c.setLineDash([3,5])
 for(const [a,b] of climbs){
   c.beginPath();c.moveTo(...point(a) as [number,number]);c.lineTo(...point(b) as [number,number])
   c.strokeStyle=t.framework?'#42deef':'#7554cf';c.lineWidth=3;c.stroke()
 }
 c.setLineDash([])
 c.font='15px monospace';c.textAlign='left';c.fillStyle=t.framework?'white':'#333';c.fillText(t.mode+' · '+t.altitude.toFixed(1)+' m     /     '+(t.framework?'cyan':'violet')+' · ascent',12,20)
 const [px,py]=xy(t.position.x,t.position.y)
 c.beginPath();c.moveTo(px,py)
 if(t.explore.target>=0){
   const route=t.explore.route
   c.lineTo(...xy(t.explore.guide.x,t.explore.guide.z) as [number,number])
   for(let j=t.explore.guideIndex;j<route.length;j++)c.lineTo(...xy(route[j].x,route[j].z) as [number,number])
 }
 for(const p of t.walking)c.lineTo(...xy(p.x,p.y) as [number,number])
 for(const i of t.path){const [x,y]=point(i);c.lineTo(x,y)}
 c.strokeStyle='#ef542e';c.lineWidth=4;c.stroke()
 c.font='bold 14px monospace';c.textAlign='center'
 sites.forEach((_,i)=>{
  const [x,y]=point(i),color=t.framework?'#b8edff':i===0?'#7048cf':i===1?'#087e99':'#232323'
  if(i===t.current)c.strokeRect(x-12,y-12,24,24)
  c.beginPath();c.arc(x,y,t.path.at(-1)===i||t.walkingTo===i||t.explore.target===i?13:7,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=2;c.stroke()
  c.fillStyle=t.seen.has(i)?color:'#faf9f5';c.fill()
  c.fillStyle=color;c.fillText(names[i]+(' '+(levels[i]>0?'+':'')+levels[i]),x,i===5?y+28:y-18)
 })
 c.fillStyle='#eb502c';c.beginPath();c.arc(px,py,5,0,Math.PI*2);c.fill()
 c.fillStyle=t.framework?'white':'#333';c.fillText('● visited    ○ unexplored    □ home · ± height    /    orange · Z + route',400,526)
}
export function Atlas({trip,enter,onZone}:{trip:Expedition,enter:(n:number)=>void,onZone?:(i:number)=>void}){
 const {sites,levels,xy,names,climbs}=trip.map
 const {prefs,update}=useSettings()
 const art=trip.creative
 const [walk,steps]=useState(false)
 const [create,tools]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null),canvas=useRef<HTMLCanvasElement>(null)
 const saved=useRef([1,0,0])
 const [post,setPost]=useState(false)
 function postcard(){
   if(!post)saved.current=[trip.zoom,trip.orbit,trip.tilt]
   else [trip.zoom,trip.orbit,trip.tilt]=saved.current
   if(post)trip.studio.preset=0
   trip.postcard=!post;setPost(!post)
 }
 const state=trip.explore
 const [presenting,setPresenting]=useState(false)
 const done=useCallback(()=>setPresenting(false),[])
 const present=()=>{trip.present();setPresenting(trip.show.active)}
 const [selection,pick]=useState(-1)
 const [preview,choose]=useState(-1)
 const [,tick]=useState('')
 useEffect(()=>{
  let current=trip.active
  const timer=setInterval(()=>{
   if(trip.framework&&current!==trip.active){current=trip.active;tools(false);steps(false)}
   onZone?.(trip.active>=0&&trip.active<(trip.framework?7:6)&&!trip.walking.length?trip.active:-1)
   if(dialog.current?.open)plot(canvas.current!.getContext('2d')!,trip)
   tick([trip.zoom,state.detail,trip.landingClimb,state.available,state.action,state.target,state.next,trip.mode,trip.method,trip.stepDir,trip.boundary,trip.active,trip.run,trip.path.join('-')].join('/'))
  },250)
  return ()=>clearInterval(timer)
 },[trip,onZone])
 const i=trip.active
 const paths=art?(trip.framework?zones.syntax:zones.stroke).map(z=>{const d=demos.find(d=>d.zones.includes(z));return d?'/work/'+d.slug:''}):['/stroke','/syntax','','/about','','','/experience','/skills','/resume','/work','/contact']
 const directory=()=>{if(trip.framework){tools(false);steps(false)}state.reset();state.panel=false;choose(-1);dialog.current?.showModal();plot(canvas.current!.getContext('2d')!,trip)}
 const [inspecting,inspect]=useState(false)
 const open=(hit=-1)=>{
   if(art){directory();return}
   Object.assign(trip.atlas,{open:true,world:hit<=-2&&hit>=-4?-2-hit:0,phase:1,command:true,selected:hit>=0?hit:hit===-1?selection:-1})
   pick(trip.atlas.selected);inspect(true)
 }
 useEffect(()=>{
   trip.atlas.inspect=open
   return ()=>{trip.atlas.inspect=undefined}
 })
 const leave=()=>{
   Object.assign(trip.atlas,{open:false,selected:-1,world:0,layer:-1,angle:0,zoom:1,stack:false,expanded:false,routes:false,structure:false})
   inspect(false)
 }
 const go=(j:number)=>{
   pick(-1)
   if(dialog.current?.open&&trip.method==='Guide'&&preview!==j&&!trip.airborne){
     trip.go(j);choose(j);plot(canvas.current!.getContext('2d')!,trip);return
   }
   dialog.current?.close()
   if(trip.method==='Quick Access'&&paths[j]){if(!art&&j<2)enter(j);else location.assign(paths[j]);return}
   trip.go(j)
 }
 const hold=(name:string,x:number,y:number,z:number)=><button aria-label={name} onPointerDown={e=>{
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId);trip.input.set(x,y,z)
 }} onLostPointerCapture={()=>trip.input.setScalar(0)} onKeyDown={e=>{if(e.key===' ')trip.input.set(x,y,z)}} onKeyUp={()=>trip.input.setScalar(0)}>{name}</button>

 return <>
 {inspecting&&<Observatory trip={trip} select={pick} leave={leave} index={directory} travel={(j,method,world)=>{
   pick(-1)
   if(method==='Enter'){
     try{sessionStorage.setItem('atlas.onward',JSON.stringify([world,j]))}catch{/* World access remains available without storage. */}
     enter(world-1);return
   }
   if(method==='Quick Access'){if(j<2)enter(j);else if(paths[j])location.assign(paths[j]);return}
   trip.method=method;trip.go(j)
 }}/>}
 {!inspecting&&!post&&!presenting&&<Minimap trip={trip} selected={selection} select={pick} expand={()=>open()} direct={!!paths[selection]} travel={method=>{
    if(method==='Quick Access'){pick(-1);if(!art&&selection<2)enter(selection);else location.assign(paths[selection]);return}
    trip.method=method;go(selection)
 }}/>}
 {!art&&<div hidden className="canvas-prints">{featured.map(d=><DemoArt key={d.slug} project={d}/>)}</div>}
 <span className="atelier-location">{names[i]??trip.mode}{!trip.framework&&"　/　"}{!trip.framework&&String(i<0?'—':art?levels[i]+' m':i<2||i===9?'03':[5,6,7,8].includes(i)?'02':'01')}</span>
 {post&&<button className="exit-post" onClick={postcard}>Exit postcard ×</button>}
 <button className="atlas-access" onClick={()=>open()}>{art?<><svg width="24" height="21" viewBox="0 0 24 21" stroke="currentColor" fill="none"><path d="M2 5l7-3 6 3 7-3v14l-7 3-6-3-7 3zM9 2v14m6-11v14"/></svg> Atlas</>:"Atlas ↗"}</button>
 <div className="compass" data-home={art||i===2} data-walk={walk||undefined} data-create={create||undefined}>
 {!trip.airborne&&<button aria-expanded={walk} onClick={()=>{steps(!walk);tools(false);trip.method='Walk'}}>Walk</button>}

 <button onClick={()=>{if(trip.framework){tools(false);steps(false)}trip.fly()}}>{trip.free?'Land':trip.path.length?'Take control':trip.framework?'Flight':'Fly'}</button>
 {art&&!trip.airborne&&<button aria-expanded={create} onClick={()=>{tools(!create);steps(false)}}>{trip.framework?'Command':'Create'}</button>}
 {!trip.airborne&&walk&&<>
 <button aria-pressed={trip.run} onClick={()=>trip.run=!trip.run}>{trip.run?'Walk':'Run'}</button>
 <button onClick={()=>trip.jump()}>Jump</button>
 {climbs.some(pair=>pair.includes(i))&&<button onClick={()=>trip.climb()}>{trip.framework?'Stack Ascent':'Cursor Ascent'}</button>}</>}
 {trip.free&&trip.landingClimb>=0&&<button onClick={()=>{state.climbAfterLanding=trip.landingClimb;trip.launch(trip.landingClimb)}}>Land & climb</button>}
 {trip.steps.length>0&&<>{[1,0,-1].map((d,k)=><button key={d} aria-pressed={trip.stepDir===d} onClick={()=>trip.stepDir=d}>{['Up','Pause','Down'][k]}</button>)}</>}
 {!art&&<><button aria-pressed={prefs.vision==='On'} onClick={()=>document.querySelector<HTMLButtonElement>('.origin .dock .vision-toggle')?.click()}>Vision</button>
 <button onClick={()=>document.querySelector<HTMLElement>('.origin .power-tools summary')?.click()}>Tools</button>
 <button onClick={()=>open()}>Atlas</button></>}
 {trip.airborne||trip.walking.length?<button onClick={()=>trip.cancel()}>{trip.path.length?'Cancel flight to '+names[trip.path[0]]+' ×':trip.free?'Return':'Cancel'}</button>:!art&&i>=0&&i!==2?<button onClick={()=>i<2?enter(i):i===5?open():present()}>{i<2?'Enter ':''}{names[i]} ↗</button>:null}
 {!art&&!trip.airborne&&!trip.walking.length&&i>=0&&i<=2&&<button onClick={present}>{i===2?'Point Zero':'Preview '+names[i]}</button>}
 </div>
 {presenting&&<Presenter trip={trip} enter={enter} map={directory} done={done}/>}
 {state.enabled&&state.available&&<details className="mind" onToggle={e=>{state.panel=e.currentTarget.open;if(!state.panel)state.reset()}}>
   <summary>Manipulate</summary>
   <section aria-label="Cursor Telekinesis">
     <strong>Cursor Telekinesis</strong>
     <small>Control the floating wireframe. Close to restore.</small>
     {operations.map(op=><button key={op} aria-pressed={state.action===op} onClick={()=>{state.perform(op);tick(op)}}>{op}</button>)}
   </section>
 </details>}
 {state.detail&&<button className="guide-stop" onClick={()=>{state.detail=false;tick("fold")}}>Fold document ×</button>}
 {state.target>=0&&<button className="guide-stop" onClick={()=>state.clearGuide()}>Guide · {names[state.target]} · via {names[state.next]} {levels[state.next]>trip.altitude?'↑':levels[state.next]<trip.altitude?'↓':''} ×</button>}
 <div className="lens-controls">
 <details><summary aria-label="Camera">◎</summary><section>
 <small>Drag to orbit · Pinch to zoom</small>
 <button onClick={()=>trip.orbit-=.32}>Orbit left</button><button onClick={()=>trip.orbit+=.32}>Orbit right</button>
 <button onClick={()=>{trip.tilt=trip.orbit=0;trip.zoom=10}}>Overview</button>
 <button onClick={()=>{trip.tilt=trip.orbit=0;trip.zoom=1}}>Reset camera</button>
 {art&&!trip.framework&&['Panorama','Ribbon','Portrait','Gallery','Core'].map((label,j)=><button key={label} onClick={()=>{
   if(!post)postcard()
   trip.zoom=[7,1.55,.58,2.2,2.6][j];trip.orbit=[0,.68,-.16,.36,0][j];trip.tilt=[.54,.18,-.09,0,.12][j];trip.studio.preset=j+1
 }}>{label}</button>)}
 <button disabled={trip.airborne||!!trip.walking.length} onClick={e=>{e.currentTarget.closest('details')!.open=false;postcard()}}>Postcard</button>
 </section></details>
 <button aria-label="Zoom in" onClick={()=>trip.setZoom(.72)}>+</button>
 <button aria-label="Reset zoom" onClick={()=>{trip.zoom=1;trip.orbit=trip.tilt=0}}>{art?Math.round(100/trip.zoom)+'%':'1×'}</button>
 <button aria-label="Zoom out" onClick={()=>trip.setZoom(1.4)}>−</button>
 </div>
 {trip.free&&<div className="pilot">
 <button onClick={()=>{trip.input.setScalar(0);trip.velocity.setScalar(0)}}>{trip.boundary?'Boundary · turn back':trip.mode==='Flying'?'Hover':trip.mode}</button>
 {hold('↑',0,0,-1)}{hold('Rise',0,1,0)}{hold('←',-1,0,0)}{hold('↓',0,0,1)}{hold('→',1,0,0)}{hold('Lower',0,-1,0)}
 </div>}
 <dialog onClose={()=>{if(preview>=0&&state.target>=0)trip.go(preview);choose(-1)}} className="atlas-panel" ref={dialog} aria-label={trip.framework?"Computational Atlas":art?"Creative Atlas":"Origin Atlas"}>
 <button style={{float:'right'}} onClick={()=>dialog.current?.close()}>Close ×</button>
 <h2>{trip.framework?"Computational":art?"Creative":"Origin"} Atlas</h2>
 {prefs.minimap==='Hidden'&&<button onClick={()=>update('minimap','Expanded')}>Restore minimap</button>}
 <label>Travel by <select value={trip.method} onChange={e=>{state.clearGuide();choose(-1);trip.method=e.target.value;tick(trip.method)}}>
 {['Fly','Walk','Guide','Quick Access'].map(s=><option key={s} disabled={(s==='Walk'||s==='Guide')&&trip.airborne}>{s}</option>)}</select></label>
 {trip.method==='Guide'&&<p>Pick a destination to preview the route. Follow the {trip.framework?"cyan":art?"violet":"orange"} cursor at your own pace.</p>}
 {preview>=0&&<button onClick={()=>dialog.current?.close()}>Follow guide to {names[preview]} →</button>}
 <p>Focus the scene · F to fly · WASD to steer · Space to rise · Ctrl to descend · Shift to boost · Esc to return</p>
 {!art&&<>{i===3&&<p>{profile.biography}</p>}
 {i===6&&<section>{profile.education}{experience.map(e=><p key={e.id}>{e.organization} · {e.title} {e.start}</p>)}</section>}
 {i===7&&Object.entries(groups).map(([k,v])=><details key={k}><summary>{k}</summary><p>{v.join(' / ')}</p></details>)}
 {i===8&&<button onClick={()=>{state.detail=true;dialog.current?.close()}}>Unfold document</button>}
 {i===8&&(profile.resume?<><a href={profile.resume}>View CV</a> <a download href={profile.resume}>Download PDF</a></>:<p>Résumé unavailable for publication.</p>)}
 {i===9&&<div className="atlas-work">{featured.map(d=><Link key={d.slug} href={'/work/'+d.slug}><DemoArt project={d}/>{d.title} · Demo</Link>)}</div>}
 {i===10&&<a href={'mailto:'+profile.email}>{profile.email}</a>}
 </>}
 {paths[i]&&<p><Link href={paths[i]}>Open {names[i]}{art?" · Demo":""} ↗</Link></p>}
 <canvas ref={canvas} width={800} height={550} aria-label="Map. Select a destination below." onClick={e=>{
 const r=e.currentTarget.getBoundingClientRect()
 sites.forEach((p,j)=>{const [x,y]=xy(p.x,p.y);if(Math.hypot((e.clientX-r.left)*800/r.width-x,(e.clientY-r.top)*550/r.height-y)<38)go(j)})
 }}/>
 {selection>=0&&<p>Selected · {names[selection]}</p>}
 <nav>{names.map((name,j)=><button aria-current={j===selection?'location':undefined} key={name} onClick={()=>go(j)}>{trip.seen.has(j)?'●':'○'} {name}</button>)}</nav>
 </dialog></>
}

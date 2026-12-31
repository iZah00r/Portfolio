import {useEffect,useMemo,useRef,useState} from 'react'
import {staircase,type Expedition} from '../scene/geography'
import {useSettings} from './settings'
import './minimap.css'

type Props={trip:Expedition,selected:number,select:(i:number)=>void,expand:()=>void,direct:boolean,travel:(method:string)=>void}
const entered=new Set<string>()
const meters=(n:number)=>Number(n.toFixed(1))+' m'

function project(t:Expedition){
 const {sites,decks,spans,levels}=t.map
 const left=Math.min(...sites.map((p,i)=>p.x-decks[i][0]))
 const top=Math.min(...sites.map((p,i)=>p.y-decks[i][1]))
 const sx=294/(Math.max(...sites.map((p,i)=>p.x+decks[i][0]))-left)
 const sy=152/(Math.max(...sites.map((p,i)=>p.y+decks[i][1]))-top)
 const x=(v:number)=>13+(v-left)*sx,y=(v:number)=>14+(v-top)*sy
 const pads=sites.map((p,i)=>({x:x(p.x),y:y(p.y),w:decks[i][0]*sx,h:decks[i][1]*sy}))
 const paths=spans.map(({points,a,b})=>{
   let d='M'+pads[a].x+' '+pads[a].y
   for(let i=0;i<=64;i+=4)d+='L'+x(points[i].x)+' '+y(points[i].z)
   return d+'L'+pads[b].x+' '+pads[b].y
 })
 const climbs=t.map.climbs.map(([a,b])=>{
   const first=t.map.climbs.find(pair=>pair.includes(a))
   const steps=staircase(first?.[1]===b?a:b,t.map)
   return steps.map((p,i)=>(i?'L':'M')+x(p.x)+' '+y(p.z)).join('')
 })
 return {pads,paths,climbs,x,y,sx,sy,heights:[...new Set(levels)].sort((a,b)=>a-b)}
}

export function Minimap({trip:t,selected,select,expand,direct,travel}:Props){
 const world=t.framework?'SYNTAX':t.creative?'STROKE':'ORIGIN'
 const {names,levels,climbs,spans}=t.map
 const map=useMemo(()=>project(t),[t])
 const {x,y,pads,paths,heights}=map
 const {prefs,update}=useSettings()
 const [small,resize]=useState(false)
 const [level,inspect]=useState<number|null>(null)
 const root=useRef<HTMLElement>(null)
 const collapsed=prefs.minimap==='Collapsed'||small&&prefs.minimap==='Auto'
 const hidden=prefs.minimap==='Hidden'
 useEffect(()=>{
   const mq=matchMedia('(max-width:760px), (max-height:590px)')
   const sync=()=>resize(mq.matches)
   sync();mq.addEventListener('change',sync)
   return ()=>mq.removeEventListener('change',sync)
 },[])
 useEffect(()=>{
   const el=root.current
   if(!el||collapsed||hidden)return
   const arrow=el.querySelector('.mm-z')!,route=el.querySelector('.mm-route')!
   const markers=el.querySelectorAll('.mm-scout'),nodes=el.querySelectorAll('.mm-pad')
   const label=el.querySelector('.mm-label')!,alt=el.querySelector('.mm-alt')!
   let visible=false,last='',previous='',oldRoute='',oldStart='',oldArrow=''
   let prevX=NaN,prevY=NaN,prevHeight=NaN,prevYaw=NaN,prevActive=-2,prevMode="",prevRoute="",prevScan=false
   const observer=new ResizeObserver(([e])=>{
     visible=e.contentRect.width>0
     if(visible&&!entered.has(world)){
       entered.add(world)
       if(prefs.motion!=='Reduced')el.classList.add('mm-build')
     }
   })
   observer.observe(el)
   t.updateMinimap=m=>{
     if(!visible||document.hidden)return
     const e=t.explore,px=x(t.position.x),py=y(t.position.y)
     const height=t.altitude+m.height
     const active=t.airborne||m.jumpTime>=0?-1:t.active
     const pair=t.steps.length?climbs.find(c=>c.includes(t.current)):undefined
     const goal=t.path[0]??(pair?pair[Number((t.stepDir||t.movingStep||(pair[0]===t.current?1:-1))>0)]:t.walking.length?t.walkingTo:e.target)
     const moving=m.state
     const key=[goal,t.path.length,t.walking.length,e.guideIndex,t.step,t.stepDir,t.current,t.steps.length,t.mode].join('/')
     const scouting=!!e.scan||e.scouts.some(s=>s.weight>.1)
     if(!scouting&&!prevScan&&e.target<0&&prevRoute===key&&prevMode===moving&&prevX===px&&prevY===py&&prevHeight===height&&prevYaw===m.yaw&&prevActive===active)return
     prevRoute=key;prevScan=scouting;prevMode=moving;prevX=px;prevY=py;prevHeight=height;prevYaw=m.yaw;prevActive=active
     const mode=t.airborne?t.mode:m.jumpTime>=0?m.state:active<0?'Bridge':names[active]
     const caption=goal>=0?(t.path.length?'↗ ':pair?'↕ ':'→ ')+names[goal]:mode
     const movement=t.airborne?t.mode:moving
     if(el.dataset.movement!==movement)el.dataset.movement=movement
     if(caption!==label.textContent){label.textContent=caption;label.setAttribute('title',caption)}
     const altitude=meters(height)
     if(alt.textContent!==altitude)alt.textContent=altitude
     const h=level??heights.reduce((a,b)=>Math.abs(height-b)<Math.abs(height-a)?b:a)
     const scan=e.scan&&t.airborne?pads.findIndex(p=>Math.hypot(p.x-x(e.focus.x),p.y-y(e.focus.z))<1):-1
     const status=[h,active,goal,scan].join('/')
     if(status!==previous){
       previous=status
       nodes.forEach((p,i)=>{
         p.classList.toggle('mm-dim',levels[i]!==h)
         p.classList.toggle('mm-here',i===active)
         p.classList.toggle('mm-goal',i===goal||i===scan)
       })
     }
     const scale=Math.max(1,Math.abs(px-160)/150,Math.abs(py-90)/80)
     const heading=Math.atan2(Math.sin(m.yaw)*map.sx,-Math.cos(m.yaw)*map.sy)*180/Math.PI
     const transform='translate('+(160+(px-160)/scale)+' '+(90+(py-90)/scale)+') rotate('+heading+')'
     if(transform!==oldArrow){arrow.setAttribute('transform',transform);oldArrow=transform;arrow.classList.toggle('mm-out',scale>1)}
     if(key!==last){
       last=key;oldRoute='';oldStart=''
       const add=(u:number,v:number)=>{oldRoute+='L'+x(u)+' '+y(v)}
       if(t.path.length)add(t.map.sites[goal].x,t.map.sites[goal].y)
       else if(pair){
         const dir=goal===pair[1]?1:-1
         for(let j=t.step+dir;t.steps[j];j+=dir)add(t.steps[j].x,t.steps[j].z)
       }else if(t.walking.length)for(const p of t.walking)add(p.x,p.y)
       else if(e.target>=0)for(let j=e.guideIndex;j<e.route.length;j++)add(e.route[j].x,e.route[j].z)
       route.setAttribute('stroke-dasharray',t.path.length?'6 5':'none')
       if(!oldRoute)route.removeAttribute('d')
     }
     if(oldRoute){
       const start='M'+px+' '+py
       if(oldStart!==start){oldStart=start;route.setAttribute('d',start+oldRoute)}
     }
     for(let i=0;i<markers.length;i++){
       const scout=e.scouts[i],guide=i===0&&e.target>=0&&!t.airborne
       const p=guide?e.guide:scout.point
       const pos=guide||scout.weight>.1?'translate('+x(p.x)+' '+y(p.z)+')':'translate(-50 -50)'
       if(markers[i].getAttribute('transform')!==pos)markers[i].setAttribute('transform',pos)
     }
   }
   return ()=>{observer.disconnect();t.updateMinimap=undefined}
 },[t,world,collapsed,hidden,level,map,x,y,climbs,heights,levels,names,pads,prefs.motion])
 if(hidden)return null
 const close=()=>{select(-1);root.current?.querySelector<HTMLButtonElement>('.mm-close')?.focus()}
 const toggle=()=>{select(-1);update('minimap',collapsed?'Expanded':'Collapsed')}
 return <aside className="minimap" ref={root} aria-label={world+' living minimap'} data-compact={collapsed||undefined}
 onKeyDown={ev=>{if(ev.key==='Escape'){ev.stopPropagation();if(selected>=0)close();else if(!collapsed)toggle()}}}>
 {collapsed?<button className="mm-open" aria-label="Restore minimap" title="Restore minimap" onClick={toggle}>◈</button>:<>
 <div className="mm-head"><label className="mm-list"><strong>COMPASS</strong>
 <select aria-label="Choose a minimap destination" value={selected} onChange={e=>select(Number(e.target.value))}><option value="-1">Destinations</option>
 {names.map((name,i)=><option key={i} value={i}>{name}</option>)}</select></label><span>{world}</span>
 <button className="mm-close" aria-label="Collapse minimap" onClick={toggle}>−</button>
 <button aria-label="Expand to Atlas" title="Expand to Atlas" onClick={expand}>⛶</button></div>
 <div className="mm-plot" inert={selected>=0}>
 <svg viewBox="0 0 320 180" aria-label="Platforms and pathways">
 <g className="mm-climbs">{map.climbs.map((d,i)=><path key={i} d={d}/>)}</g>
 {paths.map((d,i)=><path className="mm-way" data-rise={levels[spans[i].a]!==levels[spans[i].b]||undefined} key={i} d={d}/>)}
 {pads.map(({x,y,w,h},i)=><g className="mm-pad" key={i} transform={'translate('+x+' '+y+')'}>
 <rect x={-w} y={-h} width={w*2} height={h*2} rx={t.creative&&!t.framework?w:2}/>
 <text textAnchor="middle" y="5">{t.framework?i===7?'◇':i===8?'':'···':t.creative?['▣','S','▧','♪','⚑','⌁','∞',''][i]:['∿','⌗','','','◆','◎'][i]}</text></g>)}
 <path className="mm-route"/>
 {[0,1,2].map(i=><path key={i} className="mm-scout" transform="translate(-50 -50)" d="M-4 -6L6 1L1 2L-2 6Z"/>)}
 <path className="mm-z" d="M0 -12L10 9L0 5L-10 9Z"/>
 </svg>
 {pads.map((p,i)=><button key={i} data-scout={i} className="mm-hit" style={{left:p.x/3.2+'%',top:p.y/1.8+'%'}}
 title={names[i]} aria-label={'Inspect '+names[i]} aria-pressed={selected===i} onClick={()=>select(i)}/>)}
 </div>
 <div className="mm-foot"><span className="mm-label" aria-live="polite"/>
 <label title="Inspect elevation"><span className="mm-alt"/>{level!==null&&<b>{meters(level)}</b>}
 <select aria-label="Inspect elevation" value={level??'auto'} onChange={ev=>inspect(ev.target.value==='auto'?null:Number(ev.target.value))}>
 <option value="auto">Follow Z</option>{heights.map(n=><option key={n} value={n}>{n} m</option>)}</select></label></div>
 {selected>=0&&<div className="mm-actions"><button autoFocus aria-label="Cancel selection" onClick={close}>×</button>
 <strong>{names[selected]} · {meters(levels[selected])}</strong>
 <div><button disabled={t.airborne} onClick={()=>travel('Walk')}>Walk</button><button onClick={()=>travel('Fly')}>Fly</button>
 {direct&&<button onClick={()=>travel('Quick Access')}>Direct</button>}</div></div>}
 </>}
 </aside>
}

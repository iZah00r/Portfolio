'use client'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useMemo,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {Genesis} from './genesis'
import {Echo} from './fusion'
import {Display} from './unfold'
import {Floor} from './floor'
import {systems} from '../foundation/systems'
import {Circuit,SystemCore} from './circuit'
import {studios} from '../foundation/design'
import {Core,Studio} from './studio'
import {studiosLayout} from './studios'
import {Portal} from './portal'
import {Follow,landmarks} from './camera'
import {marks,type SceneProps} from '../app/model'
import {Vector2,Vector3,PerspectiveCamera,Group,MathUtils} from 'three'
import {makeRig} from './rig'
import {Universe} from './living'
import {Awareness} from './awareness'
import {Motion} from './controller'
import {animate} from './animation'
import {useMonitor} from './monitor'
import {bind} from './input'
import {disposeTree} from './geometry'

function World({display,zone,controls,options,status,fail,labels,opening,enter}:SceneProps & {labels:(HTMLButtonElement|null)[]}){
  const [rig]=useState(makeRig)
  useEffect(()=>{rig.setForm(options.form??'Origin')},[rig,options.form])
  const {gl,camera,size}=useThree()
  const heading=useRef<HTMLElement|null>(null)
  useEffect(()=>{
    const root=gl.domElement.closest('.origin')
    heading.current=root?.querySelector<HTMLElement>('h1')??null
  },[gl])
  const [universe]=useState(()=>new Universe())
  const ripple=useRef<import('three').Mesh<import('three').RingGeometry,import('three').MeshBasicMaterial>>(null)
  const [awareness]=useState(()=>new Awareness())
  const intensity=useRef(0)
  const [motion]=useState(()=>new Motion())
  useEffect(()=>awareness.watch(gl.domElement),[gl,awareness])
  const [follow]=useState(()=>new Follow())
  const [project]=useState(()=>new Vector3())
  const zoned=!!zone
  const engineering=options.form==='Engineer'
  const {points,scale,stops}=useMemo(()=>{
    if(zoned)return studiosLayout(size.width,size.height,engineering)
    const layout=landmarks(size.width,size.height)
    return {...layout,stops:layout.points}
  },[zoned,engineering,size.width,size.height])
  const active=zone?.active??-1
  const event=[active,zone?.finished[active],options.vision,!!display].join('/')
  const anchors=useRef(stops)
  useLayoutEffect(()=>{
    const old=anchors.current
    if(old===stops)return
    anchors.current=stops
    if(zoned&&visit.current!==null)motion.move(stops[visit.current],settings.current.reduced)
    else if(active>=0&&old[active]&&!motion.destination&&motion.position.distanceToSquared(old[active])<.00001){
      motion.position.copy(stops[active])
      follow.focus.copy(motion.position)
    }
  },[stops,zoned,motion,active,follow])
  useMonitor(motion,fail,options.paused,options.quality)
  const settings=useRef(options)
  const input=useRef<ReturnType<typeof bind>|null>(null)
  const visit=useRef<number|null>(null)
  const previous=useRef('')
  const pauseLatch=useRef(false)
  const platform=useRef<Group>(null),gates=useRef<Group>(null),body=useRef<Group>(null)
  const progress=useRef(0)
  const traced=useRef(0)
  useEffect(()=>{
    gl.domElement.setAttribute('aria-label',options.manual?'Movement grid. Use arrows or WASD, Shift to run and Escape to stop.':'Movement grid. Select a destination for guided travel. Escape stops movement.')
  },[gl,options.manual])
  useEffect(()=>{
    settings.current=options
    if(options.reduced && motion.destination) motion.move(motion.destination,true)
  },[options,motion])
  useEffect(()=>{
    const io=bind(gl.domElement,camera,motion,()=>settings.current)
    input.current=io
    controls.current={
      jump:()=>{if(!settings.current.reduced)motion.jump()},
      go:i=>{io.clear();visit.current=i;motion.move(anchors.current[i],settings.current.reduced)},
      cancel:()=>{visit.current=null;io.clear();motion.cancel()},
      reset:()=>{visit.current=null;io.clear();motion.move(new Vector2(),settings.current.reduced)},
      gesture:g=>{io.clear();motion.pose(g)}
    }
    return ()=>{io.dispose(); controls.current=null; disposeTree(rig.root)}
  },[gl,camera,controls,motion,rig])
  useFrame(({invalidate},dt)=>{
    const goal=options.vision?1:0
    const delta=options.reduced?1:Math.min(dt,.05)/.65
    intensity.current=MathUtils.clamp(goal,intensity.current-delta,intensity.current+delta)
    rig.vision(MathUtils.smoothstep(intensity.current,0,1))
    if(intensity.current!==goal)invalidate()
    if(options.paused){pauseLatch.current=true;if(!display&&previous.current)return}
    if(pauseLatch.current){dt=0;pauseLatch.current=false}
    const elapsed=opening===Infinity?0:opening===null?8:(performance.now()-opening)/1000
    const seconds=zoned?8:elapsed
    platform.current!.visible=seconds>=3
    platform.current!.scale.setScalar(1)
    gates.current!.scale.setScalar(engineering?MathUtils.smoothstep(elapsed,.55,1.32):zoned?MathUtils.smoothstep(elapsed,.12,1.4):1)
    body.current!.visible=seconds>=2.2
    if(!display&&zone&&zone.active>=0&&points[zone.active].x<0&&motion.action==='Trace')rig.root.scale.x=-1
    else rig.root.scale.x=1
    if(opening!==null&&opening!==Infinity){
      if(!zoned&&!traced.current&&seconds>=2.2){motion.pose('Adjust');traced.current=1}
      if(traced.current<2&&(zoned||seconds>=2.85)){motion.pose('Trace');traced.current=2}
    }else if(opening===null&&traced.current){
      if(motion.action==='Trace'||motion.action==='Adjust')motion.cancel()
      traced.current=0
    }
    const ambient=options.interactions!==false&&!options.reduced&&!display&&opening===null&&visit.current===null
    if(opening===null)awareness.update(motion,Math.min(dt,.1),ambient,!!options.vision)
    motion.advance(dt,options.run||!!input.current?.running(),options.reduced,ambient)
    if(visit.current!==null){
      const index=visit.current,goal=stops[index]
      if(!motion.destination){
        visit.current=null
        if(!motion.manual.lengthSq() && motion.position.distanceToSquared(goal)<.000001)enter(index)
      }else if(!motion.destination.equals(goal))visit.current=null
    }
    if(!display&&zone&&zone.active>=0){
      const stop=stops[zone.active]
      if(motion.destination||motion.manual.lengthSq()||motion.position.distanceToSquared(stop)>.00001)enter(-1)
    }
    const quiet=options.reduced||!!display||opening!==null
    universe.update(motion,Math.min(dt,.12),event,quiet,gl.getPixelRatio()<1)
    const title=heading.current
    if(title){
      const offset=Math.round(4*universe.travel*motion.direction.x)
      const rise=Math.round(3*universe.response(motion.position))
      const shift=offset||rise?offset+'px '+(-rise)+'px':''
      if(title.style.translate!==shift)title.style.translate=shift
    }
    const ring=ripple.current!
    ring.visible=universe.strength>0
    if(ring.visible){
      ring.position.set(universe.origin.x,.028,universe.origin.y)
      ring.scale.setScalar(.18+1.48*(1-universe.strength))
      ring.material.opacity=universe.strength*.46
    }
    animate(rig,motion,options.reduced,options.form,awareness.pointing)
    rig.head.rotation.y+=awareness.gazeX*.18
    rig.head.rotation.x+=awareness.gazeY*.09
    follow.update(camera as PerspectiveCamera,motion,size.width,size.height,dt,options.reduced)
    const lens=camera as PerspectiveCamera
    if(!zoned){
      const zoom=1+Math.min(.86,size.width/size.height)*(.73*(1-MathUtils.smoothstep(seconds,2.3,3.95))+.11*(1-MathUtils.smoothstep(seconds,6.5,7.5)))
      if(lens.zoom!==zoom){lens.zoom=zoom;lens.updateProjectionMatrix()}
    }
    if(display){
      const compact=size.width<=760||size.width/size.height<1.12
      const previousProgress=progress.current
      const direction=display.closing?-1:1
      progress.current=options.reduced?Number(!display.closing):
        MathUtils.clamp(progress.current+direction*dt/(display.fusion?(display.closing?.64:1.24):display.closing?.38:.68),0,1)
      if(display.fusion&&!options.reduced&&previousProgress<.62&&progress.current>=.62)motion.pose('Trace')
      const k=MathUtils.smoothstep(progress.current,0,1)
      lens.zoom=compact?1-.5*k:1
      lens.setViewOffset(size.width,size.height,size.width*(display.fusion?(compact?.36:.40):compact?.32:.355)*k,size.height*(compact&&size.height>550?.263:0)*k,size.width,size.height)
      gates.current!.scale.setScalar(1-k)
    }else if(lens.view?.enabled){
      progress.current=0
      lens.zoom=1
      lens.clearViewOffset()
    }
    points.forEach((point,i)=>{
      const button=labels[i]
      if(!button)return
      const lift=universe.response(point)
      const offset=Math.round(lift*4)
      const label=button.lastElementChild as HTMLElement|null
      const translate=offset?'0px '+(-offset)+'px':''
      if(label&&label.style.translate!==translate)label.style.translate=translate
      project.set(point.x,(zoned?1.12:1.32)*scale,point.y)
      const radius=Math.max(zoned?23:34,(engineering&&i===1?.72:1)*scale*size.height/(.555*camera.position.distanceTo(project)))
      project.project(camera)
      const x=(project.x+1)*size.width/2,y=(1-project.y)*size.height/2
      const hide=zoned?
        elapsed<1.15||(zone.active>=0&&(zone.active!==i||!zone.openProjects))||x<40||x>size.width-40||y<(engineering?60:80)||y+radius>size.height-62||motion.position.distanceTo(point)<.9*scale:
        seconds<7||x<42||x>size.width-42||y<80||y+radius*1.82>size.height-(size.height<540?50:75)||motion.position.distanceTo(point)<.85*scale
      if(button.hidden!==hide)button.hidden=hide
      const transform='translate('+Math.round(x)+'px, '+Math.round(y)+'px) translate(-50%,-50%)'
      const value=Math.round(radius)+'px'
      if(button.style.getPropertyValue('--radius')!==value)button.style.setProperty('--radius',value)
      if(button.style.transform!==transform)button.style.transform=transform
    })
    if(previous.current!==motion.state){
      previous.current=motion.state
      status(motion.state)
    }
  })
  const Station=engineering?Circuit:Studio
  return <>
    <hemisphereLight intensity={2.1}/>
    <directionalLight position={[-4,7,4]} intensity={1.7}/>
    <mesh ref={ripple} visible={false} rotation-x={-Math.PI/2}>
      <ringGeometry args={[.984,1,64]}/>
      <meshBasicMaterial transparent depthWrite={false} color={engineering?'#22d3ee':'#6548f5'}/>
    </mesh>
    <group ref={platform}><Floor paper={zoned&&!engineering} dark={engineering} rig={rig} motion={motion} follow={follow}/>
      <group ref={gates}>{engineering?<SystemCore/>:zoned&&<Core/>}{points.map((point,i)=>zone?<Station universe={universe} vision={!!options.vision} key={i} index={i} point={point} scale={scale} motion={motion} finished={zone.finished[i]} active={zone.active} reduced={options.reduced}/>:<Portal universe={universe} vision={!!options.vision} key={i} reduced={options.reduced} code={i===1} at={point} scale={scale} motion={motion}/>)}</group>
    </group>
    {display?.fusion&&<Echo rig={rig} dark={engineering} progress={progress}/>}
    {display&&!display.lab&&zone&&<Display fusion={display.fusion} dark={engineering} reduced={options.reduced} vision={!!options.vision} index={zone.active} step={display.step} technical={display.technical} progress={progress}/>}
    <Genesis pointing={awareness} {...{rig,motion,options,opening,zone,display,progress,points,scale,platform,labels}}/>
    <group ref={body}><primitive object={rig.root}/></group>
  </>
}
export default function Stage(props:SceneProps){
  const labels=useRef<(HTMLButtonElement|null)[]>([])
  return <><Canvas dpr={props.options.quality==='Low'?.75:props.options.quality==='Medium'?1:[1,1.5]} frameloop={props.options.paused?'demand':'always'} camera={{position:[0,5.8,11],fov:31}} onCreated={({camera})=>camera.lookAt(0,1.2,0)}>
    <World {...props} labels={labels.current}/>
  </Canvas>
  {props.zone?(props.options.form==='Engineer'?systems:studios).map((studio,i)=><button key={studio.name} className="gate zone" hidden ref={el=>{labels.current[i]=el}}
    aria-label={props.zone?.active===i?'Open '+studio.name+' projects':'Visit '+studio.name}
    onClick={props.zone?.active===i?props.zone.openProjects:()=>props.controls.current?.go(i)}>
    {props.zone?.active===i?<span>Projects ↗</span>:<>
    {props.options.form==='Engineer'&&<code aria-hidden="true">{['</>','{}','[]','ƒ','Δ','::','λ'][i]}</code>}
    <span><small>{props.options.form==='Engineer'?(i+1).toString(2).padStart(3,'0'):'0'+(i+1)}</small>{studio.name}{props.zone?.finished[i]?' ✓':''}</span></>}</button>):marks.map((mark,i)=><button key={mark.id} className="gate" hidden ref={el=>{labels.current[i]=el}}
    aria-label={'Visit '+mark.name} onClick={()=>props.controls.current?.go(i)}>
    <svg aria-hidden="true" width="42" height="42" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      {i?<path d="M13 12l-9 8 9 8m14-16 9 8-9 8M24 6l-8 28"/>:<g transform="rotate(-45 20 20)"><path d="M20 3L9 21l5 9h12l5-9L20 3v14M13 30v5h14v-5"/><circle cx="20" cy="20" r="3"/></g>}
    </svg>
    <span>{mark.name} <b>↗</b><small>{mark.text}</small></span></button>)}
  </>
}

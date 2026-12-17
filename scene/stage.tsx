'use client'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useMemo,useEffect,useRef,useState} from 'react'
import {Floor,Landmark} from './floor'
import {Follow,landmarks} from './camera'
import {marks} from '../app/model'
import {Vector2,Vector3,PerspectiveCamera} from 'three'
import {makeRig} from './rig'
import {Motion} from './controller'
import {animate} from './animation'
import {useMonitor} from './monitor'
import {bind} from './input'
import {disposeTree} from './geometry'
import type {SceneProps} from '../app/model'


function Study({controls,options,status,fail,labels}:SceneProps & {labels:(HTMLButtonElement|null)[]}){
  const [rig]=useState(makeRig)
  const [motion]=useState(()=>new Motion())
  const {gl,camera,size}=useThree()
  const [follow]=useState(()=>new Follow())
  const [project]=useState(()=>new Vector3())
  const {points,scale}=useMemo(()=>landmarks(size.width,size.height),[size.width,size.height])
  const anchors=useRef(points)
  useEffect(()=>{anchors.current=points},[points])
  useMonitor(motion,fail,options.paused,options.quality)
  const settings=useRef(options)
  const input=useRef<ReturnType<typeof bind>|null>(null)
  useEffect(()=>rig.setForm(options.form??'Origin'),[rig,options.form])
  const visit=useRef<Vector2|null>(null)
  const previous=useRef('')
  const pauseLatch=useRef(false)
  useEffect(()=>{
    settings.current=options
    if(options.reduced && motion.destination) motion.move(motion.destination,true)
  },[options,motion])
  useEffect(()=>{
    const io=bind(gl.domElement,camera,motion,()=>settings.current)
    input.current=io
    controls.current={
      jump:()=>{if(!settings.current.reduced)motion.jump()},
      go:i=>{io.clear();visit.current=anchors.current[i];motion.move(anchors.current[i],settings.current.reduced)},
      cancel:()=>{io.clear();motion.cancel()},
      reset:()=>{io.clear();motion.move(new Vector2(),true)},
      gesture:g=>{io.clear();motion.pose(g)}
    }
    return ()=>{io.dispose(); controls.current=null; disposeTree(rig.root)}
  },[gl,camera,controls,motion,rig])
  useFrame((_,dt)=>{
    if(options.paused){pauseLatch.current=true;return}
    if(pauseLatch.current){dt=0;pauseLatch.current=false}
    motion.advance(dt,options.run||!!input.current?.running(),options.reduced)
    if(visit.current && !motion.destination){
      if(!options.reduced && motion.position.distanceToSquared(visit.current)<.000001)
        motion.pose(options.form==='Origin'||!options.form?'Point':'Trace')
      visit.current=null
    }
    animate(rig,motion,options.reduced,options.form)
    follow.update(camera as PerspectiveCamera,motion,size.width,size.height,dt,options.reduced)
    points.forEach((point,i)=>{
      const button=labels[i]
      if(!button)return
      project.set(point.x,1.17*scale,point.y).project(camera)
      const x=(project.x+1)*size.width/2,y=(1-project.y)*size.height/2-24
      button.hidden=project.z>1||x<24||x>size.width-24||y<76||y>size.height-100||motion.position.distanceTo(point)<.7
      const transform='translate('+Math.round(x-22)+'px, '+Math.round(y-22)+'px)'
      if(button.style.transform!==transform) button.style.transform=transform
    })
    if(previous.current!==motion.state){
      previous.current=motion.state
      status(motion.state)
    }
  })
  return <>
    <hemisphereLight intensity={2.1}/>
    <directionalLight position={[-4,7,4]} intensity={1.7}/>
    <Floor dark={options.form==='Engineer'} rig={rig} motion={motion} follow={follow}/>
    {points.map((point,i)=><Landmark key={i} i={i} at={point} scale={scale} motion={motion}/>)}
    <primitive object={rig.root}/>
  </>
}
export default function Stage(props:SceneProps){
  const labels=useRef<(HTMLButtonElement|null)[]>([])
  return <><Canvas dpr={props.options.quality==='Low'?.75:props.options.quality==='Medium'?1:[1,1.5]} frameloop={props.options.paused?'demand':'always'} camera={{position:[0,5.8,11],fov:31}} onCreated={({camera})=>camera.lookAt(0,1.2,0)}>
    <Study {...props} labels={labels.current}/>
  </Canvas>
  {marks.map((mark,i)=><button key={mark.id} className="pin" ref={el=>{labels.current[i]=el}}
    aria-label={'Visit '+mark.name} onClick={()=>props.controls.current?.go(i)}>
    <span>{mark.id}</span></button>)}
  </>
}

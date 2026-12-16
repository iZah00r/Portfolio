'use client'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useEffect,useRef,useState} from 'react'
import {Vector2} from 'three'
import {makeRig} from './rig'
import {Motion} from './controller'
import {animate} from './animation'
import {bind} from './input'
import {disposeTree} from './geometry'
import type {SceneProps} from '../app/model'

const points=[new Vector2(-3.4,1.5),new Vector2(3,-2.2),new Vector2(2.5,2.1)]
function Study({controls,options,status}:SceneProps){
  const [rig]=useState(makeRig)
  const [motion]=useState(()=>new Motion())
  const {gl,camera}=useThree()
  const settings=useRef(options)
  const input=useRef<ReturnType<typeof bind>|null>(null)
  const previous=useRef('')
  useEffect(()=>{settings.current=options},[options])
  useEffect(()=>{
    const io=bind(gl.domElement,camera,motion,()=>settings.current)
    input.current=io
    controls.current={
      go:i=>{io.clear();motion.move(points[i],settings.current.reduced)},
      cancel:()=>{io.clear();motion.cancel()},
      reset:()=>{io.clear();motion.move(new Vector2(),true)},
      gesture:g=>{io.clear();motion.pose(g)}
    }
    return ()=>{io.dispose(); controls.current=null; disposeTree(rig.root)}
  },[gl,camera,controls,motion,rig])
  useFrame((_,dt)=>{
    if(!options.paused) motion.advance(dt,options.run||!!input.current?.running(),options.reduced)
    animate(rig,motion,options.reduced)
    if(previous.current!==motion.state){
      previous.current=motion.state
      status(motion.state)
    }
  })
  return <>
    <hemisphereLight intensity={2.1}/>
    <directionalLight position={[-4,7,4]} intensity={1.7}/>
    <gridHelper args={[60,60,0xdcdcd8,0xdcdcd8]}/>
    <primitive object={rig.root}/>
  </>
}
export default function Stage(props:SceneProps){
  return <Canvas camera={{position:[0,5.8,11],fov:31}} onCreated={({camera})=>camera.lookAt(0,1.2,0)}>
    <Study {...props}/>
  </Canvas>
}

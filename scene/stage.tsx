'use client'
import {Canvas} from '@react-three/fiber'
import {useState} from 'react'
import {makeRig} from './rig'

function Study(){
  const [rig]=useState(makeRig)
  return <>
    <hemisphereLight intensity={2.1}/>
    <directionalLight position={[-4,7,4]} intensity={1.7}/>
    <gridHelper args={[60,60,0xdcdcd8,0xdcdcd8]}/>
    <primitive object={rig.root}/>
  </>
}
export default function Stage(){
  return <Canvas camera={{position:[0,5.8,11],fov:31}} onCreated={({camera})=>camera.lookAt(0,1.2,0)}>
    <Study/>
  </Canvas>
}

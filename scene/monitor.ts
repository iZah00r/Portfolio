import {useEffect,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import type {Motion} from './controller'

export function useMonitor(m:Motion,fail:(reason:string)=>void,paused:boolean,quality?:string){
  const {gl,setDpr}=useThree()
  const sample=useRef({seconds:0,frames:0,slow:0,fast:0})
  useEffect(()=>{
    const lost=(event:Event)=>{
      event.preventDefault()
      fail('Graphics connection lost')
    }
    gl.domElement.addEventListener('webglcontextlost',lost)
    return ()=>gl.domElement.removeEventListener('webglcontextlost',lost)
  },[gl,fail])
  useFrame((_,dt)=>{
    if(paused||document.hidden||dt>.5)return
    const s=sample.current
    s.seconds+=dt
    s.frames++
    if(s.seconds<1)return
    const fps=s.frames/s.seconds
    const ratio=gl.getPixelRatio()
    s.slow=fps<43?s.slow+1:0
    s.fast=fps>57?s.fast+1:0
    if((!quality||quality==="Auto")&&s.slow>=2&&ratio>.75){
      setDpr(Math.max(.75,ratio-.25))
      s.slow=0
    }
    if((!quality||quality==="Auto")&&s.fast>=10&&ratio<Math.min(1.5,devicePixelRatio)){
      setDpr(Math.min(ratio+.25,1.5,devicePixelRatio))
      s.fast=0
    }
    if(process.env.NODE_ENV==='development'){
      const panel=document.getElementById('diagnostics')
      const {memory,render}=gl.info
      const pair=(v:{x:number,y:number})=>v.x.toFixed(2)+', '+v.y.toFixed(2)
      if(panel) panel.textContent=[
        fps.toFixed(1)+' FPS · '+(1000/fps).toFixed(1)+' ms',
        m.state+' · '+m.speed.toFixed(2)+' u/s',
        'XZ      '+pair(m.position),
        'Target  '+(m.destination?pair(m.destination):'—'),
        'Auto    '+ratio.toFixed(2)+'× DPR',
        'Scene   '+render.triangles+' triangles',
        'Draws   '+render.calls,
        'Buffers '+memory.geometries+' geometries',
        'Maps    '+memory.textures+' textures'
      ].join('\n')
    }
    s.frames=s.seconds=0
  })
}

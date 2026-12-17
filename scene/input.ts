import {Plane,Raycaster,Vector2,Vector3,type Camera} from 'three'
import {Motion} from './controller'
import type {Options} from '../app/model'

const keys:Record<string,number[]>={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]}
export function bind(canvas:HTMLCanvasElement,camera:Camera,m:Motion,options:()=>Options){
  const group=new AbortController()
  const config={signal:group.signal}
  const held=new Set<string>()
  const ray=new Raycaster(),plane=new Plane(new Vector3(0,1,0),0)
  let down:PointerEvent|null=null
  let shift=false
  function clear(){held.clear();shift=false;down=null;m.manual.set(0,0)}
  function sync(){
    m.manual.set(0,0)
    for(const k of held){m.manual.x+=keys[k][0];m.manual.y+=keys[k][1]}
    m.manual.normalize()
  }
  canvas.tabIndex=0
  canvas.setAttribute('aria-label','Movement grid. Use arrows or WASD, Shift to run and Escape to stop.')
  canvas.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||options().paused)return
    const k=e.key.toLowerCase()
    if(k==='escape'){clear();m.cancel()}
    if(e.code==='Space'&&options().manual!==false&&!options().reduced){e.preventDefault();if(!e.repeat)m.jump();return}
    if(k==='shift')shift=true
    if(options().manual===false||!Object.hasOwn(keys,k))return
    e.preventDefault()
    held.add(k);sync()
    m.destination=null
  },config)
  canvas.addEventListener('keyup',e=>{
    if(e.key==='Shift')shift=false
    held.delete(e.key.toLowerCase());sync()
  },config)
  canvas.addEventListener('pointerdown',e=>{
    down=e.isPrimary&&e.button===0?e:null
  },config)
  canvas.addEventListener('pointercancel',()=>{down=null},config)
  canvas.addEventListener('pointerup',e=>{
    if(!down||down.pointerId!==e.pointerId||Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>9)return
    const r=canvas.getBoundingClientRect()
    ray.setFromCamera(new Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera)
    const hit=ray.ray.intersectPlane(plane,new Vector3())
    if(!hit||options().paused)return
    hit.clampLength(0,8)
    clear()
    canvas.focus({preventScroll:true})
    m.move(new Vector2(hit.x,hit.z),options().reduced)
  },config)
  canvas.addEventListener('blur',clear,config)
  window.addEventListener('blur',clear,config)
  return {running:()=>shift,clear,dispose:()=>group.abort()}
}

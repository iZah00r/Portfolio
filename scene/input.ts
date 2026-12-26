import {Plane,Raycaster,Vector2,Vector3,type Camera} from 'three'
import {sites,type Expedition,xy} from './geography'
import {powers} from './powers'
import {Motion} from './controller'
import type {Options} from '../app/model'

const keys:Record<string,number[]>={w:[0,-1],arrowup:[0,-1],s:[0,1],arrowdown:[0,1],a:[-1,0],arrowleft:[-1,0],d:[1,0],arrowright:[1,0]}
export function bind(canvas:HTMLCanvasElement,camera:Camera,m:Motion,options:()=>Options,trip?:Expedition){
  const group=new AbortController()
  const config={signal:group.signal}
  const held=new Set<string>()
  const ray=new Raycaster(),plane=new Plane(new Vector3(0,1,0),0)
  let dragging=false
  canvas.addEventListener("pointercancel",()=>{down=null},config)
  let down:PointerEvent|null=null
  let shift=false
  function clear(){if(trip){trip.input.setScalar(0);trip.boost=false}held.clear();shift=false;down=null;m.manual.set(0,0)}
  function sync(){
    m.manual.set(0,0)
    for(const k of held)if(keys[k]){m.manual.x+=keys[k][0];m.manual.y+=keys[k][1]}
    m.manual.normalize()
    if(trip?.free){
      trip.input.set(m.manual.x,Number(held.has(' '))-Number(held.has('control')),m.manual.y)
      trip.boost=shift;m.manual.set(0,0)
    }
  }
  if(trip){
    canvas.addEventListener('wheel',e=>{
      if(e.ctrlKey||e.metaKey||options().paused)return
      e.preventDefault();trip.setZoom(Math.exp(Math.max(-.4,Math.min(.4,e.deltaY*.002))))
    },{...config,passive:false})
    let pinch=0
    canvas.addEventListener('touchmove',e=>{
      if(e.touches.length!==2)return
      down=null
      const [a,b]=e.touches,d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
      if(pinch&&d)trip.setZoom(pinch/d)
      pinch=d
    },config)
    canvas.addEventListener('touchend',()=>{pinch=0},config)
  }
  canvas.tabIndex=0
  canvas.setAttribute('aria-label','Movement grid. Use arrows or WASD, Shift to run and Escape to stop.')
  canvas.addEventListener('keydown',e=>{
    if(e.shiftKey&&e.code.startsWith("Digit")||e.ctrlKey&&e.key!=='Control'||e.metaKey||e.altKey||options().paused)return
    const k=e.key.toLowerCase()
    if(k==='escape'){m.power.stop();clear();m.cancel();trip?.cancel()}
    if(trip?.postcard)return
    if(trip&&k==='f'&&!e.repeat){trip.fly();return}
    if(!e.repeat&&!e.isComposing&&/^[1-9]$/.test(k)&&/^Digit[1-9]$/.test(e.code)){
      if(!options().paused)m.power.use(powers[Number(k)-1],m,trip)
      return
    }
    if(trip?.steps.length){
      if(k==='w'||k==='arrowup')trip.stepDir=1
      if(k==='s'||k==='arrowdown')trip.stepDir=-1
      if(e.code==='Space'&&!e.repeat){e.preventDefault();trip.stepDir=0}
      return
    }
    if(trip?.path.length&&keys[k])trip.fly()
    if(trip?.free){
      if(k==='shift')shift=true
      if(keys[k]||k===' '||k==='control'||k==='shift'){e.preventDefault();held.add(k);sync()}
      return
    }
    if(trip?.path.length)return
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
    dragging=false
    down=e.isPrimary&&e.button===0?e:null
  },config)
  canvas.addEventListener('pointermove',e=>{
    if(!down||!trip||down.pointerId!==e.pointerId||!e.buttons||options().paused)return
    if(Math.hypot(down.clientX-e.clientX,down.clientY-e.clientY)>8){
      trip.orbit+=(down.clientX-e.clientX)*.005
      trip.tilt=Math.min(.92,Math.max(-.1,trip.tilt+(e.clientY-down.clientY)*.004))
      down=e;dragging=true
    }
  },config)
    canvas.addEventListener('pointerup',e=>{
    if(dragging||trip?.postcard){down=null;return}
    if(!down||down.pointerId!==e.pointerId||Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>9)return
    const r=canvas.getBoundingClientRect()
    ray.setFromCamera(new Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera)
    if(trip?.airborne)return
    if(trip?.pickStudio&&!options().paused){
      const site=trip.pickStudio(ray)
      if(site>=0&&site!==trip.active){trip.go(site);return}
    }
    if(trip?.board?.visible&&trip.position.distanceTo(sites[5])<10){
      const uv=ray.intersectObject(trip.board)[0]?.uv
      if(uv){
        const i=sites.findIndex(p=>Math.hypot(uv.x*800-xy(p.x,p.y)[0],(1-uv.y)*550-xy(p.x,p.y)[1])<38)
        if(i>=0){trip.go(i);return}
      }
    }
    const hit=ray.ray.intersectPlane(plane,new Vector3())
    if(!hit||options().paused)return
    if(trip){
      plane.constant=-trip.altitude
      const valid=ray.ray.intersectPlane(plane,hit)
      plane.constant=0
      if(!valid)return
      trip.clearModes()
    }else hit.clampLength(0,8)
    clear()
    canvas.focus({preventScroll:true})
    m.move(new Vector2(hit.x,hit.z),options().reduced)
  },config)
  canvas.addEventListener('blur',clear,config)
  window.addEventListener('blur',clear,config)
  return {running:()=>shift,clear,dispose:()=>group.abort()}
}

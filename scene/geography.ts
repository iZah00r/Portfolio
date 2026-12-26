import {Presentation} from './presentation'
import {Exploration} from './exploration'
import {Vector2,Vector3,MathUtils} from 'three'
export const names=['STROKE','SYNTAX','Point Zero','Identity','Origin Core','Origin Atlas','Journey','Capabilities','Credentials','Featured Work','Connect']
export const sites=[[-34,-105],[34,-105],[0,0],[0,-51],[0,-151],[87,-67],[-78,-36],[-100,-118],[51,-17],[124,-119],[-58,-174]].map(([x,z])=>new Vector2(x,z))
export const levels=[1,7,0,2,21,13,-6,16,4,23,27]
export const radii=[26,26,13,13,24,16,22,22,15,22,16]
export const xy=(x:number,z:number)=>[410+x*2.6,462+z*2.48]
export function ground(x:number,z:number){
 return levels[sites.findIndex(p=>p.x===x&&p.y===z)]??0
}
const obstacles=[[4,0,-7,3,40],[5,0,-5,2,13],[8,0,-4,2,11],[10,0,-5,3,16],[3,-7,-4,3,19]]
export class Expedition{
 show=new Presentation()
 present=()=>{}
 explore=new Exploration()
 forgeTime=-1
 forging=false
 current=2
 zoom=1
 distance=1
 method='Fly'
 free=false
 boundary=false
 velocity=new Vector3()
 input=new Vector3()
 boost=false
 fly=()=>{}
 climb=()=>{}
 walking:Vector2[]=[]
 walkingTo=-1
 steps:Vector3[]=[]
 step=0
 stepDir=0
 stepPhase=0
 movingStep=0
 bridge=spans.map(()=>({built:0,reverse:false}))
 get mode(){return this.free?(this.velocity.length()>.15?'Flying':'Hover'):this.steps.length?'Cursor Ascent':this.path.length?'Guided flight':this.walking.length?'Guided walk':'Explore'}
 get landingClimb(){
   if(!this.free)return -1
   return sites.findIndex((p,i)=>climbs.some(pair=>pair.includes(i))&&p.distanceTo(this.position)<radii[i]-1&&this.altitude>=levels[i]&&this.altitude-levels[i]<12)
 }
 get airborne(){return this.free||!!this.steps.length||!!this.path.length}
 setZoom(factor:number){this.zoom=MathUtils.clamp(this.zoom*factor,.38,12)}
 clearModes(){
   this.free=false;this.steps=[];this.path=[];this.walking=[];this.walkingTo=-1
   this.input.setScalar(0);this.velocity.setScalar(0);this.boundary=false
   this.stepPhase=this.movingStep=this.stepDir=0
 }
 walk(i:number){
   this.walkingTo=i
   const path=itinerary(this.current,i)
   this.walking=[sites[this.current]]
   if(this.active<0){
     const span=spans.find(({a,b,points})=>(a===this.current||b===this.current)&&points.some(p=>Math.hypot(this.position.x-p.x,this.position.y-p.z)<2))
     if(span){
       const pts=span.a===this.current?span.points:[...span.points].reverse()
       const k=pts.findLastIndex(p=>Math.hypot(this.position.x-p.x,this.position.y-p.z)<2)
       this.walking.unshift(...pts.slice(0,k+1).reverse().map(p=>new Vector2(p.x,p.z)))
     }
   }
   for(let j=1;j<path.length;j++){
     const span=spans.find(s=>s.a===path[j-1]&&s.b===path[j]||s.b===path[j-1]&&s.a===path[j])!
     for(let k=0;k<=64;k+=4){
       const p=span.points[span.a===path[j-1]?k:64-k]
       this.walking.push(new Vector2(p.x,p.z))
     }
     this.walking.push(sites[path[j]])
   }
 }
 clearPath(p:Vector2){
   return obstacles.every(([i,x,z,r])=>this.current!==i||Math.hypot(p.x-sites[i].x-x,p.y-sites[i].y-z)>r)&&
     (this.current>=2||p.y>sites[this.current].y-7)
 }
 support(p:Vector2){
   for(let i=0;i<sites.length;i++){
     if(p.distanceTo(sites[i])<=radii[i]-.25&&Math.abs(this.altitude-levels[i])<1){
       if(this.active!==i)this.explore.arrival=-1
       this.current=this.active=i;this.altitude=levels[i];this.visit(i);return true
     }
   }
   let best=1.42**2,height=this.altitude
   for(const {points,id} of spans){
     const {built,reverse}=this.bridge[id]
     for(let k=0;k<Math.floor(built);k++){
       const a=points[reverse?64-k:k],b=points[reverse?63-k:k+1]
       const x=b.x-a.x,z=b.z-a.z
       const u=MathUtils.clamp(((p.x-a.x)*x+(p.y-a.z)*z)/(x*x+z*z),0,1)
       const dist=(p.x-a.x-u*x)**2+(p.y-a.z-u*z)**2
       const y=MathUtils.lerp(a.y,b.y,u)
       if(dist<best&&Math.abs(this.altitude-y)<1){height=y;best=dist}
     }
   }
   if(best>=1.42**2)return false
   this.active=-1;this.altitude=height;return true
 }
 startFree(){
   this.clearModes();this.free=true;this.elapsed=0;this.startLift=this.lift;this.active=-1
 }
 powerBoost=false
 acrobatic=false
 steer(dt:number){
   this.elapsed+=dt
   this.lift=MathUtils.lerp(this.startLift,1,MathUtils.smoothstep(this.elapsed,0,.85))
   const speed=this.powerBoost?32:this.boost?24:14
   const v=this.velocity,p=this.position
   const accel=1-Math.exp(-dt*5)
   const gain=speed*this.lift/Math.max(1,this.input.length())
   v.x+= (gain*this.input.x-v.x)*accel
   v.z+= (gain*this.input.z-v.z)*accel
   v.y+= (gain*this.input.y-v.y)*accel
   p.x+=dt*v.x;p.y+=dt*v.z
   const previous=this.altitude
   this.altitude+=dt*(v.y+(this.elapsed<1.4?(1-this.startLift)*this.lift*4:0))
   this.bank=-v.x*.009
   // Keep the pilot outside the central sculptures and the Atlas reading surface.
   for(const [i,x,z,r,h] of obstacles){
     const dx=p.x-sites[i].x-x,dz=p.y-sites[i].y-z,d=Math.hypot(dx,dz)
     if(this.altitude>=levels[i]-1&&this.altitude<levels[i]+h&&d<r){
       p.x+=dx*(r-d)/(d||1);p.y+=dz*(r-d)/(d||1)
     }
   }
   this.boundary=Math.abs(p.x)>180||Math.abs(p.y+80)>138||this.altitude>85||this.altitude< -32
   if(this.boundary){
     const pull=(value:number,limit:number)=>Math.sign(value)*Math.max(0,Math.abs(value)-limit)*dt*2
     p.x-=pull(p.x,180);p.y-=pull(p.y+80,138)
     this.altitude-=pull(this.altitude-26,59)
   }
   p.x=MathUtils.clamp(p.x,-195,195);p.y=MathUtils.clamp(p.y,-235,75)
   this.altitude=MathUtils.clamp(this.altitude,-42,95)
   for(let i=0;i<sites.length;i++){
     if(p.distanceTo(sites[i])>radii[i])continue
     const top=levels[i]
     if(previous<top-1.4){this.altitude=Math.min(top-3.9,this.altitude);continue}
     if(this.altitude<top+1.8&&v.y<0)v.y=Math.max(v.y,-2)
     if(this.altitude<=top){
       this.altitude=top
       if(this.elapsed>1.4&&this.input.y<0){
         this.clearModes();this.lift=this.bank=0;this.active=this.current=i;this.visit(i);return true
       }
     }
   }
   return false
 }
 climbTick(dt:number){
   if(!this.movingStep)this.movingStep=this.stepDir
   const next=this.step+this.movingStep
   if(!this.steps[next]){this.movingStep=0;return false}
   this.stepPhase=this.movingStep?Math.min(1,this.stepPhase+dt*(this.acrobatic?6:3)):0
   const u=MathUtils.smoothstep(this.stepPhase,0,1)
   this.point.lerpVectors(this.steps[this.step],this.steps[next],u)
   this.position.set(this.point.x,this.point.z)
   this.altitude=this.point.y+(this.acrobatic?.56:.14)*Math.sin(Math.PI*u)
   if(u===1){
     this.altitude=this.steps[next].y
     this.step=next;this.stepPhase=this.movingStep=0
     if(!next||next===this.steps.length-1){
       const pair=climbs.find(pair=>pair.includes(this.current))!
       this.current=this.active=pair[Number(next>0)]
       this.visit(this.current);this.clearModes();return true
     }
   }
   return false
 }
 altitude=0
 lift=0
 bank=0
 elapsed=0
 duration=0
 startY=0
 startLift=0
 launch(i:number){
   this.clearModes();this.origin.copy(this.position)
   this.startY=this.altitude
   this.startLift=this.lift
   this.path=[i]
   this.elapsed=0
   this.duration=3.7+Math.min(4.5,this.origin.distanceTo(sites[i])/47)
   this.active=-1
 }
 sample(u:number,out:Vector3){
   const end=this.path[0],dest=sites[end]
   return out.set(MathUtils.lerp(this.origin.x,dest.x,u),MathUtils.lerp(this.startY,levels[end],u)+Math.sin(Math.PI*u)*Math.min(58,11+this.origin.distanceTo(dest)*.25),MathUtils.lerp(this.origin.y,dest.y,u))
 }
 private point=new Vector3()
 advance(dt:number,reduced:boolean){
   if(!this.path.length)return false
   this.elapsed+=dt
   const u=reduced?1:MathUtils.smootherstep(this.elapsed,this.startLift?.05:.85,this.duration)
   const point=this.sample(u,this.point)
   this.position.set(point.x,point.z)
   this.altitude=point.y
   this.lift=(this.startLift+(1-this.startLift)*MathUtils.smoothstep(this.elapsed,0,.8))*(1-MathUtils.smoothstep(u,.88,1))
   this.bank=.13*Math.sin(u*2*Math.PI)*Math.sign(this.origin.x-point.x)
   if(u<1)return false
   this.current=this.active=this.path[0]
   this.path=[];this.visit(this.current)
   this.lift=this.bank=0
   return true
 }
 fracture=0
 tips=Array.from({length:12},()=>({point:new Vector3(),weight:0}))
 position=new Vector2()
 path:number[]=[]
 seen=new Set<number>([2])
 active=2
 origin=new Vector2()
 departure=0
 board?:import("three").Mesh

 run=false
 jump=()=>{}
 cancel=()=>{}
 go=(_i:number)=>{}
 constructor(){
  try{for(const i of JSON.parse(sessionStorage.getItem('canvas.visits')??'[]'))this.seen.add(i)}catch{}
 }
 visit(i:number){
  if(this.explore.arrival!==i||this.explore.airborne)this.explore.acknowledge(i,!this.seen.has(i))
  if(this.seen.has(i))return
  this.seen.add(i)
  try{sessionStorage.setItem('canvas.visits',JSON.stringify([...this.seen]))}catch{}
 }
}

export const spans=[[2,3],[2,8],[2,6],[6,0],[0,7],[7,4],[3,0],[3,1],[1,4],[1,5],[5,8],[5,9],[9,1],[4,10],[10,1],[7,6]].map(([a,b],id)=>{
 const d=sites[b].clone().sub(sites[a]).normalize()
 const start=sites[a].clone().addScaledVector(d,radii[a]-1)
 const end=sites[b].clone().addScaledVector(d,1-radii[b])
 const points=Array.from({length:65},(_,k)=>{
  const u=k/64,p=start.clone().lerp(end,u)
  const bend=Math.sin(u*Math.PI)*(id===13?9*Math.cos(2*Math.PI*u):4)
  return new Vector3(p.x-d.y*bend,MathUtils.lerp(levels[a],levels[b],MathUtils.smoothstep(u,0,1)),p.y+d.x*bend)
 })
 return {a,b,points,id}
})
export function itinerary(from:number,to:number){
 const paths:number[][]=sites.map(()=>[])
 paths[from]=[from]
 for(let n=0;n<sites.length;n++)for(const {a,b} of spans){
  for(const [i,j] of [[a,b],[b,a]])if(paths[i].length&&(!paths[j].length||paths[j].length>paths[i].length+1))paths[j]=[...paths[i],j]
 }
 return paths[to]
}
export const climbs=[[2,3],[5,4],[1,9]]
export function staircase(i:number){
 const pair=climbs.find(pair=>pair.includes(i))
 if(!pair)return []
 const [a,b]=pair,d=sites[b].clone().sub(sites[a]).normalize()
 const start=sites[a].clone().addScaledVector(d,radii[a]-2)
 const end=sites[b].clone().addScaledVector(d,2-radii[b])
 const count=Math.ceil(Math.max(start.distanceTo(end)/.8,(levels[b]-levels[a])/.32))
 return Array.from({length:count+1},(_,k)=>{
  const u=k/count,p=start.clone().lerp(end,u),offset=6*Math.sin(Math.PI*u)
  return new Vector3(p.x+d.y*offset,MathUtils.lerp(levels[a],levels[b],u),p.y-d.x*offset)
 })
}


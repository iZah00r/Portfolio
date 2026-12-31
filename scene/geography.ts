import {Presentation} from './presentation'
import {Exploration} from './exploration'
import {Color,Vector2,Vector3,MathUtils} from 'three'
export const names=['STROKE','SYNTAX','Point Zero','About Me','Origin Nexus','Atlas Observatory','Experience','Skills','CV','Featured Work','Contact']
export const sites=[[-41,-85],[41,-85],[0,0],[-18,-25],[0,-47],[18,-25],[-28,-47],[28,-47],[-12,-7],[0,-108],[12,-7]].map(([x,z])=>new Vector2(x,z))
export const levels=[16,16,0,1,6,1,6,6,0,24,0]
export const decks=[[18,11],[18,11],[7,9],[7,5],[12,10],[12,8],[12,7],[12,7],[4,4],[20,9],[4,4]]
export const radii=decks.map(([w,h])=>Math.max(w,h))
export function clearance(i:number,p:Vector2){
 const [x,z]=decks[i]
 return Math.min(x-Math.abs(p.x-sites[i].x),z-Math.abs(p.y-sites[i].y))
}
function edge(i:number,d:Vector2){
 return Math.min(decks[i][0]/Math.abs(d.x),decks[i][1]/Math.abs(d.y))
}
export const xy=(x:number,z:number)=>[400+x*6,474+z*3.82]
export function ground(x:number,z:number){
 return levels[sites.findIndex(p=>p.x===x&&p.y===z)]??0
}
const obstacles=[[4,0,-8,2.5,36],[5,5,-3.6,2,7],[5,2,-3.6,1.25,7],[5,8,-3.6,1.25,7],[8,0,-6,1,11],[10,0,-5,1,12],[3,-7,-4,1,19]]
export class Expedition{
 eclipse={revision:0,mix:0,phase:1,tint:new Color(),perform:false}
 orbit=0
 tilt=0
 postcard=false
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
 bridge:{built:number,reverse:boolean}[]
 get mode(){return this.free?(this.velocity.length()>.15?'Flying':'Hover'):this.steps.length?'Cursor Ascent':this.path.length?'Guided flight':this.walking.length?'Guided walk':'Explore'}
 get landingClimb(){
   if(!this.free)return -1
   return this.map.sites.findIndex((_,i)=>this.map.climbs.some(pair=>pair.includes(i))&&this.map.clearance(i,this.position)>1&&this.altitude>=this.map.levels[i]&&this.altitude-this.map.levels[i]<12)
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
   const path=this.map.itinerary(this.current,i)
   this.walking=[this.map.sites[this.current]]
   if(this.active<0){
     const span=this.map.spans.find(({a,b,points})=>(a===this.current||b===this.current)&&points.some(p=>Math.hypot(this.position.x-p.x,this.position.y-p.z)<3.5))
     if(span){
       const pts=span.a===this.current?span.points:[...span.points].reverse()
       const k=pts.findLastIndex(p=>Math.hypot(this.position.x-p.x,this.position.y-p.z)<3.5)
       this.walking.unshift(...pts.slice(0,k+1).reverse().map(p=>new Vector2(p.x,p.z)))
     }
   }
   for(let j=1;j<path.length;j++){
     const span=this.map.spans.find(s=>s.a===path[j-1]&&s.b===path[j]||s.b===path[j-1]&&s.a===path[j])!
     for(let k=0;k<=64;k+=4){
       const p=span.points[span.a===path[j-1]?k:64-k]
       this.walking.push(new Vector2(p.x,p.z))
     }
     this.walking.push(this.map.sites[path[j]])
   }
 }
 clearPath(p:Vector2){
   return this.map.obstacles.every(([i,x,z,r])=>this.current!==i||Math.hypot(p.x-this.map.sites[i].x-x,p.y-this.map.sites[i].y-z)>r)&&
     (this.creative||this.current>=2||p.y>this.map.sites[this.current].y-7)
 }
 support(p:Vector2){
   for(let i=0;i<this.map.sites.length;i++){
     if(this.map.clearance(i,p)>=.18&&Math.abs(this.altitude-this.map.levels[i])<1){
       if(this.active!==i)this.explore.arrival=-1
       this.current=this.active=i;this.altitude=this.map.levels[i];this.visit(i);return true
     }
   }
   let best=6**2,height=this.altitude
   for(const {points,id} of this.map.spans){
     const {built,reverse}=this.bridge[id]
     for(let k=0;k<Math.floor(built);k++){
       const a=points[reverse?64-k:k],b=points[reverse?63-k:k+1]
       const x=b.x-a.x,z=b.z-a.z
       const u=MathUtils.clamp(((p.x-a.x)*x+(p.y-a.z)*z)/(x*x+z*z),0,1)
       const dist=(p.x-a.x-u*x)**2+(p.y-a.z-u*z)**2
       const y=MathUtils.lerp(a.y,b.y,u)
       if(dist<best&&dist<(this.framework?busWidth(id)-.1:this.creative?strokeWidth(id,(k+u)/64)-.13:id===0?3.35:1.58)**2&&Math.abs(this.altitude-y)<1){height=y;best=dist}
     }
   }
   if(best>=36)return false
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
   for(const [i,x,z,r,h] of this.map.obstacles){
     const dx=p.x-this.map.sites[i].x-x,dz=p.y-this.map.sites[i].y-z,d=Math.hypot(dx,dz)
     if(this.altitude>=this.map.levels[i]-1&&this.altitude<this.map.levels[i]+h&&d<r){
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
   for(let i=0;i<this.map.sites.length;i++){
     if(this.map.clearance(i,p)<0)continue
     const top=this.map.levels[i]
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
       const pair=this.map.climbs.find(pair=>pair.includes(this.current))!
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
   this.duration=3.7+Math.min(4.5,this.origin.distanceTo(this.map.sites[i])/47)
   this.active=-1
 }
 sample(u:number,out:Vector3){
   const end=this.path[0],dest=this.map.sites[end]
   return out.set(MathUtils.lerp(this.origin.x,dest.x,u),MathUtils.lerp(this.startY,this.map.levels[end],u)+Math.sin(Math.PI*u)*Math.min(58,11+this.origin.distanceTo(dest)*.25),MathUtils.lerp(this.origin.y,dest.y,u))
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
   if(this.framework)this.altitude=this.map.levels[this.current]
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
 atlas={open:false,mix:0,world:0,selected:-1,layer:-1,angle:0,zoom:1,stack:false,structure:false,routes:false,expanded:false,
   phase:1,repeat:false,yaw:0,command:false,focus:0,
   pick:undefined as undefined|((ray:import('three').Raycaster)=>number),
   inspect:undefined as undefined|((id:number)=>void),camera:undefined as undefined|import('three').Camera}

 run=false
 jump=()=>{}
 cancel=()=>{}
 go=(_i:number)=>{}
 map:typeof originMap
 creative:boolean
 updateMinimap?:(motion:import('./controller').Motion)=>void
 pickStudio?:(ray:import('three').Raycaster)=>number
 studio={time:18,tool:'',phase:0,playing:false,age:0,color:'#7658d2',bend:62,copies:12,ink:'#6548f5',core:false,preset:0}
 runtime={cascade:-1,repeated:false,action:'',elapsed:0,step:0,running:false,focus:0,skip:false,repeatView:false,presented:new Set<number>()}
 constructor(creative=false,readonly framework=false){
  this.creative=creative
  this.map=framework?frameworkMap:creative?creativeMap:originMap
  this.bridge=this.map.spans.map(()=>({built:creative?64:0,reverse:false}))
  if(creative){this.current=this.active=framework?8:7;this.seen=new Set([this.current])}
  try{for(const i of JSON.parse(sessionStorage.getItem(this.framework?'syntax.visits':this.creative?'stroke.visits':'canvas.visits')??'[]'))this.seen.add(i)}catch{}
 }
 visit(i:number){
  if(this.explore.arrival!==i||this.explore.airborne)this.explore.acknowledge(i,!this.seen.has(i))
  if(this.seen.has(i))return
  this.seen.add(i)
  try{sessionStorage.setItem(this.framework?'syntax.visits':this.creative?'stroke.visits':'canvas.visits',JSON.stringify([...this.seen]))}catch{}
 }
}

export const spans=[[2,4],[2,8],[2,10],[8,3],[10,5],[3,6],[5,7],[6,4],[4,7],[6,0],[7,1],[0,9],[1,9],[4,9]].map(([a,b],id)=>{
 const d=sites[b].clone().sub(sites[a]).normalize()
 const start=sites[a].clone().addScaledVector(d,edge(a,d)-1)
 const end=sites[b].clone().addScaledVector(d,1-edge(b,d))
 const points=Array.from({length:65},(_,k)=>{
  const u=k/64,p=start.clone().lerp(end,u)
  return new Vector3(p.x,MathUtils.lerp(levels[a],levels[b],MathUtils.smoothstep(u,0,1)),p.y)
 })
 return {a,b,points,id}
})
export function itinerary(from:number,to:number,graph=spans,points=sites){
 const paths:number[][]=points.map(()=>[])
 paths[from]=[from]
 for(let n=0;n<points.length;n++)for(const {a,b} of graph){
  for(const [i,j] of [[a,b],[b,a]])if(paths[i].length&&(!paths[j].length||paths[j].length>paths[i].length+1))paths[j]=[...paths[i],j]
 }
 return paths[to]
}
export const climbs=[[2,5],[3,6],[8,1],[4,9]]
export function staircase(i:number,chart?:{sites:Vector2[],levels:number[],climbs:number[][],edge:typeof edge}){
 const {sites,levels,climbs,edge}=chart??originMap
 const pair=climbs.find(pair=>pair.includes(i))
 if(!pair)return []
 const [a,b]=pair,d=sites[b].clone().sub(sites[a]).normalize()
 const start=sites[a].clone().addScaledVector(d,edge(a,d)-2)
 const end=sites[b].clone().addScaledVector(d,2-edge(b,d))
 const count=Math.ceil(Math.max(start.distanceTo(end)/.8,(levels[b]-levels[a])/.32))
 return Array.from({length:count+1},(_,k)=>{
  const u=k/count,p=start.clone().lerp(end,u),offset=(chart===frameworkMap&&a===8?10:6)*Math.sin(Math.PI*u)
  return new Vector3(p.x+d.y*offset,MathUtils.lerp(levels[a],levels[b],u),p.y-d.x*offset)
 })
}


export const originMap={names,sites,levels,spans,decks,climbs,clearance,edge,xy,obstacles,itinerary}
export function strokeWidth(id:number,u:number){
 return id===0?4+2.7*Math.cos(Math.PI*u)**4:id<=2?2.8:1.65+.68*Math.cos(Math.PI*u)**4
}
function creativeChart(){
 const names=['Experience Architecture','Brand Foundry','Visual Gallery','Kinetic Theatre','Interactive Playground','Laboratory of Possibilities','Creative Core','First Stroke']
 const sites=[[-28,-64],[-14,-17],[15,-19],[29,-64],[-34,-105],[40,-105],[0,-65],[0,0]].map(([x,z])=>new Vector2(x,z))
 const levels=[6.45,-1.48,-.54,6.6,20,19,4.35,0]
 const decks=[[10,7],[8,6],[8,6],[9,7],[13,8],[14,8],[11,12],[8,11]]
 const climbs=[[7,6],[1,0],[2,3],[4,5]]
 const xy=(x:number,z:number)=>[400+x*7.1,487+z*3.94]
 const clearance=(i:number,p:Vector2)=>{
   const [x,z]=decks[i],dx=Math.abs(p.x-sites[i].x)/x,dz=Math.abs(p.y-sites[i].y)/z
   return (1-Math.pow(dx**4+dz**4,.25))*Math.min(x,z)
 }
 const edge=(i:number,d:Vector2)=>1/(1-clearance(i,sites[i].clone().add(d))/Math.min(...decks[i]))
 const spans=[[7,6,2],[7,1,-.2],[7,2,.2],[0,4,12],[3,5,-14],[0,6,1.3],[6,3,1.3]].map(([a,b,bow],id)=>{
   const d=sites[b].clone().sub(sites[a]).normalize()
   const start=sites[a].clone().addScaledVector(d,edge(a,d)-1.6)
   const end=sites[b].clone().addScaledVector(d,1.6-edge(b,d))
   if(id===3||id===4){start.x+=(id===3?5:-5);end.x+=(id===3?6:-6)}
   const points=Array.from({length:65},(_,k)=>{
     const u=k/64,p=start.clone().lerp(end,u),offset=id===0?1.55*Math.sin(2.1*Math.PI*u):4*bow*u*(1-u)
     return new Vector3(p.x-d.y*offset,MathUtils.lerp(levels[a],levels[b],MathUtils.smoothstep(u,0,1)),p.y+d.x*offset)
   })
   return {a,b,id,points}
 })
 return {names,sites,levels,decks,climbs,xy,clearance,edge,spans,obstacles:sites.slice(0,7).map((_,i)=>[i,0,-6,2,14]),itinerary:(a:number,b:number)=>itinerary(a,b,spans,sites)}
}
export const creativeMap=creativeChart()

export const busWidth=(id:number)=>id===0?4.8:id===9?1.65:1.18
function computationalChart(){
 const sites=[[-14,-8],[14,-8],[0,-51],[-17,-27],[-24,-51],[17,-27],[24,-51],[0,-23],[0,0]].map(([x,z])=>new Vector2(x,z))
 const names=['Interface Engine','Logic Engine','Full-Stack Nexus','Data Vault','Execution Chamber','Architecture Grid','Engineering Lab','System Core','Arrival Terminal']
 const levels=[0,0,8,3,8,3,8,0,0]
 const decks=[[5,4],[5,4],[11,6],[6,5],[7,5],[6,5],[7,5],[4.8,6],[5.9,9]]
 const climbs=[[8,2],[0,3],[1,5],[3,4],[5,6],[7,2]]
 const clearance=(i:number,p:Vector2)=>Math.min(decks[i][0]-Math.abs(p.x-sites[i].x),decks[i][1]-Math.abs(p.y-sites[i].y))
 const edge=(i:number,d:Vector2)=>Math.min(decks[i][0]/Math.abs(d.x),decks[i][1]/Math.abs(d.y))
 const spans=[[8,7,0],[8,0,-6],[8,1,-6],[0,3,-12.8],[1,5,12.8],[3,4,-18.8],[5,6,18.8],[4,2,-50],[6,2,-50],[3,5,-30.25]].map(([a,b,axis],id)=>{
   const vertical=id===0||id>=3&&id<=6
   const start=vertical?sites[a].y-decks[a][1]+.34:sites[a].x+Math.sign(sites[b].x-sites[a].x)*(decks[a][0]-.34)
   const end=vertical?sites[b].y+decks[b][1]-.34:sites[b].x-Math.sign(sites[b].x-sites[a].x)*(decks[b][0]-.34)
   const points=Array.from({length:65},(_,j)=>{
     const u=j/64,d=start+(end-start)*u
     return new Vector3(vertical?axis:d,MathUtils.lerp(levels[a],levels[b],u),vertical?d:axis)
   })
   return {a,b,id,points}
 })
 const obstacles=sites.slice(0,7).map((_,i)=>[i,0,-2.6,1.4,i===2?6:4])
 return {sites,names,levels,decks,spans,climbs,clearance,edge,obstacles,xy:(x:number,z:number)=>[400+x*11.8,491+z*8.4],itinerary:(a:number,b:number)=>itinerary(a,b,spans,sites)}
}
export const frameworkMap=computationalChart()

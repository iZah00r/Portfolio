import {MathUtils,Vector2,Vector3} from 'three'
import type {Expedition} from './geography'
import type {Motion} from './controller'
import type {Rig} from './rig'
export const operations=['Pull','Push','Rotate','Unfold','Fragment','Reconstruct'] as const
type Operation=typeof operations[number]
const {smoothstep:s,lerp}=MathUtils
const {sin,cos,PI}=Math
export class Exploration{
 enabled=false
 reduced=false
 target=-1
 route:Vector3[]=[]
 next=-1
 guide=new Vector3()
 private leg=-1
 private lastIsland=-1
 private previous=new Vector2()
 direction=new Vector2()
 intensity=0
 lift=0
 ripple=0
 airborne=false
 arrival=-1
 age=10
 first=false
 selected=false
 available=false
 center=new Vector3()
 rest=new Vector3()
 action:Operation|null=null
 progress=0
 time=0
 shape=[0,0,0,0]
 private initial=[0,0,0,0]
 private goal=[0,0,0,0]
 scouts=Array.from({length:3},()=>({point:new Vector3(),weight:0}))
 focus=new Vector3()
 scan=0
 private wait=0
 private chosen=-1
 framing=0
 panel=false
 climbAfterLanding=-1
 guideIndex=0
 safeEdge=false
 idle=0
 private variation=0
 trick=0
 detail=false
 acknowledge(i:number,first:boolean){
   this.arrival=i;this.first=first;this.age=0
 }
 get response(){
   return this.enabled&&!this.reduced?s(this.age,0,.32)*(1-s(this.age,.44,this.first?3.4:1.4))*(this.first?1:.45):0
 }
 clearGuide(){
   this.target=this.next=this.leg=-1;this.guideIndex=0;this.route=[]
 }
 guideTo(t:Expedition,i:number){
   this.clearGuide()
   if(i===t.active)return
   this.target=i
   this.plan(t);this.guideStep(t)
 }
 private plan(t:Expedition){
   const home=t.current
   const path=t.map.itinerary(home,this.target)
   this.leg=home;this.next=path[1]??home
   const here=t.map.sites[home]
   this.route=[new Vector3(here.x,t.map.levels[home],here.y)]
   for(let k=1;k<path.length;k++){
     const a=path[k-1],b=path[k]
     const span=t.map.spans.find(e=>e.a===a&&e.b===b||e.b===a&&e.a===b)!
     this.route.push(...(span.a===a?span.points:[...span.points].reverse()),new Vector3(t.map.sites[b].x,t.map.levels[b],t.map.sites[b].y))
   }
 }
 guideStep(t:Expedition){
   if(this.target<0)return
   if(t.active===this.target){this.clearGuide();return}
   if(this.leg!==t.current)this.plan(t)
   const pos=t.position
   let best=Infinity,k=0
   for(let j=Number(this.route.length>1);j<Math.min(67,this.route.length);j++){
     const p=this.route[j]
     const d=Math.hypot(pos.x-p.x,pos.y-p.z,t.altitude-p.y)
     if(d<best){best=d;k=j}
   }
   this.guideIndex=k
   const point=this.route[k]
   this.guide.set(pos.x,t.altitude,pos.y)
   let left=3.8
   for(let j=k;j<Math.min(this.route.length,67)&&left>0;j++){
     const end=j===k?point:this.route[j],distance=this.guide.distanceTo(end)
     this.guide.lerp(end,Math.min(1,left/Math.max(.001,distance)));left-=distance
   }
   this.guide.y+=.62
 }
 reset(){
   this.action=null;this.progress=this.time=0;this.selected=false
   this.shape.fill(0);this.goal.fill(0);this.initial.fill(0)
   this.center.copy(this.rest)
 }
 perform(op:Operation){
   if(!this.available)return
   this.initial=this.shape.slice()
   this.goal=[0,0,0,0]
   if(op==='Rotate')this.goal[1]=this.shape[1]+PI*.5
   if(op==='Pull'||op==='Push')this.goal[0]=op==='Pull'?-1:1
   if(op==='Unfold')this.goal[2]=1
   if(op==='Fragment')this.goal[3]=1
   this.action=op;this.selected=true;this.time=0
 }
 transform(dt:number){
   if(!this.action)return
   this.time+=dt
   this.progress=this.reduced?1:s(this.time,.31,1.28)
   for(let i=0;i<4;i++)this.shape[i]=lerp(this.initial[i],this.goal[i],this.progress)
   this.center.copy(this.rest);this.center.x+=this.shape[0]*1.12
   this.center.y+=Math.abs(this.shape[0])*.41
   if(this.action==='Reconstruct'&&this.time>1.68)this.reset()
 }
 update(t:Expedition,m:Motion,dt:number,reduced:boolean,interactions:boolean){
   this.enabled=true;this.age+=dt
   if(this.reduced!==reduced)this.reset()
   this.reduced=reduced
   const pos=t.position,home=t.map.sites[t.current]
   this.rest.set(home.x+3.38,t.map.levels[t.current]+1.76,home.y+.45)
   const change=this.lastIsland!==t.current
   if(change||!this.action)this.center.copy(this.rest)
   this.lastIsland=t.current
   this.direction.subVectors(pos,this.previous)
   const speed=change?0:this.direction.length()/Math.max(.001,dt)
   if(speed>.02)this.direction.normalize()
   else this.direction.copy(m.direction)
   this.previous.copy(pos)
   const busy=!!(t.airborne||m.speed||m.manual.lengthSq()||m.destination||m.power.active||m.jumpTime>=0||t.walking.length)
   this.available=!busy&&t.active>=0&&Math.hypot(pos.x-this.rest.x,pos.y-this.rest.z)<6&&Math.hypot(pos.x-this.rest.x,pos.y-this.rest.z)>2.05
   if(!this.available||change)this.reset()
   if(!this.available)this.panel=false
   if(t.active!==8||busy)this.detail=false
   this.framing=reduced?Number(this.panel):MathUtils.damp(this.framing,Number(this.panel),7,dt)
   this.transform(dt)
   this.guideStep(t)
   const flying=m.height>.02||t.airborne
   this.ripple=Math.max(0,this.ripple-dt*1.9)
   if(this.airborne&&!flying)this.ripple=1
   this.airborne=flying
   this.lift=m.height
   this.intensity=reduced?0:MathUtils.damp(this.intensity,Math.min(1,speed*.104+(flying?.08:0)+this.ripple*.36+(m.power.active?.17:0)),6,dt)
   this.safeEdge=t.active>=0&&t.map.clearance(t.current,pos)<1.75&&pos.y>home.y+2
   this.scout(t,m,dt,interactions)
   const quiet=!busy&&!this.panel&&!this.selected&&interactions&&!reduced&&!this.detail&&!m.action&&!t.tips.some(a=>a.weight>0)
   this.idle=quiet?this.idle+dt:0
   if(!quiet)this.trick=0
   if(this.idle>8&&!this.trick&&!this.scan)this.trick=this.safeEdge?4:this.available?1+(this.variation++%3):2
   if(this.idle>10.7){this.trick=0;this.idle=0}
 }
 private scout(t:Expedition,m:Motion,dt:number,enabled:boolean){
   const restricted=this.reduced||!enabled||this.idle>7||this.panel||this.selected||!!m.power.active||!!t.steps.length||this.target>=0||this.detail
   this.wait-=dt
   if(!restricted&&!this.scan&&this.wait<=0){
     let score=t.airborne?85:22
     this.chosen=-1
     const offer=(x:number,y:number,z:number,id:number)=>{
       const dx=x-t.position.x,dz=z-t.position.y
       const d=Math.hypot(dx,y-t.altitude,dz)
       const forward=(dx*this.direction.x+dz*this.direction.y)/Math.max(1,d)
       const cost=d*(1-.58*forward)
       if(forward<-.45&&this.intensity>.1||cost>=score||d<1)return
       score=cost;this.focus.set(x,y,z);this.chosen=id
     }
     if(t.active>=0)offer(this.rest.x,this.rest.y,this.rest.z,-2)
     for(const {points,a,b,id} of t.map.spans){
       if(t.current===a||t.current===b){
         const p=points[t.current===a?0:64];offer(p.x,p.y+.28,p.z,id)
       }
     }
     if(t.airborne)t.map.sites.forEach((p,i)=>offer(p.x,t.map.levels[i]+2,p.y,i+20))
     if(this.chosen!==-1)this.scan=.001
     this.wait=1.4
   }
   if(this.scan){
     const away=(this.focus.x-t.position.x)*this.direction.x+(this.focus.z-t.position.y)*this.direction.y
     this.scan+=dt
     if(restricted||away< -1&&this.intensity>.1||this.scan>3.4){this.scan=0;this.wait=3.6}
   }
   this.scouts.forEach((pen,i)=>{
     const f=this.scan-i*.11
     pen.weight=s(f,0,.68)*(1-s(f,2.35,3.16))
     const angle=i*2*PI/3+f*1.9
     pen.point.copy(this.focus);pen.point.x+=.73*cos(angle);pen.point.y+=.7*sin(angle)
   })
 }
 pose(r:Rig,m:Motion){
   const w=this.selected?s(this.time,0,.32)*(this.action==='Reconstruct'?1-s(this.time,1.28,1.68):1):0
   const trick=this.trick?s(this.idle,8,8.44)*(1-s(this.idle,10.15,10.65)):0
   const glance=!this.selected&&!m.speed&&!m.destination&&!m.action&&!this.airborne?this.response:0
   if(glance)r.head.rotation.x-=.24*glance
   if(!w&&!trick&&!this.scan)return
   const hand=r.limbs[1].hand,elbow=r.limbs[1].elbow
   if(w){
     const turn=Math.atan2(this.center.x-m.position.x,this.center.z-m.position.y)-m.yaw
     r.root.rotation.y+=w*Math.atan2(sin(turn),cos(turn))
     const f=this.progress,reach=this.action==='Pull'?.83-.45*f:this.action==='Push'?.32+.54*f:.65
     const lift=this.action==='Rotate'?.35*sin(f*PI):.16*sin(f*PI)
     hand.y=lerp(hand.y,1.76+lift,w);hand.z=lerp(hand.z,reach,w)
     elbow.y=lerp(elbow.y,1.49+lift,w);elbow.z=lerp(elbow.z,reach*.51,w)
     r.neck.z+=.12*w*sin(f*PI)
   }
   if(this.scan||this.trick===1)r.head.rotation.y+=.24*(trick||this.scouts[0].weight)
   if(this.trick===1){hand.y+=.82*trick;hand.z+=.38*trick;elbow.y+=.29*trick}
   if(this.trick===2){
     r.limbs[0].foot.y+=.49*trick;r.limbs[0].knee.z+=.42*trick
     r.root.rotation.z+=.1*trick
     r.root.position.y+=.44*trick*Math.max(0,sin((this.idle-8.7)*5))
   }
   for(const l of r.limbs){
     if(this.trick===2||this.trick===3){
       l.hand.x+=l.side*.47*trick;l.hand.y+=trick*(this.trick===2?.52:1.16)
       l.elbow.x+=l.side*.21*trick;l.elbow.y+=trick*.42
     }
     if(this.trick===4){
       r.pelvis.y-=.38*trick;r.neck.y-=.38*trick;l.knee.z+=.43*trick
       l.foot.z+=.68*trick;l.foot.y+=.13*trick*sin(this.idle*6)*l.side
       l.hand.y-=.71*trick;l.elbow.y-=.68*trick;l.shoulder.y-=.72*trick
     }
   }
   r.update();r.root.updateWorldMatrix(true,false)
 }
}

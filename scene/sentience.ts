import {MathUtils,Vector3 as V,type Color} from 'three'
import type {Motion} from './controller'
import type {Expedition} from './geography'
import type {Awareness} from './awareness'

const {sin,cos,PI}=Math
const {smoothstep:s,damp}=MathUtils
const traits=['curious','precise','energetic','creative','protective','playful'] as const
type Pen={id:number,pos:V,last:V,work:number,ready:boolean}
type Line=(a:V,b:V,c:Color)=>void
export function personality(id:number){return traits[id%6]}
export function formation(m:Motion,t?:Expedition){
 if(t?.steps.length)return 'ladder'
 if(m.jumpTime>=.7||t?.path.length&&t.duration-t.elapsed<.54)return 'guardian'
 if(t?.free||t?.path.length)return 'wings'
 if(m.speed>2.35||m.power.active==='Air Dash')return 'velocity'
 if(t?.show.active||t?.atlas.open)return 'presentation'
 if(t?.forging)return 'forge'
 return 'halo'
}
export class Network {
 readonly members=Array.from({length:20},(_,i)=>({
   role:'companion',state:'standby',trait:personality(i),pace:[8,12,15,9,13,10][i%6]+(i%2)*.6,
   turn:0
 }))
 private goal=new V()
 private delta=new V()
 private from=new V()
 private to=new V()
 private taken=new Uint8Array(12)
 private partners=new Int8Array(8).fill(-1)
 private scouts=[-1,-1]
 private mission=-1
 private clock=0
 private task=0
 private workers=false
 private mode='halo'
 private recovery=0
 private velocity=0
 private wings=0
 private arc=0
 private axis=0
 private lean=0
 private spread=0
 private travel=new V()
 private last=new V()
 private initialized=false
 begin(dt:number,m:Motion,t:Expedition|undefined,observer:Awareness,pens:Pen[],busy:{busy:boolean}[],demand:number,enabled:boolean){
   this.clock+=dt;this.taken.fill(0)
   this.mode=formation(m,t)
   this.velocity=damp(this.velocity,Number(this.mode==='velocity'),9,dt)
   this.wings=damp(this.wings,Number(this.mode==='wings'),8,dt)
   this.recovery=damp(this.recovery,Number(this.mode==='guardian'),13,dt)
   this.arc=t?.framework?0:t?.creative?1:.54
   const x=m.position.x,z=m.position.y
   if(this.initialized&&dt>0){
     this.travel.set(x-this.last.x,0,z-this.last.z)
     if(this.travel.lengthSq()>.000001){
       const turn=Math.atan2(this.travel.x,this.travel.z)-this.axis
       this.axis+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*11))
     }
   }
   this.last.set(x,0,z);this.initialized=true
   this.lean=damp(this.lean,t?.bank??0,9,dt)
   this.spread=damp(this.spread,Math.min(1,Math.abs(t?.velocity.y??0)*.06),7,dt)
   if(this.workers!==!!demand){this.task=0;this.workers=!!demand}
   this.task+=dt
   const site=enabled?observer.scout:-1
   if(this.mission===site)return
   this.mission=site;this.scouts.fill(-1)
   if(!t||site<0)return
   const p=t.map.sites[site]
   this.goal.set(p.x,t.map.levels[site]+1,p.y)
   for(let j=0;j<2;j++){
     let best=Infinity
     for(let i=0;i<12;i++){
       if(busy[i]?.busy||pens[i].work||this.scouts[0]===i)continue
       const score=pens[i].pos.distanceTo(this.goal)+(i%6===0?-1.2:0)+(i%6===4?2:0)
       if(score<best){best=score;this.scouts[j]=i}
     }
   }
 }

 assist(p:Pen,jobs:{point:V,weight:number}[]){
   const slot=p.id-12
   let best=Infinity,id=0
   for(let i=0;i<jobs.length;i++){
     const score=p.pos.distanceTo(jobs[i].point)+this.taken[i]*1000-jobs[i].weight*2
       -(this.partners[slot]===i?3:0)-(i%6===p.id%6?1:0)
     if(score<best){best=score;id=i}
   }
   this.taken[id]++;this.partners[slot]=id
   return id
 }
 steer(p:Pen,orbit:V,center:V,pens:Pen[],m:Motion,a:Awareness,ink:Color,line:Line,dt:number,cheap:boolean){
   const i=p.id,r=this.members[i],side=i%2?1:-1,row=Math.floor(i/2)%6
   const time=this.clock*(.73+i*.031)+i*2.4
   if(!cheap&&this.task<.48&&i<2){
     const u=s(this.task,.04+i*.07,.45)
     const v=this.workers?u:1-u
     this.from.copy(center);this.from.y+=1.34
     this.to.lerpVectors(this.from,p.pos,v)
     this.from.lerp(p.pos,Math.max(0,v-.14))
     line(this.from,this.to,ink)
   }
   const f=this.velocity,g=this.wings,k=this.recovery
   const pulse=Math.sin(PI*s(this.task,0,.47))
   const companion=a.event==='play'||a.event==='balance'||a.event==='contact'||a.event==='experiment'
   const active=companion&&i===(a.event==='play'?11:0)
   const scout=this.scouts.indexOf(i)
   r.role=scout>=0?'scout':active?'observer':g>.35||k>.25?'guardian':this.workers?'builder':'companion'
   r.state=scout>=0?a.survey<.85?'travelling':a.survey>1.84?'returning':'working':active?'assisting':pulse>.01?this.workers?'assigned':'completing':'standby'
   const breath=1+.1*sin(time)+.04*sin(this.clock*1.6)
   if(a.event==='welcome'&&i===0){
     orbit.lerp(a.contact,.36*a.pulse*Number(a.pathSize>0))
   }
   if(g+f+k<.1&&!m.seated){
     orbit.x=center.x+(orbit.x-center.x)*breath
     orbit.y+=.12*sin(time*1.72)+.08*cos(i*3.1)
     orbit.z+=.22*sin(time*.83)*this.arc
   }
   const lateral=side*(.66+row*.27)
   const dx=sin(this.axis),dz=cos(this.axis)
   if(f+g+k>.01){
     const back=(.2+row*.36)*(1+.4*f)
     const width=lateral*(.49*f+g*(1+.23*this.spread))+.36*side*k
     this.delta.set(width*dz-back*dx,.95+side*this.lean+.16*sin(row+time)+g*(.55-row*.14)-f*row*.09,width*-dx-back*dz).add(center)
     orbit.lerp(this.delta,Math.min(1,f+g))
     orbit.lerp(this.delta.set(1.12*cos(i*PI/6),.2+.26*(i%3),1.12*sin(i*PI/6)).add(center),Math.min(1,k*(r.trait==='protective'?1.5:1)))
   }
   if(pulse&&this.workers&&g+f+k<.1)orbit.lerp(this.delta.copy(center).addScalar(.04),pulse*.23)
   if(scout>=0){
     const u=s(a.survey,0,.93)*(1-s(a.survey,1.72,2.6))
     orbit.lerp(this.delta.copy(this.goal),u)
     orbit.y+=sin(PI*u)*2+u*.36*sin(time)
     orbit.x+=(scout?1:-1)*u*1.12
     if(u>.95){
       this.from.copy(this.goal);this.from.y-=.85
       this.to.copy(this.from);this.to.x+=scout?1.3:-1.3
       line(this.from,this.to,ink)
     }
   }else if(active||companion&&i===3&&a.event!=='contact'){
     const u=s(a.age,0,.54)*(1-s(a.age,1.28,2.24))
     this.delta.copy(a.hand)
     this.delta.x+=i===3?-.37:.21
     this.delta.y+=.17+(a.event==='play'?.64*sin(PI*s(a.age,.3,1.34)):0)
     orbit.lerp(this.delta,u)
     if(active&&a.age>.4&&a.age<1.45){
       const fraction=s(a.age,.4,1.45)
       const count=cheap?6:14
       for(let j=0;j<=count;j++){
         const v=j/count,theta=v*PI*2,rad=a.event==='contact'?.38*fraction:.2*sin(PI*fraction)
         this.to.copy(a.hand)
         if(a.event==='experiment'&&this.arc===1){
           this.to.x+=v-.5;this.to.y+=.3+sin(theta)*rad
         }else{
           this.to.x+=rad*cos(theta);this.to.y+=rad*sin(theta)+(a.event==='contact'?0:.31)
           if(this.arc!==1&&a.event!=='contact'){
             this.to.x=a.hand.x+rad*(v<.25?4*v:v<.75?2-4*v:4*v-4)
             this.to.y=a.hand.y+.32+rad*(v<.5?1-4*v:4*v-3)
           }
         }
         if(j&&fraction<.96&&(this.arc||j%2))line(this.from,this.to,ink)
         this.from.copy(this.to)
       }
     }
   }
   for(let j=0;j<12;j++){
     if(j===i||!pens[j].ready)continue
     const d=this.delta.subVectors(p.pos,pens[j].pos).lengthSq()
     if(d>.00001&&d<.063)orbit.addScaledVector(this.delta,(.063-d)*11)
   }
   r.turn=damp(r.turn,.21*sin(time)*this.arc+side*(g*.42+f*.26),r.pace,dt)
   return r.pace+f*5+g*8+k*9
 }
 work(p:Pen,show:boolean,child:boolean,merging:boolean){
   const r=this.members[p.id]
   r.role=show?'presenter':this.mode==='ladder'?'guardian':r.trait==='precise'?'architect':r.trait==='creative'?'connector':'builder'
   r.state=merging?'merging':p.work>=.99?'working':child?'assisting':p.work>0?'travelling':'returning'
 }
}

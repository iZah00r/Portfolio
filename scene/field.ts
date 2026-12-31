import {Color,MathUtils,Vector3} from 'three'
import type {Expedition} from './geography'

import type {Rig} from './rig'
import type {Motion} from './controller'

const {sin,cos,PI}=Math
const {smoothstep:s}=MathUtils
const ink=new Color(0x37363a),orange=new Color(0xdf491c),violet=new Color(0x6749cb),cyan=new Color(0x007889)
type Line=(a:Vector3,b:Vector3,c:Color)=>void

// All marks share Genesis' dynamic line buffer and expire at the next flush.
export function field(){
 const a=new Vector3(),b=new Vector3(),p=new Vector3(),q=new Vector3(),hand=new Vector3()
 const corners=Array.from({length:24},()=>new Vector3())
 const pins=Array.from({length:4},()=>new Vector3())
 let link=0
 function draw(t:Expedition,r:Rig,m:Motion,line:Line,low:boolean){
   const signal=t.framework?cyan:t.creative?violet:orange
   const e=t.explore,origin=r.root.position,base=t.altitude
   const quiet=e.reduced
   const color=t.framework||!t.creative&&t.current===1?cyan:violet
   const ring=(x:number,y:number,z:number,radius:number,c:Color,extent=1)=>{
     const count=low?16:32
     a.set(x+radius,y,z)
     for(let j=1;j<=count;j++){
       const angle=j*PI*2/count*extent
       b.set(x+radius*cos(angle),y,z+radius*sin(angle));line(a,b,c);a.copy(b)
     }
   }
   link=e.selected?(quiet?1:s(e.time,0,.31)*(e.action==='Reconstruct'?1-s(e.time,1.28,1.68):1)):0
   if(t.active>=0&&t.distance<3&&(!t.creative&&t.current!==2||e.panel||e.selected||e.scan>0)&&origin.distanceTo(e.center)<10){
     const [shift,spin,open,broken]=e.shape
     const theta=.61+spin+.18*shift
     const react=e.intensity*.12*(1-link)
     const size=.49+react*.38
     for(let face=0;face<6;face++){
       const axis=face%3,side=face<3?1:-1
       for(let k=0;k<4;k++){
         const v=corners[face*4+k]
         v.setScalar(0)
         v.setComponent(axis,side*(size+open*.64))
         v.setComponent((axis+1)%3,k<2?-size:size)
         v.setComponent((axis+2)%3,k===0||k===3?-size:size)
         v.applyAxisAngle(up,theta).applyAxisAngle(right,.37+open*.53)
         v.multiplyScalar(1-.62*broken)
         v.x+=broken*(face%3-1)*1.14+react*e.direction.x
         v.y+=broken*(face<3?.49:-.49)+react+Math.min(.46,e.lift*.19)
         v.z+=react*e.direction.y
         v.add(e.center)
       }
       for(let k=0;k<4;k++){
         const x=corners[face*4+k],y=corners[face*4+(k+1)%4]
         if(broken>.68&&face%2&&k!==1)continue
         line(x,y,face===0||face===3?color:ink)
         if(broken>.12){
           p.copy(x);p.x+=.09*broken;q.copy(p);q.y+=.12*broken;line(p,q,color)
           if(k===1){q.copy(p);q.x+=.08*broken;line(p,q,color)}
         }
       }
     }
     if(e.available)ring(e.center.x,e.center.y-.92,e.center.z,.74,color,.86)
     if(link){
       hand.copy(r.limbs[1].hand).applyMatrix4(r.root.matrixWorld)
       pins.forEach((v,i)=>{
         v.lerpVectors(hand,corners[i*5],link)
         line(hand,v,t.framework||i%2?cyan:violet)
       })
     }
   }
   if(!quiet&&e.ripple&&!t.airborne){
     ring(origin.x,base+.07,origin.z,.18+(1-e.ripple)*(m.power.impact?2.05:.88),ink,e.ripple)
   }
   if(!quiet&&m.speed>.1&&!t.airborne&&m.jumpTime<0){
     const f=(m.phase*2)%1
     const foot=r.limbs[m.phase<.5?0:1].foot
     p.copy(foot).applyMatrix4(r.root.matrixWorld)
     if(f<.5)ring(p.x,base+.055,p.z,.07+f*.29,ink,1-2*f)
   }
   if(!quiet&&e.intensity>.06){
     for(let i=-1;i<=1;i+=2){
       a.set(origin.x+i*.49*e.direction.y,origin.y+.37,origin.z-i*.49*e.direction.x)
       b.copy(a);b.x-=e.direction.x*e.intensity*2;b.z-=e.direction.y*e.intensity*2;b.y+=e.lift*.55
       line(a,b,ink)
     }
   }
   if(e.scan&&e.scouts[0].weight>.35){
     ring(e.focus.x,e.focus.y-.13,e.focus.z,.64,color,s(e.scan,.41,1.62))
     if(e.scan>2.16)line(e.scouts[0].point,hand.copy(origin).add(up),color)
   }
   if(e.target>=0&&!t.airborne){
     a.copy(origin);a.y+=.12
     b.copy(e.guide);b.y-=.43;line(a,b,signal)
     ring(b.x,b.y,b.z,.28,signal)
     const dest=t.map.sites[e.target]
     const [x,z]=t.map.decks[e.target]
     for(const side of [-1,1]){
       a.set(dest.x+side*x,t.map.levels[e.target]+.12,dest.y+side*z)
       b.copy(a);b.x-=side*2*x;line(a,b,signal)
       b.copy(a);b.z-=side*2*z;line(a,b,signal)
     }
   }
   if(e.response&&t.active>=0){
     const home=t.map.sites[t.active]
     ring(home.x,base+.08,home.y,1+Math.min(1,e.age)*3,ink,e.response)
     if(t.active<2){
       for(let i=-1;i<=1;i+=2){
         a.set(home.x+i*4,base+.15,home.y)
         b.set(home.x+i*7,base+5*e.response,home.y-4)
         line(a,b,color);ring(b.x,b.y,b.z,.24,color)
         if(t.active===1){a.copy(b);a.x=home.x;line(a,b,color)}
       }
     }
   }
 }
 const up=new Vector3(0,1,0),right=new Vector3(1,0,0)
 function assign(t:Expedition,i:number,out:Vector3,c:Color,r:Rig){
   const e=t.explore
   if(i>=12&&i<16&&link>0&&(e.action==='Unfold'||e.action==='Fragment')){
     out.copy(corners[(i-12)*6+2]);c.copy(t.framework||i%2?cyan:violet)
     return link*(1-s(e.time,1.18,1.54))
   }
   if(i>=8&&i<=11&&link>0){
     out.copy(pins[i-8]);c.copy(!t.framework&&i%2?violet:cyan);return 1
   }
   if(i===7&&e.target>=0&&!t.airborne){out.copy(e.guide);c.copy(t.framework?cyan:t.creative?violet:orange);return 1}
   if(i===6&&e.trick===1){
     out.copy(r.limbs[1].hand).applyMatrix4(r.root.matrixWorld)
     out.y+=.13+.17*sin(e.idle*4);return s(e.idle,8,8.52)*(1-s(e.idle,10,10.5))
   }
   const scout=e.scouts[i-9]
   if(!scout?.weight)return 0
   out.copy(scout.point);c.lerp(t.framework||!t.creative&&t.current===1?cyan:violet,.72)
   return scout.weight
 }
 return {draw,assign}
}

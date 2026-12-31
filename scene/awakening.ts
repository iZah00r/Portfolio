import {MathUtils,type PerspectiveCamera,type Vector3} from 'three'
import type {Rig} from './rig'
const {lerp,smoothstep:s}=MathUtils
export const call=6.38,divide=7.24
export function awaken(r:Rig,t:number){
 const beat=(a:number,b:number,c:number,d:number)=>s(t,a,b)*(1-s(t,c,d))
 const stance=beat(2.45,3.23,6.84,7.24)
 const check=beat(3.56,3.74,4.16,4.48)
 const recoil=beat(3.88,4.18,4.21,4.4)
 const reach=beat(4.15,4.4,4.44,4.68)
 const throwOpen=beat(4.52,4.73,4.88,5.14)
 const wear=beat(5.1,5.42,5.81,6.06)
 const point=beat(5.76,6.07,6.26,6.45)
 const gather=beat(6.15,6.36,call,6.53)
 const command=beat(call,6.56,6.91,7.24)
 const tilt=s(t,5.35,5.76)
 r.root.rotation.y=lerp(r.root.rotation.y,-.06+.45*check-.53*recoil+.57*reach+.32*point-.17*command,stance)
 r.neck.x+=-.16*recoil+.18*reach-.11*command
 r.neck.y-=.11*check+.13*recoil+.09*gather
 r.neck.z+=.15*check+.18*gather
 r.head.rotation.set(-.03+.49*check-.17*throwOpen-.14*point+.13*wear*(1-tilt),.52*check+.27*point,-.14*check+.1*command)
 for(const {hand,elbow,knee,foot,shoulder,side:d} of r.limbs){
   const pose=(v:Vector3,w:number,x:number,y:number,z:number)=>{
     if(w)v.set(lerp(v.x,d*x,w),lerp(v.y,y,w),lerp(v.z,z,w))
   }
   shoulder.copy(r.neck).lerp(r.pelvis,.26);shoulder.x+=d*.048
   pose(foot,stance,.51,.04,d*.12);pose(knee,stance,.28,.54,.15)
   pose(elbow,stance,.4,1.46+.13*d,.05)
   pose(hand,stance,.62,1.18+.19*d,.17)
   if(d===1){
     pose(elbow,check,.43,1.47,.21)
     pose(elbow,reach,.63,1.67,.19);pose(hand,reach,1.04,1.93,.29)
     pose(hand,recoil,.23,1.16,.36)
     pose(hand,point,.74,2.42,.38);pose(elbow,point,.47,1.93,.19)
   }else{
     pose(elbow,reach,.34,1.29,-.08);pose(hand,reach,.72,1.15,-.21)
   }
   pose(elbow,throwOpen,.44,1.55,-.09);pose(hand,throwOpen,.83,1.39,.06)
   pose(hand,wear,.295,2.097+.096*tilt,.57-.22*tilt)
   pose(elbow,wear,.52,1.76,.28)
   pose(hand,gather,.04,1.55,.45);pose(elbow,gather,.36,1.34,.28)
   pose(hand,command,d<0?.66:.78,d<0?1.86:1.21,d<0?.62:.07)
   pose(elbow,command,.39,1.58-.16*d,.18)
 }
 r.update(t)
 if(t>=3.23&&t<4.67){
   const arm=r.limbs[1]
   const pull=s(t,4.39,4.67)
   const k=s(t,3.83,4.39)
   r.tip.set(.81+.23*k,1.43+.5*k,.29).lerp(arm.hand,pull)
   const end=r.line.userData.end??(r.line.userData.end=arm.hand.clone())
   end.set(1.26+.13*k,1.77+.45*k,.29).lerp(arm.elbow,pull)
   r.trace(r.tip,end,s(t,3.23,3.51),0)
 }
}
export function openingCamera(lens:PerspectiveCamera,t:number,aspect:number,zoom:number){
 const close=s(t,4.77,5.21)-s(t,5.79,6.21)
 const drawing=s(t,2.22,3.26)
 const lunge=s(t,3.94,4.35)-s(t,4.38,4.74)
 const point=s(t,5.8,6.1)-s(t,6.16,6.57)
 const turn=-.44*drawing+.68*s(t,3.37,4.54)-.39*s(t,4.7,5.24)+.06*point
 const back=s(t,6.65,7.24)
 const y=lerp(1.57+.13*drawing+.24*lunge+.24*point-.39*s(t,6.1,6.68),2.16,close)
 const dist=lerp(6.1-1.46*drawing-1.03*lunge-1.69*point+1.93*s(t,6.04,6.68),1.98,close)
 lens.position.set(lerp(dist*Math.sin(turn),lens.position.x,back),lerp(y+.08-.56*lunge,lens.position.y,back),lerp(dist*Math.cos(turn),lens.position.z,back))
 lens.lookAt(.22*lunge+.21*point,lerp(y,1.57,back),0)
 return lerp(Math.min(1,aspect*(1.04+.18*close)),zoom,back)
}

import {MathUtils, type PerspectiveCamera, type Vector3} from 'three'
import type {Rig} from './rig'
const {lerp,smoothstep:s}=MathUtils
export const release=5.86,impact=6.62,call=7.54,divide=8.32
const altitude=(t:number)=>s(t,1.49,2.66)*(1.48+.09*Math.sin(4*t)+.27*s(t,release,6.08))*
  (1-MathUtils.clamp((t-6.25)/(impact-6.25),0,1)**2)

export function awaken(r:Rig,t:number){
  const beat=(a:number,b:number,c:number,d:number)=>s(t,a,b)*(1-s(t,c,d))
  const hover=beat(1.6,2.75,5.52,6)
  const inspect=beat(4.97,5.28,5.36,5.68)
  const coil=beat(5.28,5.69,release,6)
  const flare=beat(release,6,6.2,6.54)
  const drop=beat(6.19,6.54,impact,6.74)
  const land=beat(6.48,6.65,6.91,7.19)
  const adjust=beat(7,7.21,7.32,7.52)
  const gather=beat(7.26,7.47,call,7.71)+beat(7.93,8.21,divide,8.48)
  const cast=beat(call,7.7,7.88,8.17),burst=beat(divide,8.46,8.72,9.47)
  const fold=.39*coil+.79*land+.18*gather
  r.root.position.y=altitude(t)
  r.root.rotation.y+=.42*hover*(1-s(t,3.48,4.18))-.44*inspect+.74*land-.34*gather+.33*cast-.24*burst
  r.head.rotation.x+=.22*(1-s(t,7,9.5))+.53*inspect+.54*coil+.42*land-.24*flare
  r.head.rotation.y+=inspect*.39*Math.sin((t-5)*10)
  r.pelvis.y-=fold*.78
  r.neck.y-=fold
  r.neck.z+=.36*coil+.56*land+.13*inspect-.21*flare
  r.neck.x+=.29*land-.1*burst
  for(const {hand,elbow,knee,foot,shoulder,side:d} of r.limbs){
    const pose=(v:Vector3,w:number,x:number,y:number,z:number)=>{
      if(w)v.set(lerp(v.x,d*x,w),lerp(v.y,y,w),lerp(v.z,z,w))
    }
    shoulder.copy(r.neck).lerp(r.pelvis,.26);shoulder.x+=d*.048
    pose(hand,hover,.66,1.23+d*.16,-.21)
    pose(elbow,hover,.34,1.43+d*.08,-.19)
    pose(knee,hover,.21,.62+.13*d,.26+.22*d)
    pose(foot,hover,.29,.13+.11*d,-.23+.16*d)
    pose(hand,inspect,.34,1.84+d*.08,.57)
    pose(elbow,inspect,.44,1.43,.28)
    pose(hand,coil,-.11,1.56+d*.095,.58)
    pose(elbow,coil,.36,1.03,.39)
    pose(knee,coil,.21,.93,.49)
    pose(foot,coil,.24,.51,.12)
    pose(hand,flare,.84,1.34+.24*d,-.26)
    pose(elbow,flare,.45,1.59+.1*d,-.19)
    pose(foot,flare,.43,.04,-.18*d)
    pose(hand,drop,.51,1.53-d*.6,-.32)
    pose(elbow,drop,.3,1.57-d*.29,-.25)
    pose(foot,drop,.34,.12-d*.12,.25*d)
    pose(foot,land,.49,.04,d*.57)
    pose(knee,land,.4,d>0?.53:.07,d>0?.52:-.14)
    pose(hand,land,d>0?.12:.66,d>0?.036:1.22,d>0?.82:-.25)
    pose(elbow,land,d>0?.31:.41,d>0?.49:1.11,d>0?.6:.04)
    if(d===1){pose(hand,adjust,.29,2.21,.35);pose(elbow,adjust,.5,1.69,.22)}
    pose(hand,gather,.07,1.39+.09*d,.53)
    pose(elbow,gather,.38,1.15,.23)
    pose(hand,cast,.72,1.84+.43*d,.28)
    pose(elbow,cast,.38,1.76+.22*d,.13)
    pose(hand,burst,.62,2.35+.07*d,.05)
    pose(elbow,burst,.39,2.02,.11)
    pose(foot,gather+cast+burst,.36,.04,d*.21)
  }
  r.update()
}

export function openingCamera(lens:PerspectiveCamera,t:number,aspect:number,zoom:number){
  const push=s(t,0,1.52),close=s(t,3.95,4.46)*(1-s(t,4.95,5.44))
  const pull=s(t,8.73,9.5),air=altitude(t)
  const dive=s(t,6.19,6.72)*(1-s(t,6.82,7.35))
  const pressure=s(t,5.31,5.76)*(1-s(t,release,6.12))
  const yaw=-.82*s(t,.45,1.9)+1.43*s(t,1.9,3.36)-.61*s(t,3.36,4.35)
    -.54*s(t,4.98,5.81)+.99*s(t,5.88,6.86)-.45*s(t,6.86,8.76)
  const y=lerp(1.57,1.32,s(t,1.5,3.34))+close*.88+air-.44*dive-.39*s(t,6.1,6.37)*(1-s(t,6.4,impact))+.22*s(t,6.44,impact)*(1-s(t,6.68,7.1))
  const z=lerp(8.4,6.92,push)-close*4.39+s(t,release,6.14)*.92-1.36*pressure-1.52*dive
  lens.position.set(lerp(z*Math.sin(yaw),lens.position.x,pull),
    lerp(y+.14*push-.88*s(t,1.6,2.5)*(1-s(t,3,4))-.83*s(t,release,6.2)+1.09*s(t,6.25,6.68),lens.position.y,pull),
    lerp(z*Math.cos(yaw),lens.position.z,pull))
  lens.lookAt(0,lerp(y,1.57,pull),0)
  return lerp(Math.min(1,aspect*(1.17+.65*close)),zoom,pull)
}

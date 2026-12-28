import {CatmullRomCurve3,MathUtils,Vector3,type PerspectiveCamera} from 'three'
import type {Rig} from './rig'
import type {Motion} from './controller'
import {sites,levels} from './geography'

export const strike=2.2,launch=3.08,hover=8.48,recall=12.45,landing=14.38
const {smoothstep:s,lerp}=MathUtils
const {sin,cos,PI}=Math
export function pulseRadius(t:number){
  const d=Math.max(0,t-strike)
  return d*12+d*d*29
}
export function forge(){
  const path=new CatmullRomCurve3([[0,0,0],[0,4,-16],[-16,8,-21],[-28,18,-47],
    [-25,32,-77],[22,26,-68],[16,18,-45],[0,12,-26]].map(([x,y,z])=>new Vector3(x,y,z)))
  const eye=new Vector3(),aim=new Vector3(),tangent=new Vector3()
  const trail=Array.from({length:129},(_,i)=>path.getPointAt(i/128))
  function travel(t:number){
    return .84*s(t,launch,hover)+.16*s(t,5.32,5.7)
  }
  function cue(m:Motion,t:number){
    const p=m.power
    if(t<.97||t>13.96)return
    const dash=t>=5.32&&t<5.7
    p.active=t<strike?'Power Leap':t<launch?'Reality Pulse':dash?'Air Dash':t<hover||t>12.98?'Cursor Boost':null
    p.time=t<strike?t-.97:t<launch?t-strike:dash?t-5.32:Math.max(0,t-launch)
    p.heading.set(0,-1)
  }
  function pose(r:Rig,t:number){
    const beat=(a:number,b:number,c:number,d:number)=>s(t,a,b)*(1-s(t,c,d))
    const reach=beat(.08,.48,.62,1.11),pull=beat(.56,.94,1,1.21)
    const jump=beat(1.1,1.45,1.72,strike)
    const coil=beat(.67,1.04,1.1,1.32)
    const hit=beat(2.04,strike,2.38,2.96)+beat(14.19,landing,14.48,14.94)
    const arms=beat(8.19,8.93,recall,13.12)
    const fly=beat(launch,3.68,7.88,hover)+beat(12.91,13.34,14,landing)
    const back=s(t,12.96,landing)
    const u=travel(t)
    const pos=r.root.position
    if(t>=launch&&t<landing){
      path.getPointAt(u,pos)
      path.getTangentAt(u,tangent)
      pos.y+=sin(t*2.6)*.24*s(t,7.8,hover)
      pos.z*=1-back
      pos.x+=5*sin(PI*back)
      pos.y=pos.y*(1-back*back)+1.67*sin(back*PI)
    }
    r.root.rotation.y+=-.54*reach+.77*pull+2*PI*s(t,1.15,1.68)+.28*hit+
      PI*s(t,2.8,3.55)+PI*s(t,12.57,13.38)+fly*.5*tangent.x
    r.root.rotation.x=fly*(.94+.29*beat(5.24,5.42,5.62,5.89))
    r.root.rotation.z=fly*(t<hover?.54*tangent.x:.41*cos(back*PI))
    r.head.rotation.y-=.37*beat(0,.24,.47,.82)
    r.head.rotation.x+=.97*hit-.21*arms-.55*fly
    r.pelvis.y-=hit*.49+.34*coil
    r.neck.y-=.43*coil;r.neck.z+=.23*coil
    r.neck.y-=hit*.97;r.neck.z+=hit*.66;r.neck.x+=pull*.26
    for(const {side:d,shoulder,elbow,hand,knee,foot} of r.limbs){
      const set=(v:Vector3,k:number,x:number,y:number,z:number)=>{
        v.set(lerp(v.x,d*x,k),lerp(v.y,y,k),lerp(v.z,z,k))
      }
      shoulder.copy(r.neck).lerp(r.pelvis,.26);shoulder.x+=d*.048
      set(hand,reach,d>0?.76:.47,1.74+d*.17,d>0?.48:-.24)
      set(elbow,reach,.42,1.57,.2)
      set(hand,pull,.54,1.24-d*.41,.35);set(elbow,pull,.43,1.43-d*.22,.12)
      set(hand,jump,.77,1.71-d*.23,d<0?.51:-.23);set(elbow,jump,.38,1.79-d*.15,0)
      set(knee,coil,.31,.46,.36);set(foot,coil,.38,.04,.02)
      set(knee,jump,.48,d>0?1.13:.44,d>0?.46:-.13)
      set(foot,jump,.71,d>0?.68:.06,d>0?.35:-.22)
      set(knee,hit,.57,d>0?.5:.08,d>0?.48:-.17)
      set(foot,hit,1.01,.04,d*.54)
      set(hand,hit,d>0?.01:.55,d>0?.038:.75,d>0?.98:-.21)
      set(elbow,hit,d>0?.13:.64,d>0?.53:1.13,d>0?.79:.04)
      set(hand,fly,.45,1.74+d*.8,.02);set(elbow,fly,.36,1.7+d*.41,-.13)
      set(foot,fly,.21,.16+d*.13,-.27);set(knee,fly,.15,.61+d*.11,.17)
      set(hand,arms,.94,1.89+.1*d,.19);set(elbow,arms,.49,1.69,.11)
      set(foot,arms,.27,.2+d*.12,-.21);set(knee,arms,.2,.64+d*.12,.19+d*.12)
      if(d>0){
        const adjust=beat(2.52,2.8,2.91,3.17)+beat(14.78,15.04,15.19,15.48)
        set(hand,adjust,.29,2.21,.35);set(elbow,adjust,.5,1.69,.22)
      }
    }
    r.update();r.root.updateWorldMatrix(true,true)
  }
  function camera(l:PerspectiveCamera,r:Rig,t:number,aspect:number,zoom:number){
    const enter=s(t,0,.54),exit=s(t,14.25,15.5)
    const impact=s(t,1.83,strike)*(1-s(t,2.42,2.87))
    const leap=s(t,1.06,1.46)*(1-s(t,1.66,2))
    const wide=s(t,2.55,3.93)*(1-s(t,6.53,hover))*(1-.78*s(t,4.11,4.94)*(1-s(t,5.5,6.12)))
    const gates=s(t,7.21,hover)*(1-s(t,13,14.12))
    const dist=7-impact*2.36-1.1*leap+wide*42+gates*9+6*s(t,12.97,13.53)*(1-s(t,13.75,14.41))
    const angle=-.38+impact*.9+leap*.61+wide*.67-.68*s(t,4.1,5.26)+.87*s(t,5.6,7)
    eye.set(dist*sin(angle)*(1-gates),2-impact*1.73-leap*1.3+wide*49+gates*1.5,dist*cos(angle*(1-gates))).add(r.root.position)
    aim.copy(r.root.position);aim.y+=1.35-impact*.62+gates*1.1
    aim.z-=wide*8
    const core=s(t,9.35,10.4)*(1-s(t,11.5,12.52))
    aim.lerp(tangent.set(0,12,-47),core)
    eye.lerp(tangent.set(-20,16,-14),core)
    const pan=s(t,8.1,9.26)-2*s(t,10,11.44)+s(t,12,13.22)
    aim.x-=pan*4.5;aim.y+=gates*2
    const mix=enter*(1-exit)
    l.position.lerp(eye,mix)
    eye.set(0,lerp(1.57,aspect<1?7:7.17,exit),-3*exit)
    l.lookAt(eye.lerp(aim,mix))
    return lerp(zoom,lerp(Math.min(1,aspect*1.34)-.31*wide*Math.min(1,aspect),Math.min(.62,aspect*.44),gates),mix)
  }
  return {cue,pose,camera,trail,travel}
}
export function foundationTime(index:number){
 return strike+(Math.sqrt(144+116*Math.hypot(sites[index].length(),levels[index]))-12)/58
}

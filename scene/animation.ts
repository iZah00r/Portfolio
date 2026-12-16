import {MathUtils} from 'three'
import type {Rig} from './rig'
import type {Motion} from './controller'

const {smoothstep,lerp}=MathUtils
const {sin,cos,PI}=Math
export function animate(rig:Rig,m:Motion,reduced:boolean){
  const t=reduced?0:m.age
  const weight=reduced?0:smoothstep(m.speed,0,1.35)
  const sprint=smoothstep(m.speed,1.8,3.55)
  const breath=sin(t*2.35)*(1-weight)
  const bounce=weight*(.035+.04*sprint)*-cos(m.phase*4*PI)
  const envelope=(time:number)=>smoothstep(time,0,.44)*(1-smoothstep(time,1.08,1.55))
  const releasing=m.release>0 && !reduced
  const adjust=(releasing?m.released:m.action)==='Adjust'
  const gesture=releasing?m.release*envelope(m.releasedTime):m.action?(reduced?1:envelope(m.elapsed)):0
  const tilt=adjust?gesture:0
  rig.root.position.set(m.position.x,0,m.position.y)
  rig.root.rotation.y=m.yaw
  rig.pelvis.y=1.005+bounce
  rig.neck.set(.014*breath,1.885+bounce+.014*breath-.05*tilt,.08*weight+.14*sprint*weight)
  rig.head.rotation.set(-.245+tilt*.08+.025*breath,.03*sin(t*1.05)*(1-weight),-.036+.026*breath+.08*tilt)
  for(const {side:s,shoulder,elbow,hand,knee,foot} of rig.limbs){
    const f=(m.phase+(s===1?.5:0))%1
    const stride=.38+sprint*.21
    // Stance moves backwards at ground speed. Swing clears the floor.
    const reach=(f<.5?1-4*f:-cos((f-.5)*2*PI))*stride*weight
    const lift=f<.5?0:sin((f-.5)*2*PI)*(.22+.23*sprint)*weight
    foot.set(s*(.255-.155*weight),.039+lift,reach)
    knee.set(s*(.136-.054*weight),.53+lift*.57+bounce*.4,.028+reach*.49+lift*.85+.065*weight)
    shoulder.copy(rig.neck).lerp(rig.pelvis,.26)
    const swing=cos(f*2*PI)*weight
    elbow.set(s*(.26-.11*weight),shoulder.y-.302+.06*sprint*weight,shoulder.z-.05-.24*swing)
    hand.set(s*(.34-.17*weight+.012*breath),shoulder.y-.65+.12*swing*swing+.2*sprint*weight,shoulder.z+.016-.5*swing+.18*sprint*weight)
    if(s===1 && gesture){
      const wave=reduced?0:sin(m.elapsed*16)
      elbow.x=lerp(elbow.x,adjust?.49:.52,gesture)
      elbow.y=lerp(elbow.y,adjust?1.68:1.83,gesture)
      elbow.z=lerp(elbow.z,.25,gesture)
      hand.x=lerp(hand.x,adjust?.283:.59+.13*wave,gesture)
      hand.y=lerp(hand.y,adjust?2.15+.025*sin(reduced?0:m.elapsed*10):2.25,gesture)
      hand.z=lerp(hand.z,adjust?.35:.25,gesture)
    }
  }
  rig.update()
}

import {MathUtils} from 'three'
import type {Form} from '../app/model'
import type {Rig} from './rig'
import type {Motion} from './controller'

const {smoothstep,lerp}=MathUtils
const {sin,cos,PI}=Math
export function animate(rig:Rig,m:Motion,reduced:boolean,form:Form='Origin',pointSide=1){
  const t=reduced?0:m.age
  const weight=reduced?0:smoothstep(m.speed,0,1.35)
  const sprint=MathUtils.clamp((m.speed-2.03)/3.17,0,1)
  const breath=(sin(t*1.75)+.24*sin(t*3.5))*(1-weight)
  const bounce=weight*(.035+.04*sprint)*-cos(m.phase*4*PI)
  const envelope=(time:number)=>smoothstep(time,0,.44)*(1-smoothstep(time,1.08,1.55))
  const releasing=m.release>0 && !reduced
  const action=releasing?m.released:m.action
  const adjust=action==='Adjust'
  const gesture=releasing?m.release*envelope(m.releasedTime):m.action?(reduced?1:envelope(m.elapsed)):0
  const tilt=adjust?gesture:0
  const sit=m.seated
  const tuck=reduced?0:Math.min(.41,m.height*.32)+m.hop*.24
  const power=m.power,active=power.active
  const surf=power.surf
  const wind=reduced||!active?0:sin(PI*Math.min(1,power.time/.23))
  const force=reduced?0:Math.max(power.impact,wind,active==='Reality Pulse'?power.arc:0)
  const drive=reduced?0:power.speed/16
  const drop=sit*.78+m.compression+Math.min(.19,tuck*.35)+force*.31+surf*.2
  rig.root.position.set(m.position.x,reduced?0:m.height,m.position.y)
  rig.root.rotation.y=m.yaw
  rig.pelvis.y=1.035+bounce-drop
  rig.neck.set((form==='Creator'?.026:.014)*breath-.16*m.turnLean+.055*weight*sin(m.phase*2*PI)+surf*(.14+MathUtils.clamp(m.bank,-.2,.2)),1.93-drop+bounce+.014*breath-.05*tilt,.1*weight+.27*sprint*weight+.32*force+.21*drive-(m.state==='Stopping'?.28*weight:0))
  rig.head.rotation.set(-.245+tilt*.08+.025*breath,.03*sin(t*1.05)*(1-weight),-.036+.026*breath+.08*tilt)
  for(const {side:s,shoulder,elbow,hand,knee,foot} of rig.limbs){
    const f=(m.phase+(s===1?.5:0))%1
    const stride=.38+sprint*.30
    // Stance moves backwards at ground speed. Swing clears the floor.
    const reach=(f<.5?1-4*f:-cos((f-.5)*2*PI))*stride*weight
    const lift=f<.5?0:sin((f-.5)*2*PI)**2*(.22+.23*sprint)*weight
    foot.set(s*(.255-.155*weight),.039+lift,reach)
    knee.set(s*(.136-.054*weight),.53+lift*.57+bounce*.4,.028+reach*.49+lift*.85+.065*weight)
    foot.y+=tuck
    foot.z+=sit*.60
    knee.y+=sit*.01-m.compression*.48+tuck*.6
    knee.z+=sit*.43+m.compression*1.2+tuck*.75
    shoulder.copy(rig.neck).lerp(rig.pelvis,.26)
    shoulder.x+=s*.048
    const swing=cos(f*2*PI)*weight
    elbow.set(s*(.26-.11*weight),shoulder.y-.302+.06*sprint*weight,shoulder.z-.05-.34*swing)
    hand.set(s*(.34-.17*weight+.012*breath),shoulder.y-.65+.12*swing*swing+.2*sprint*weight,shoulder.z+.016-.59*swing+.18*sprint*weight)
    knee.z+=.25*force
    knee.y-=.12*force
    const flying=Math.min(1,tuck*2.2)
    if(flying){
      knee.z+=s*.29*flying
      foot.z-=.38*flying
      hand.y+=s*.45*flying
      elbow.z-=.24*flying
    }
    if(m.glide&&!surf){
      foot.z-=m.glide*(.31+s*.26);knee.z+=s*.21*m.glide
      hand.x+=s*.26*m.glide;hand.z+=s*.56*m.glide
      elbow.x+=s*.18*m.glide;elbow.z+=s*.24*m.glide
    }
    if(m.summon&&!active&&!reduced&&!weight){
      hand.y+=m.summon*.97;hand.x+=s*.36*m.summon
      elbow.y+=m.summon*.32;elbow.x+=s*.14*m.summon
    }
    if(surf){
      foot.set(s*.27,.041,s*.23)
      knee.set(s*.28,.42,.27+s*.16)
      hand.set(s*.87,shoulder.y-.13+s*.16,0)
      elbow.set(s*.49,shoulder.y-.12,0)
    }else if(active==='Line Swing'&&s===1){
      hand.set(.11,2.67,0);elbow.set(.29,2.18,.08)
    }else if(active==='Reality Pulse'&&s===1){
      hand.y-=force*.71;elbow.y-=force*.36
    }else if(drive||wind){
      hand.z-=drive*.71;elbow.z-=drive*.35
      hand.y+=wind*.83;elbow.y+=wind*.32
    }
    if(s===1 && gesture && (adjust||action==='Wave')){
      const wave=reduced?0:sin(m.elapsed*16)
      elbow.x=lerp(elbow.x,adjust?.49:.52,gesture)
      elbow.y=lerp(elbow.y,adjust?1.68:1.83,gesture)
      elbow.z=lerp(elbow.z,.25,gesture)
      hand.x=lerp(hand.x,adjust?.283:.59+.13*wave,gesture)
      hand.y=lerp(hand.y,adjust?2.20+.025*sin(reduced?0:m.elapsed*10):2.25,gesture)
      hand.z=lerp(hand.z,adjust?.35:.25,gesture)
    }
    if(s===pointSide&&gesture&&action==='Point'){
      elbow.x=lerp(elbow.x,s*.4,gesture)
      elbow.y=lerp(elbow.y,shoulder.y-.06,gesture)
      hand.x=lerp(hand.x,s*.76,gesture)
      hand.y=lerp(hand.y,shoulder.y+.08,gesture)
      hand.z=lerp(hand.z,.12,gesture)
    }
    if(s===1 && gesture && (action==='Reach'||action==='Trace')){
      const reach=.87
      hand.x=lerp(hand.x,.45,gesture)
      hand.y=lerp(hand.y,shoulder.y+.10,gesture)
      hand.z=lerp(hand.z,reach,gesture)
      elbow.x=lerp(elbow.x,.29,gesture)
      elbow.y=lerp(elbow.y,shoulder.y-.10,gesture)
      elbow.z=lerp(elbow.z,reach*.48,gesture)
    }
  }
  const hand=rig.limbs[1].hand
  rig.tip.set(hand.x+.55,hand.y+.15,hand.z+.8)
  rig.trace(hand,rig.tip,action==='Trace'?gesture:0,form==='Creator'?.32:0)
  rig.update()
}

import {MathUtils,Vector2} from 'three'
import type {Motion} from './controller'
import type {Expedition} from './geography'

export const powers=['Cursor Dash','Air Dash','Cursor Boost','Power Leap','Reality Pulse','Cursor Surf','Acrobatic Ascent','Line Swing','Reality Break'] as const
export type Power=typeof powers[number]
const duration=[.46,.38,Infinity,1.23,1.6,Infinity,Infinity,1.56,1.85]
export class Powers{
  active:Power|null=null
  time=0
  cooldown=new Float32Array(9)
  heading=new Vector2()
  start=new Vector2()
  pivot=new Vector2()
  impact=0
  roll=false
  reduced=false
  surf=0
  get u(){return this.active?Math.min(1,this.time/duration[powers.indexOf(this.active)]):0}
  get arc(){return Math.sin(Math.PI*MathUtils.smoothstep(this.u,.13,.88))}
  get swingAngle(){return .91*Math.cos(Math.PI*MathUtils.clamp((this.u-.19)/.62,0,1))}
  get height(){
    return this.reduced?0:this.active==='Power Leap'?this.arc*2.85:this.active==='Line Swing'?(3.33-3.04*Math.cos(this.swingAngle))*MathUtils.smoothstep(this.u,0,.19)*MathUtils.smoothstep(1-this.u,0,.19):0
  }
  get speed(){
    switch(this.active){
      case 'Air Dash':case 'Cursor Dash':return 16*this.arc
      case 'Line Swing':return 0
      case 'Reality Break':return 4.6*Math.sin(Math.PI*MathUtils.smoothstep(this.u,.26,.79))
      default:return 0
    }
  }
  stop(){
    if(this.active)this.cooldown[powers.indexOf(this.active)]=this.active==='Cursor Boost'?.25:.85
    this.active=null;this.time=0
  }
  reason(p:Power,m:Motion,t?:Expedition){
    if(t?.steps.length&&p==='Acrobatic Ascent'&&!this.active)return this.cooldown[6]>0?'Cooling down':''
    if(t&&this.active==='Air Dash'&&p==='Cursor Surf')return this.cooldown[5]>0?'Cooling down':''
    if(this.active&&this.active!=='Cursor Boost'&&this.active!=='Cursor Surf')return 'Finish the current power first'
    if(this.cooldown[powers.indexOf(p)]>0)return 'Cooling down'
    if(t?.steps.length||t?.path.length)return 'Finish travel first'
    if(p==='Air Dash')return t?.free||m.jumpTime>=0&&m.height>0?'':'Jump or fly first'
    if(p==='Cursor Surf')return t?'':'Available in Origin'
    if(p==='Cursor Boost'&&t?.free)return ''
    if(t?.free||m.jumpTime>=0&&m.jumpTime<.70)return 'Land first'
    if(p==='Acrobatic Ascent'&&(!t||!t.map.climbs.some(pair=>pair.includes(t.active))))return 'Start at an ascent island'
    if(p==='Line Swing'&&(!t||t.active<0||m.position.distanceTo(t.map.sites[t.active])>2))return 'Start near an island centre'
    if(p==='Reality Break'&&(t?m.position.distanceTo(t.map.sites[t.current]):m.position.length())>3)return 'Move to the centre'
    return ''
  }
  use(p:Power,m:Motion,t?:Expedition){
    if(this.active===p){
      if(p==='Acrobatic Ascent'&&!t?.steps.length)t?.cancel()
      this.stop();return 'Released'
    }
    const why=this.reason(p,m,t)
    if(why)return why
    if(p==='Cursor Surf'&&!t?.free)t?.fly()
    this.stop()
    if(m.jumpTime>=.70)m.jumpTime=-1
    if(p==='Acrobatic Ascent'){if(!t?.steps.length)t?.climb()}
    else if(!t?.free&&p!=='Cursor Boost'){
      if(t)t.walking=[]
      m.destination=null;m.action=null
    }
    this.roll=p==='Power Leap'&&m.speed>3&&(!t||t.active>=0&&m.position.distanceTo(t.map.sites[t.current])<5)
    this.start.copy(m.position)
    if(t)this.pivot.copy(t.map.sites[t.current])
    this.heading.set(Math.sin(m.yaw),Math.cos(m.yaw))
    if(m.manual.lengthSq())this.heading.copy(m.manual)
    if(t?.free&&Math.hypot(t.input.x,t.input.z))this.heading.set(t.input.x,t.input.z).normalize()
    if(p==='Line Swing'||p==='Reality Break'){
      this.heading.set(0,-1)
      m.speed=0
    }
    this.active=p
    return p
  }
  tick(dt:number,m:Motion,t?:Expedition){
    this.impact=Math.max(0,this.impact-dt*2)
    for(let i=0;i<9;i++)this.cooldown[i]=Math.max(0,this.cooldown[i]-dt)
    this.surf=MathUtils.damp(this.surf,this.active==='Cursor Surf'?1:0,10,dt)
    if(!this.active)return
    this.time+=dt
    if(this.active==='Acrobatic Ascent'&&!t?.steps.length&&t?.walkingTo!==-2||
       this.active==='Cursor Surf'&&!t?.free||this.active==='Reality Pulse'&&m.manual.lengthSq()||
       this.active==='Line Swing'&&m.manual.lengthSq()||this.u>=1){
      if(this.active==='Power Leap'||this.active==='Line Swing')this.impact=1
      this.stop()
    }
  }
}

export class Swarm{
  children=Array.from({length:8},(_,i)=>({parent:i+4,split:0,hold:0}))
  get count(){return 12+this.children.filter(c=>c.split>0).length}
  update(dt:number,demand:number,still:boolean){
    this.children.forEach((child,i)=>{
      child.hold=i<demand?.48:Math.max(0,child.hold-dt)
      const work=child.hold>0
      child.split=still?Number(work):MathUtils.clamp(child.split+dt*(work?1.85:-1.36),0,1)
    })
  }
}

import {Vector2} from 'three'
import type {Gesture} from '../app/model'

import {Powers} from './powers'
const step=1/120
export const homeYaw=.065
export class Motion {
  power=new Powers()
  trick=0
  glide=0
  bank=0
  hop=0
  summon=0
  position=new Vector2()
  destination:Vector2|null=null
  manual=new Vector2()
  direction=new Vector2()
  yaw=homeYaw
  speed=0
  phase=0
  age=0
  idle=0
  action:Gesture|null=null
  elapsed=0
  release=0
  released:Gesture|null=null
  releasedTime=0
  jumpTime=-1
  seated=0
  turnLean=0
  restTime=0
  sitAllowed=true
  private swingHeight=0
  jump(){
    if(this.jumpTime>=0)return
    const swing=this.power.active==='Line Swing'
    this.swingHeight=swing?this.height:0
    this.cancel()
    this.power.stop();this.jumpTime=swing?.12:0
    if(swing){this.direction.set(0,-1);this.speed=3.4}
  }
  get height(){
    const flight=(this.jumpTime-.12)/.58
    return this.power.height+(flight>0 && flight<1 ? 3.25*flight*(1-flight):0)+(flight>=0&&flight<1?this.swingHeight*(1-flight*flight):0)
  }
  get compression(){
    if(this.jumpTime<0)return 0
    if(this.jumpTime<.12)return .10*Math.sin(Math.PI*this.jumpTime/.12)
    if(this.jumpTime>=.70)return .18*Math.sin(Math.PI*(this.jumpTime-.70)/.24)
    return 0
  }
  private accumulator=0
  private turning=false
  private stopping=false
  private dx=new Vector2()
  get state(){
    if(this.jumpTime>=0)return this.jumpTime<.70?'Jumping':'Landing'
    if(this.action==='Sit')return 'Sitting'
    if(this.action) return this.action
    if(this.turning) return 'Turning'
    if(this.stopping) return 'Stopping'
    return this.speed>2.15?'Running':this.speed>0?'Walking':'Idle'
  }
  move(p:Vector2, instant=false){
    if(this.power.active!=='Acrobatic Ascent'&&this.power.active!=='Cursor Boost')this.power.stop()
    this.cancel()
    if(instant) { this.position.copy(p); this.speed=0; this.yaw=homeYaw }
    else this.destination=p.clone()
  }
  cancel(){
    if(this.action){
      this.released=this.action
      this.releasedTime=this.elapsed
      this.release=1
    }
    this.action=null
    this.destination=null
    this.manual.set(0,0)
    this.idle=0
    this.restTime=0
    this.turning=false
  }
  pose(gesture:Gesture){
    if(this.jumpTime>=0)return
    const standUp=gesture==='Sit' && this.action==='Sit'
    this.cancel()
    if(standUp)return
    this.elapsed=0
    this.action=gesture
  }
  advance(dt:number,run=false,reduced=false,ambient=true){
    this.accumulator+=Math.min(dt,.15)
    while(this.accumulator+1e-10>=step){
      this.tick(run,reduced,ambient)
      this.accumulator-=step
    }
  }
  private tick(run:boolean,reduced:boolean,ambient:boolean){
    this.release=reduced?0:Math.max(0,this.release-6*step)
    if(this.jumpTime>=0){
      this.jumpTime+=step
      if(reduced||this.jumpTime>=.94)this.jumpTime=-1
    }
    if(!reduced)this.age+=step
    if(this.manual.lengthSq()){
      if(this.action){
        this.released=this.action
        this.releasedTime=this.elapsed
        this.release=1
      }
      this.destination=null
      this.action=null
    }
    const dir=this.dx.copy(this.manual)
    if(this.destination) dir.subVectors(this.destination,this.position)
    const burst=this.power.active==='Air Dash'&&this.jumpTime<0?0:this.power.speed
    if(burst)dir.copy(this.power.heading)
    const distance=this.destination?dir.length():Infinity
    const active=dir.lengthSq()>1e-12
    if(!active)this.destination=null
    this.idle=active||this.speed||this.action?0:this.idle+step
    this.restTime=active||this.speed||this.jumpTime>=0?0:this.restTime+step
    const sitTarget=this.action==='Sit'?1:0
    this.seated+=(sitTarget-this.seated)*(reduced?1:1-Math.exp(-7*step))
    if(this.action){
      this.elapsed+=step
      if(this.action!=='Sit' && this.elapsed>1.55)this.action=null
    }else if(ambient && !reduced && this.jumpTime<0 && this.sitAllowed && this.restTime>=45)this.pose('Sit')
    else if(ambient && !reduced && this.jumpTime<0 && this.idle>=15){
      const rest=this.restTime
      this.trick=Math.floor(Math.random()*4)
      this.pose(this.trick===0?'Adjust':this.trick===1?'Wave':'Reach')
      this.restTime=rest
    }
    const desired=active?Math.atan2(dir.x,dir.y):homeYaw
    const diff=Math.atan2(Math.sin(desired-this.yaw),Math.cos(desired-this.yaw))
    if(active||this.idle>.28||this.action||reduced)
      this.yaw+=reduced?diff:Math.sign(diff)*Math.min(11*step,Math.abs(diff)*19*step)
    this.turnLean+=((active?Math.sin(diff):0)-this.turnLean)*(1-Math.exp(-10*step))
    this.turning=active && Math.abs(diff)>.4 && !reduced
    if(active) this.direction.copy(dir.normalize())
    const boost=this.power.active==='Cursor Boost'
    const accel=burst?130:boost||this.speed>5?31:run?19:11
    const max=burst||(boost?9:run?5.2:2.03)
    const goal=active?Math.min(max,Math.sqrt(2*accel*distance)):0
    this.speed+=Math.sign(goal-this.speed)*Math.min(accel*step,Math.abs(goal-this.speed))
    if(reduced)this.speed=active?max:0
    this.stopping=!active && this.speed>0
    const travel=Math.min(distance,this.speed*step*(reduced?1:active?Math.max(0,Math.cos(diff)):1))
    this.position.addScaledVector(this.direction,travel)
    this.phase=(this.phase+travel/(1.52+Math.min(1.2,Math.max(0,this.speed-2.03)*1.2/3.17)))%1
    if(this.destination && travel>=distance){
      this.position.copy(this.destination)
      this.destination=null
      this.speed=0
    }
  }
}

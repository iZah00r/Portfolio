import {Vector2} from 'three'
import type {Gesture} from '../app/model'

const step=1/120
export const homeYaw=.065
export class Motion {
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
  private accumulator=0
  private turning=false
  private stopping=false
  private dx=new Vector2()
  get state(){
    if(this.action) return this.action
    if(this.turning) return 'Turning'
    if(this.stopping) return 'Stopping'
    return this.speed>2.15?'Running':this.speed>0?'Walking':'Idle'
  }
  move(p:Vector2, instant=false){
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
    this.turning=false
  }
  pose(gesture:Gesture){
    this.cancel()
    this.elapsed=0
    this.action=gesture
  }
  advance(dt:number,run=false,reduced=false){
    this.accumulator+=Math.min(dt,.15)
    while(this.accumulator+1e-10>=step){
      this.tick(run,reduced)
      this.accumulator-=step
    }
  }
  private tick(run:boolean,reduced:boolean){
    this.release=reduced?0:Math.max(0,this.release-6*step)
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
    const distance=this.destination?dir.length():Infinity
    const active=dir.lengthSq()>1e-12
    if(!active)this.destination=null
    this.idle=active||this.speed||this.action?0:this.idle+step
    if(this.action){
      this.elapsed+=step
      if(this.elapsed>1.55)this.action=null
    }else if(!reduced && this.idle>=9) this.pose('Adjust')
    const desired=active?Math.atan2(dir.x,dir.y):homeYaw
    const diff=Math.atan2(Math.sin(desired-this.yaw),Math.cos(desired-this.yaw))
    if(active||this.idle>.28||this.action||reduced)
      this.yaw+=reduced?diff:Math.sign(diff)*Math.min(7*step,Math.abs(diff)*14*step)
    this.turning=active && Math.abs(diff)>.4 && !reduced
    if(active) this.direction.copy(dir.normalize())
    const accel=run?12:8
    const max=run?3.55:1.8
    const goal=active?Math.min(max,Math.sqrt(2*accel*distance)):0
    this.speed+=Math.sign(goal-this.speed)*Math.min(accel*step,Math.abs(goal-this.speed))
    if(reduced)this.speed=active?max:0
    this.stopping=!active && this.speed>0
    const travel=Math.min(distance,this.speed*step*(reduced?1:active?Math.max(0,Math.cos(diff)):1))
    this.position.addScaledVector(this.direction,travel)
    this.phase=(this.phase+travel/(1.52+Math.max(0,this.speed-1.8)*.48))%1
    if(this.destination && travel>=distance){
      this.position.copy(this.destination)
      this.destination=null
      this.speed=0
    }
  }
}

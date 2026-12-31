import {MathUtils,Vector3,type Camera} from 'three'
import type {Motion} from './controller'
import type {Rig} from './rig'
import type {Expedition} from './geography'

let welcomed=false,variation=0
const smooth=MathUtils.smoothstep
export class Awareness {
  x=0
  y=0
  gazeX=0
  gazeY=0
  pointing=1
  target:Element|null=null
  scout=-1
  survey=0
  contact=new Vector3()
  hand=new Vector3()
  private screen=new Vector3()
  private aim=new Vector3()
  private dwell=0
  private held=0
  private cooldown=0
  private elapsed=0
  private lastVision=false
  private pointer=false
  private blocked=false
  private interrupt=false
  private request=false
  private tapped=false
  private touch=false
  private presenter=''
  private response=0
  private originX=0
  private originY=0
  private cursorAge=0
  readonly trace=Array.from({length:6},()=>new Vector3())
  private samples=0
  private sampleTime=0
  get pathSize(){return this.cursorAge<.54?this.samples:0}
  private previousZoom=1
  private stage=0
  private owner:Motion['action']=null
  private quiet=0
  private delay=0
  event=''
  age=0
  pulse=0
  frame=0
  get available(){return !this.blocked&&!this.event&&this.scout<0&&!this.target}
  present(rig:Rig,id:string,dt:number){
    if(id!==this.presenter){this.presenter=id;this.response=0}
    if(!id)return
    this.response+=dt
    const nod=Math.sin(Math.PI*smooth(this.response,.12,.89))
    rig.head.rotation.x+=.1*nod
    rig.head.rotation.y+=.14*nod
  }
  watch(element:HTMLCanvasElement){
    const group=new AbortController(),opts={signal:group.signal,capture:true}
    const reset=()=>{
      this.x=this.y=this.dwell=this.held=0
      this.target=null;this.pointer=false;this.interrupt=true;this.touch=false;this.samples=0
    }
    const inspect=(event:Event)=>{
      const el=event.target as Element|null
      const target=el?.closest?.('.gate,.world-title,.mm-hit,.destination')??null
      this.blocked=el!==element&&!target
      if(target!==this.target){this.target=target;this.dwell=0;this.scout=-1}
      return el===element
    }
    const move=(event:PointerEvent)=>{
      const canvas=inspect(event)
      this.pointer=canvas&&event.pointerType!=='touch'&&!event.buttons
      if(!this.pointer){this.samples=0;this.x=this.y=this.held=0;if(!this.target)this.interrupt=true;return}
      const rect=element.getBoundingClientRect()
      const x=(event.clientX-rect.left)/rect.width*2-1,y=(event.clientY-rect.top)/rect.height*2-1
      if(Math.hypot(this.x-x,this.y-y)>.013)this.held=0
      this.x=x;this.y=y;this.cursorAge=0
      if(this.event&&this.event!=='contact')this.interrupt=true
    }
    window.addEventListener('pointermove',move,opts)
    window.addEventListener('focusin',inspect,opts)
    window.addEventListener('pointerdown',e=>{
      reset();inspect(e);this.touch=e.target===element&&e.pointerType==='touch'
      this.originX=e.clientX;this.originY=e.clientY
    },opts)
    window.addEventListener('pointerup',e=>{
      if(this.touch&&e.target===element&&Math.hypot(e.clientX-this.originX,e.clientY-this.originY)<7)this.tapped=true
      this.touch=false
    },opts)
    window.addEventListener('keydown',e=>{
      reset();inspect(e)
      if(e.target===element&&!e.repeat&&e.key.toLowerCase()==='h'&&!e.altKey&&!e.ctrlKey&&!e.metaKey)this.request=true
    },opts)
    window.addEventListener('blur',reset,opts)
    document.addEventListener('pointerleave',reset,opts)
    document.addEventListener('visibilitychange',reset,opts)
    return ()=>group.abort()
  }

  update(m:Motion,dt:number,enabled:boolean,vision:boolean,rig?:Rig,camera?:Camera,trip?:Expedition){
    const changed=this.lastVision!==vision,zoom=trip?.zoom??1
    const zoomed=zoom!==this.previousZoom
    this.previousZoom=zoom;this.lastVision=vision
    this.elapsed+=dt;this.cursorAge+=dt
    if(this.cursorAge>.54)this.samples=0
    const idle=!m.destination&&!m.manual.lengthSq()&&!m.speed&&m.jumpTime<0
    const allow=enabled&&idle&&!this.blocked
    let requested=this.request
    if(this.tapped&&rig&&camera){
      const p=this.screen.copy(rig.limbs[1].hand).applyMatrix4(rig.root.matrixWorld).project(camera)
      requested=Math.hypot((p.x+1)*innerWidth/2-this.originX,(1-p.y)*innerHeight/2-this.originY)<42
    }
    this.request=this.tapped=false
    if(!allow||this.interrupt||zoomed){
      if(this.owner&&m.action===this.owner&&!m.destination&&!m.manual.lengthSq())m.cancel()
      this.samples=0;this.owner=null;this.event='';this.stage=this.quiet=this.held=this.dwell=0;this.scout=-1
      this.interrupt=false
    }
    const blend=enabled?1-Math.exp(-dt*6):1
    let x=this.x,y=this.y
    if(allow&&rig&&camera&&this.pointer){
      rig.root.updateWorldMatrix(true,false)
      this.hand.copy(rig.limbs[1].hand).applyMatrix4(rig.root.matrixWorld)
      const p=this.screen.copy(this.hand).project(camera)
      const near=Math.hypot((p.x-x)*innerWidth,(p.y+y)*innerHeight)<76&&Math.abs(p.z)<1
      this.held=near?this.held+dt:0
      if(!this.event)this.contact.set(x,-y,p.z).unproject(camera)
      if(!this.event&&this.cursorAge<.09&&this.elapsed-this.sampleTime>.056){
        for(let i=5;i>0;i--)this.trace[i].copy(this.trace[i-1])
        this.trace[0].copy(this.contact);this.samples=Math.min(6,this.samples+1);this.sampleTime=this.elapsed
      }
      rig.head.getWorldPosition(p).project(camera)
      x=MathUtils.clamp((x-p.x)*2,-1,1);y=MathUtils.clamp((y+p.y)*2,-1,1)
    }
    this.gazeX+=((allow?x:0)-this.gazeX)*blend
    this.gazeY+=((allow?y:0)-this.gazeY)*blend
    this.age+=dt
    if(this.age>2.4){this.event='';if(!m.action)this.owner=null}
    this.pulse=this.event?Math.sin(Math.PI*smooth(this.age,.22,1.25)):0
    this.frame+=((this.event==='contact'||this.event==='play'||this.event==='experiment'?this.pulse:0)-this.frame)*blend
    if(!allow){this.frame=0;return}
    this.quiet+=dt
    if(this.pointer&&this.cursorAge<.15){this.stage=0;this.quiet=0}
    if(this.target&&trip&&this.target.isConnected){
      this.dwell+=dt
      const el=this.target
      if(this.dwell>=.5&&this.dwell-dt<.5){
        const j=Number(el.getAttribute('data-scout')??'-1')
        if(trip.map.sites[j]){this.scout=j;this.survey=0;this.pointing=trip.map.sites[j].x<m.position.x?-1:1}
      }
    }
    if(this.scout>=0&&(this.survey+=dt)>2.6)this.scout=-1
    if(m.state!=='Idle'||this.elapsed<this.cooldown)return
    const begin=(event:string,gesture:NonNullable<Motion['action']>)=>{
      const rest=m.restTime
      this.event=event;this.age=0;this.owner=gesture
      m.pose(gesture);m.restTime=rest
      this.cooldown=this.elapsed+(event==='contact'?9:4)
    }
    if(this.held>.58||requested){
      if(requested&&rig)this.contact.copy(rig.limbs[1].hand).applyMatrix4(rig.root.matrixWorld).addScalar(.12)
      this.held=-10;begin('contact','Reach')
    }else if(changed||zoomed)begin('focus','Adjust')
    else if(this.scout>=0&&this.survey<.25)begin('survey','Point')
    else if(!welcomed&&this.quiet>=7){
      welcomed=true;begin('welcome','Wave')
    }else if(this.stage===0&&this.quiet>13+this.delay){
      this.stage++;begin('focus','Adjust')
    }else if(this.stage===1&&this.quiet>27+this.delay){
      this.stage++;this.delay=(++variation*7)%11;begin(variation%2?'play':'balance','Reach')
    }else if(this.stage===2&&this.quiet>49+this.delay){
      this.stage++;begin('experiment','Reach')
    }else if(this.stage===3&&this.quiet>85+this.delay){
      this.stage++;begin('rest',m.sitAllowed?'Sit':'Wave')
    }
  }

  pose(rig:Rig,trip?:Expedition){
    const f=this.pulse*(trip?.framework?.74:trip?.creative?1.18:1)
    rig.head.rotation.z+=this.gazeX*.08+f*(this.event==='play'?-.21:.09)
    rig.head.rotation.x+=.12*Math.sin(Math.PI*smooth(this.age,1.18,1.8))*Number(!!this.event)
    if(this.event==='contact'&&f){
      const arm=rig.limbs[1]
      const local=rig.root.worldToLocal(this.aim.copy(this.contact))
      local.sub(arm.shoulder).clampLength(0,.94).add(arm.shoulder)
      arm.hand.lerp(local,f);arm.elbow.lerp(local,.34*f);arm.update()
    }
    if(this.event==='play')rig.root.rotation.z+=.095*f
    if(this.pointer&&!this.event)rig.root.rotation.z-=this.gazeX*.038
    if(this.event==='welcome')rig.root.rotation.x-=.09*f
    if(this.event==='experiment')rig.root.rotation.x+=.12*f
    if(this.event==='balance')rig.head.rotation.z-=.17*f
    rig.root.updateWorldMatrix(true,false)
    this.hand.copy(rig.limbs[1].hand).applyMatrix4(rig.root.matrixWorld)
  }
}

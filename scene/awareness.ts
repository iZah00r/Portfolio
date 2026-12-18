import type {Motion} from './controller'

export class Awareness {
  x=0
  y=0
  gazeX=0
  gazeY=0
  pointing=1
  target:Element|null=null
  private dwell=0
  private cooldown=0
  private waveAt=7
  private lastVision=false
  private elapsed=0

  watch(element:HTMLCanvasElement){
    const move=(event:PointerEvent)=>{
      if(event.pointerType==='touch')return
      const rect=element.getBoundingClientRect()
      this.x=(event.clientX-rect.left)/rect.width*2-1
      this.y=(event.clientY-rect.top)/rect.height*2-1
      const target=event.target instanceof Element?event.target.closest('.gate'):null
      if(target!==this.target)this.dwell=0
      this.target=target
    }
    const reset=()=>{this.x=this.y=this.dwell=0;this.target=null}
    window.addEventListener('pointermove',move)
    window.addEventListener('blur',reset)
    document.addEventListener('pointerleave',reset)
    return ()=>{
      window.removeEventListener('pointermove',move)
      window.removeEventListener('blur',reset)
      document.removeEventListener('pointerleave',reset)
    }
  }

  update(m:Motion,dt:number,enabled:boolean,vision:boolean){
    const changed=this.lastVision!==vision
    this.lastVision=vision
    const idle=enabled&&!m.destination&&!m.manual.lengthSq()&&m.state==='Idle'
    const blend=enabled?1-Math.exp(-dt*5):1
    this.gazeX+=((idle?this.x:0)-this.gazeX)*blend
    this.gazeY+=((idle?this.y:0)-this.gazeY)*blend
    if(!enabled){
      if(m.action&&['Point','Wave','Adjust','Sit'].includes(m.action))m.cancel()
      this.dwell=0
      return
    }
    this.elapsed+=dt
    this.dwell=idle&&this.target?.matches(':hover')?this.dwell+dt:0
    if(!idle||this.elapsed<this.cooldown)return
    const rest=m.restTime
    if(changed)m.pose('Adjust')
    else if(this.dwell>.48&&m.idle>.5){
      this.pointing=this.x<0?-1:1
      m.pose('Point')
      this.dwell=0
      this.target=null
    }else if(m.idle>3&&this.elapsed>=this.waveAt){
      m.pose('Wave')
      this.waveAt=this.elapsed+38
    }else return
    m.restTime=rest
    this.cooldown=this.elapsed+6
  }
}

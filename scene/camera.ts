import {PerspectiveCamera,Vector2} from 'three'
import type {Motion} from './controller'

export function landmarks(width:number,height:number){
  const aspect=width/height
  const narrow=aspect<.86
  const span=Math.min(5.6,aspect*(narrow?2.94:2.17))
  const depth=narrow?-2.45:-.85
  return {
    scale:Math.min(1.08,aspect*(narrow?.99:.72)),
    points:[new Vector2(-span,depth),new Vector2(span,depth)]
  }
}
export class Follow {
  focus=new Vector2()
  update(camera:PerspectiveCamera,m:Motion,w:number,h:number,dt:number,still:boolean){
    const narrow=w/h<.86
    const k=still?1:1-Math.exp(-6*dt)
    const lead=still?0:m.speed*.095
    this.focus.x+=(m.position.x+lead*m.direction.x-this.focus.x)*k
    this.focus.y+=(m.position.y+lead*m.direction.y-this.focus.y)*k
    const distance=narrow?14.6:12.1
    const y=narrow?1.66:1.57
    camera.position.set(this.focus.x,y+distance*.42,this.focus.y+distance*.9075)
    camera.lookAt(this.focus.x,y,this.focus.y)
    camera.updateMatrixWorld()
  }
}

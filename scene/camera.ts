import {PerspectiveCamera,Vector2} from 'three'
import type {Motion} from './controller'

export function landmarks(width:number,height:number){
  const aspect=width/height, scale=Math.min(1,aspect/.95)
  const span=Math.min(4.7,aspect*2.05+.64,aspect*3.1)
  return {
    scale:Math.max(.52,scale),
    points:[new Vector2(-span*.88,1.25),new Vector2(span,-2.45),new Vector2(span*.72,height<700?1.15:1.87)]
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
    const y=narrow?1.44:1.2
    camera.position.set(this.focus.x,y+distance*.42,this.focus.y+distance*.9075)
    camera.lookAt(this.focus.x,y,this.focus.y)
    camera.updateMatrixWorld()
  }
}

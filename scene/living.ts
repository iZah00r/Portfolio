import {MathUtils,Vector2,type BufferGeometry,Float32BufferAttribute} from 'three'
import type {Motion} from './controller'

export class Universe {
  phase=(performance.now()*.00024)%1
  strength=0
  travel=0
  origin=new Vector2()
  quiet=true
  low=false
  private moving=false
  private event=''
  private time=2
  private distance=0

  update(m:Motion,dt:number,event:string,quiet:boolean,low:boolean){
    this.quiet=quiet
    this.low=low
    const moving=m.speed>.01
    this.distance+=m.speed*dt
    this.time+=dt
    if(this.event!==event||this.moving!==moving||this.distance>2.1){
      this.origin.copy(m.position)
      this.distance=0
      this.time=0
    }
    this.event=event
    this.moving=moving
    if(quiet){
      this.time=2
      this.strength=this.travel=0
      return
    }
    this.phase=(performance.now()*.00024)%1
    this.travel+=(Math.min(1,m.speed/2)-this.travel)*(1-Math.exp(-6*dt))
    this.strength=Math.max(0,1-this.time/1.25)
  }

  along(index:number){
    return this.quiet?.5:(this.phase+index*.17)%1
  }

  response(point:Vector2){
    if(this.quiet)return 0
    const offset=this.time-this.origin.distanceTo(point)*.095
    if(offset<=0||offset>=.62)return 0
    return Math.sin(offset*Math.PI/.62)*(this.low?.45:1)
  }
}

// Map each existing line segment to one stroke of a binary zone identifier.
export function binaryTarget(shape:BufferGeometry,index:number){
  const positions=shape.getAttribute('position')
  const vertices=new Float32Array(positions.count*3)
  const segments:number[][]=[]
  const bits=(index+1).toString(2).padStart(3,'0')
  for(let i=0;i<3;i++){
    const x=(i-1)*.6
    if(bits[i]==='1')segments.push([x,-.45,x,.45],[x-.14,.3,x,.45])
    else{
      for(const sign of [-1,1]){
        segments.push([x+.2*sign,-.45,x+.2*sign,.45],[x-.2,sign*.45,x+.2,sign*.45])
      }
    }
  }
  for(let i=0;i<positions.count/2;i++){
    const [a,b,c,d]=segments[i%segments.length]
    vertices.set([a,b,0,c,d,0],i*6)
  }
  shape.morphAttributes.position=[new Float32BufferAttribute(vertices,3)]
  return shape
}

export function matter(progress:number){
  return MathUtils.smoothstep(progress,.08,.4)*(1-MathUtils.smoothstep(progress,.62,.94))
}

import {Vector2} from 'three'

export function studiosLayout(width:number,height:number,engineering=false){
  const aspect=width/height
  const narrow=aspect<.86
  const span=Math.min(5.6,aspect*(narrow?2.88:2.74))
  // Leave a clear label row between sculptures on portrait tablets.
  const scale=Math.min(narrow?.57:.84,aspect*(narrow?1.04:.67))
  const back=narrow?-6.7:-5.2,front=narrow?1.32:1.03
  const top=span*(narrow?1.09:.63),near=span*(narrow?.77:.46)
  const layout=engineering?
    [[-top*1.16,back],[0,narrow?-10.6:-7.6],[top*1.16,back],[span,-1.7],[near,front],[-near,front],[-span,-1.7]]:
    [[-top,back],[top,back],[span,-1.82],[near,front],[-near,front],[-span,-1.82]]
  const points=layout.map(([x,z])=>new Vector2(x,z))
  const stops=points.map(p=>new Vector2(p.x-Math.sign(p.x||1)*1.72*scale,p.y+.45*scale))
  return {points,scale,stops}
}

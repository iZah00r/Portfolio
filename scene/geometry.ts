import * as T from 'three'
import type {Form} from '../app/model'

export const radius=.31, frameRadius=.126
// Axial scaling affects the shaft only. Shared hemispherical ends stay round.
export function geometry() {
  const ink=new T.MeshStandardMaterial({color:0x141414,roughness:1})
  const white=new T.MeshBasicMaterial({toneMapped:false,color:0xf9f9f6})
  const outline=new T.MeshBasicMaterial({color:0x121212,side:T.BackSide})
  const lens=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.09,depthWrite:false})
  const joint=ink.clone()
  const accent=ink.clone()
  const rim=ink.clone()
  const tint=new T.Color()
  function vision(amount:number){
    rim.color.copy(ink.color).lerp(tint,amount)
    lens.color.set(0xffffff).lerp(tint,amount)
    lens.opacity=.09+.22*amount
  }
  function setForm(form:Form){
    const engineer=form==='Engineer'
    tint.set(engineer?0x22d3ee:0x6548f5)
    ink.color.set(engineer?0xf4f4f5:0x181818)
    joint.color.set(engineer?0x83d6de:0x181818)
    white.color.set(engineer?0x18181b:0xf9f9f6)
    outline.color.set(engineer?0xf4f4f5:0x121212)
    accent.color.set(form==='Creator'?0x6548f5:engineer?0x22d3ee:0x262626)
  }
  const shaft=new T.CylinderGeometry(1,1,1,12,1,true)
  const ball=new T.SphereGeometry(1,12,8)
  const sphere=new T.SphereGeometry(1,36,24)
  const ring=new T.TorusGeometry(frameRadius,.0115,8,48)
  const glass=new T.CircleGeometry(frameRadius,48)
  function segment(parent:T.Object3D,r=.029,material=ink) {
    const tube=new T.Mesh(shaft,material)
    const start=new T.Mesh(ball,material===accent?accent:joint), end=new T.Mesh(ball,material===accent?accent:joint)
    start.scale.setScalar(r)
    end.scale.setScalar(r)
    parent.add(tube,start,end)
    const axis=new T.Vector3(0,1,0), delta=new T.Vector3()
    return (a:T.Vector3,b:T.Vector3)=>{
      start.position.copy(a)
      end.position.copy(b)
      tube.position.lerpVectors(a,b,.5)
      delta.subVectors(b,a)
      tube.scale.set(r,delta.length(),r)
      if(delta.lengthSq()>0) tube.quaternion.setFromUnitVectors(axis,delta.normalize())
    }
  }
  function head(){
    const pivot=new T.Group()
    const face=new T.Mesh(sphere,white),edge=new T.Mesh(sphere,outline)
    face.scale.setScalar(radius)
    edge.scale.setScalar(radius+.034)
    pivot.add(face,edge)
    for(const side of [-1,1]){
      const frame=new T.Mesh(ring,rim)
      frame.name='Circular frame'
      frame.position.set(side*.149,-.012,.351)
      frame.add(new T.Mesh(glass,lens))
      pivot.add(frame)
      segment(pivot,.012)(new T.Vector3(side*.27,-.012,.351),new T.Vector3(side*.33,-.009,.04))
    }
    segment(pivot,.012)(new T.Vector3(-.03,0,.351),new T.Vector3(.03,0,.351))
    return pivot
  }
  return {segment,head,setForm,accent,vision}
}
export function disposeTree(group:T.Object3D){
  const resources=new Set<T.Material|T.BufferGeometry>()
  group.traverse(o=>{
    if(o instanceof T.Mesh || o instanceof T.Line){
      resources.add(o.geometry)
      for(const m of [o.material].flat()) resources.add(m)
    }
  })
  resources.forEach(r=>r.dispose())
}

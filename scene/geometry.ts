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
  let graphite=false
  const platinum=new T.Color(0xe7ebf2),slate=new T.Color(0x242932)
  const base=[ink,joint,white,outline].map(m=>m.color.clone())
  function vision(amount:number,reflection=0,mix=0){
    ink.color.lerpColors(base[0],platinum,mix)
    joint.color.lerpColors(base[1],platinum,mix)
    white.color.lerpColors(base[2],slate,mix)
    outline.color.lerpColors(base[3],platinum,mix)
    ink.roughness=1-.48*mix
    rim.color.copy(graphite?outline.color:ink.color).lerp(tint,amount)
    lens.color.set(0xffffff).lerp(tint,Math.max(amount,.48*reflection))
    lens.opacity=.09+.22*amount+.13*reflection
  }
  function setForm(form:Form,framework=false){
    graphite=framework&&form==="Engineer"
    const engineer=form==='Engineer'
    tint.set(engineer?0x22d3ee:0x6548f5)
    ink.color.set(graphite?0x0a111a:engineer?0xf4f4f5:0x181818)
    joint.color.set(graphite?0x101822:engineer?0x83d6de:0x181818)
    white.color.set(engineer?0x18181b:0xf9f9f6)
    outline.color.set(engineer?0xf4f4f5:0x121212)
    base[0].copy(ink.color);base[1].copy(joint.color);base[2].copy(white.color);base[3].copy(outline.color)
    accent.color.set(form==='Creator'?0x6548f5:engineer?0x22d3ee:0x262626)
  }
  const shaft=new T.CylinderGeometry(1,1,1,12,1,true)
  const ball=new T.SphereGeometry(1,12,8)
  const sphere=new T.SphereGeometry(1,36,24)
  const ring=new T.TorusGeometry(frameRadius,.0115,8,48)
  const glass=new T.CircleGeometry(frameRadius,48)
  // Each independently animated group submits two draws, preserving the original meshes.
  function segments(parent:T.Group,count:number,material=ink){
    const tubes=new T.InstancedMesh(shaft,material,count)
    const ends=new T.InstancedMesh(ball,material===accent?accent:joint,count*2)
    // A pose can extend beyond the bounds computed for the first frame.
    tubes.frustumCulled=ends.frustumCulled=false
    parent.add(tubes,ends)
    const axis=new T.Vector3(0,1,0), delta=new T.Vector3()
    const pose=new T.Object3D()
    let next=0
    return (r=.029)=>{
      const index=next++
      return (a:T.Vector3,b:T.Vector3)=>{
        pose.quaternion.identity()
        pose.scale.setScalar(r)
        pose.position.copy(a)
        pose.updateMatrix()
        ends.setMatrixAt(index*2,pose.matrix)
        pose.matrix.setPosition(b)
        ends.setMatrixAt(index*2+1,pose.matrix)
        pose.position.lerpVectors(a,b,.5)
        delta.subVectors(b,a)
        pose.scale.y=delta.length()
        if(pose.scale.y>0)pose.quaternion.setFromUnitVectors(axis,delta.normalize())
        pose.updateMatrix()
        tubes.setMatrixAt(index,pose.matrix)
        tubes.instanceMatrix.needsUpdate=ends.instanceMatrix.needsUpdate=true
      }
    }
  }
  function head(){
    const pivot=new T.Group()
    const face=new T.Mesh(sphere,white),edge=new T.Mesh(sphere,outline)
    face.scale.setScalar(radius)
    edge.scale.setScalar(radius+.034)
    pivot.add(face,edge)
    const segment=segments(pivot,3)
    for(const side of [-1,1]){
      const frame=new T.Mesh(ring,rim)
      frame.name='Circular frame'
      frame.position.set(side*.149,-.012,.351)
      frame.add(new T.Mesh(glass,lens))
      pivot.add(frame)
      segment(.012)(new T.Vector3(side*.27,-.012,.351),new T.Vector3(side*.33,-.009,.04))
    }
    segment(.012)(new T.Vector3(-.03,0,.351),new T.Vector3(.03,0,.351))
    return pivot
  }
  return {segments,head,setForm,accent,vision}
}
export function disposeTree(group:T.Object3D){
  const resources=new Set<T.Material|T.BufferGeometry>()
  group.traverse(o=>{
    if(o instanceof T.InstancedMesh)o.dispose()
    if(o instanceof T.Mesh || o instanceof T.Line){
      resources.add(o.geometry)
      for(const m of [o.material].flat()) resources.add(m)
    }
  })
  resources.forEach(r=>r.dispose())
}

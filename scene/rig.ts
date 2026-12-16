import {Group, Vector3 as V} from 'three'
import {geometry} from './geometry'

export function makeRig(){
  const root=new Group(), parts=geometry()
  const head=parts.head()
  root.add(head)
  const spine=parts.segment(root,.038)
  const pelvis=new V(0,1.01,0), neck=new V(0,1.88,0)
  const limbs=[-1,1].map(side=>{
    const shoulder=new V(0,1.66,0), elbow=new V(side*.29,1.39,-.035), hand=new V(side*.37,1.08,.035)
    const knee=new V(side*.15,.53,.025),foot=new V(side*.25,.04,0)
    const upper=parts.segment(root),lower=parts.segment(root),thigh=parts.segment(root,.036),shin=parts.segment(root,.036)
    return {side,shoulder,elbow,hand,knee,foot,update(){
      upper(shoulder,elbow);lower(elbow,hand);thigh(pelvis,knee);shin(knee,foot)
    }}
  })
  function update(){
    spine(pelvis,neck)
    limbs.forEach(l=>l.update())
    head.position.copy(neck)
    head.position.y+=.279
  }
  update()
  root.rotation.y=.28
  head.rotation.x=-.22
  return {root,head,limbs,pelvis,neck,update}
}
export type Rig=ReturnType<typeof makeRig>

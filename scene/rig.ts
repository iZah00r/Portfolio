import {Group, Vector3 as V} from 'three'
import {geometry} from './geometry'

export function strokePoint(k:V,from:V,to:V,u:number,curve:number){
  k.lerpVectors(from,to,u)
  k.y+=Math.sin(Math.PI*u)*curve
  return k
}

export function makeRig(){
  const root=new Group(), parts=geometry()
  const head=parts.head()
  root.add(head)
  const segment=parts.segments(root,9)
  const spine=segment(.038)
  const pelvis=new V(0,1.01,0), neck=new V(0,1.88,0)
  const limbs=[-1,1].map(side=>{
    const shoulder=new V(0,1.66,0), elbow=new V(side*.29,1.39,-.035), hand=new V(side*.37,1.08,.035)
    const knee=new V(side*.15,.53,.025),foot=new V(side*.25,.04,0)
    const upper=segment(),lower=segment(),thigh=segment(.036),shin=segment(.036)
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
  // One connected stroke, shared by drawing, pointing and connecting.
  const line=new Group()
  root.add(line)
  const stroke=parts.segments(line,4,parts.accent)
  const strokes=Array.from({length:4},()=>stroke(.012))
  const knots=Array.from({length:5},()=>new V())
  function trace(from:V,to:V,amount:number,curve:number){
    line.userData.amount=amount
    line.visible=amount>.001
    if(!line.visible)return
    knots.forEach((k,i)=>{
      const u=i/4*amount
      strokePoint(k,from,to,u,curve)
      if(i)strokes[i-1](knots[i-1],k)
    })
  }
  line.visible=false
  update()
  root.rotation.y=.28
  head.rotation.x=-.22
  return {root,head,limbs,pelvis,neck,update,trace,vision:parts.vision,setForm:parts.setForm,line,tip:new V()}
}
export type Rig=ReturnType<typeof makeRig>

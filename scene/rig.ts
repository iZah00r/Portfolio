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
  const end=new V()
  function draw(segment:(a:V,b:V)=>void,a:V,b:V,u:number){
    if(u<=0)segment(end.set(0,-1000,0),end)
    else segment(a,u>=1?b:end.lerpVectors(a,b,u))
  }
  const pelvis=new V(0,1.01,0), neck=new V(0,1.88,0)
  const limbs=[-1,1].map(side=>{
    const shoulder=new V(0,1.66,0), elbow=new V(side*.29,1.39,-.035), hand=new V(side*.37,1.08,.035)
    const knee=new V(side*.15,.53,.025),foot=new V(side*.25,.04,0)
    const upper=segment(),lower=segment(),thigh=segment(.036),shin=segment(.036)
    return {side,shoulder,elbow,hand,knee,foot,update(t=10){
      if(t>=5){upper(shoulder,elbow);lower(elbow,hand);thigh(pelvis,knee);shin(knee,foot);return}
      const delay=side===1?.07:0
      draw(upper,shoulder,elbow,(t-3.04-delay)/.26)
      draw(lower,elbow,hand,side>0?(t-4.17)/.24:(t-3.3)/.28)
      draw(thigh,pelvis,knee,(t-3.17-delay)/.24)
      draw(shin,knee,foot,(t-3.41-delay)/.25)
    }}
  })
  function update(t=10){
    if(t<5)draw(spine,neck,pelvis,(t-2.84)/.37)
    else spine(pelvis,neck)
    limbs.forEach(l=>l.update(t))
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

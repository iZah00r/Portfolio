import {inspection} from './inspection'
import {assembly} from './assembly'
import {instruments,bridge,buildTime,pace,visitor} from '../foundation/construction'
import * as T from 'three'
import {useEffect,useState,type RefObject} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import type {SceneProps} from '../app/model'
import type {Rig} from './rig'
import type {Motion} from './controller'
import {frameRadius,radius,disposeTree} from './geometry'

const clamp01=(v:number)=>Math.max(0,Math.min(1,v))
const {sin,cos,PI}=Math, tau=2*PI
const {smoothstep:ease,lerp}=T.MathUtils
const V=T.Vector3
type Props=Pick<SceneProps,'opening'|'zone'|'display'|'options'> & {
  pointing:{pointing:number},motion:Motion,rig:Rig,points:T.Vector2[],scale:number,progress:RefObject<number>,
  platform:RefObject<T.Group|null>,labels:(HTMLButtonElement|null)[]
}
// Tip is always the local origin. Equal sample counts allow continuous tool changes.
const pointer=[0,0, 8,7, 5,7, 7,11, 5,12, 3,8, 1,11, 0,0]
const creative=[
 [0,0, 1,6, 7,10, 10,7, 6,1, 0,0, 5,5, 6,4],
 [0,0, 9,0, 9,9, 0,9, 0,0, 2,2, 7,2, 7,7],
 [-3,0, 3,0, 0,0, 0,11, -4,11, 4,11, 4,9, 4,11],
 [0,0, 4,0, 4,4, 0,4, 0,0, 9,9, 7,9, 9,7],
 [0,0, 1,4, 4,5, 10,12, 11,11, 5,3, 4,1, 0,0],
 [0,0, 0,10, 3,7, 7,11, 10,8, 6,4, 10,4, 0,0]]
const technical=[
 [0,0, 0,8, 3,5, 8,10, 10,8, 5,3, 8,0, 0,0],
 [0,0, 7,0, 7,7, 0,7, 0,0, 3,3, 10,3, 7,0],
 [0,0, 6,5, 0,10, 6,5, 0,0, 5,0, 11,0, 5,0],
 [0,0, 5,0, 5,8, 10,8, 10,11, 7,11, 7,8, 10,8],
 [0,0, 5,5, 0,10, 5,5, 5,0, 10,5, 5,10, 5,5],
 [0,0, 0,6, 0,-6, 0,0, -6,0, 6,0, 0,0, 0,3]]
const graphite=new T.Color(0x242329),violet=new T.Color(0x6548f5),cyan=new T.Color(0x22d3ee)
const paper=new T.Color(0xf8f7f4)
function batch(fill=false){
  const geo=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(12288),3).setUsage(T.DynamicDrawUsage)
  const rgb=new T.BufferAttribute(new Float32Array(12288),3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',pos).setAttribute('color',rgb)
  const obj=fill?new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})):
    new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true}))
  obj.frustumCulled=false
  let n=0
  return {obj,put(p:T.Vector3,c:T.Color){
    pos.setXYZ(n,p.x,p.y,p.z);rgb.setXYZ(n++,c.r,c.g,c.b)
  },flush(){
    geo.setDrawRange(0,n)
    obj.visible=n>0
    if(n)for(const a of [pos,rgb]){a.clearUpdateRanges();a.addUpdateRange(0,n*3);a.needsUpdate=true}
    n=0
  }}
}

// Only numeric pose data crosses a client route change. GPU objects stay scene-owned.
let handoff:{time:number,angle:number,form:number,offsets:T.Vector3[]}|undefined
function create(){
  const build=assembly(),inspect=inspection()
  const projected=new V(),face=new V()
  const followers=new Map<number,number>()
  const root=new T.Group(), lines=batch(),fill=batch(true)
  const dot=new T.Mesh(new T.SphereGeometry(.036,16,12),new T.MeshBasicMaterial({color:graphite}))
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=96
  const ctx=canvas.getContext('2d')!
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  const caption=new T.Mesh(new T.PlaneGeometry(1,.125),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
  root.add(lines.obj,fill.obj,dot,caption)
  const baseEnd=new V(),prev=new V(),p=new V(),q=new V(),base=new V(),tip=new V(),orbit=new V(),a=new V(),b=new V()
  const tools=instruments.map(({id})=>({id,pos:new V(),last:new V(),launch:new V(),ink:new T.Color(),angle:0,phase:'orbit',blend:0,work:0,ready:false}))
  let assembling=false,entry=false
  let started=false,form=0
  const center=new V()
  let lastText='',clock=0,angle=0,command='',since=0,scroll=0,nav:T.Vector2|null=null,travel=0
  let target=-1,vision=false,visionAt=-10,constructed=false
  function line(x:T.Vector3,y:T.Vector3,c=graphite){lines.put(x,c);lines.put(y,c)}
  function birth(r:Rig,t:number){
    dot.visible=t<2.2
    if(!dot.visible)return
    dot.scale.setScalar(1+.15*sin(12*t))
    r.root.updateWorldMatrix(true,true)
    const f=ease(t,.5,1.2)
    const curve=(u:number)=>p.set(-1.05*(1-u)+.33*sin(tau*u),1.57+.24*sin(PI*u)+u*(r.head.position.y-radius-1.57),.5*sin(PI*u))
    prev.copy(curve(0))
    for(let i=1;i<=36;i++){
      curve(i*f/36)
      if(t<1.2||i/36>ease(t,1.2,1.55))line(prev,p)
      prev.copy(p)
    }
    dot.position.copy(prev)
    if(t<1.2)return
    function circle(x:number,y:number,z:number,size:number,u:number){
      for(let j=0;j<=48;j++){
        const k=tau*j*u/48
        p.set(x+size*sin(k),y-size*cos(k),z).applyMatrix4(r.head.matrixWorld)
        if(j)line(prev,p)
        prev.copy(p)
      }
      if(u>0)dot.position.copy(p)
    }
    circle(0,0,0,radius+.016,ease(t,1.2,1.46))
    function limb(x:T.Vector3,y:T.Vector3,start:number,d=.105){
      if(t<start)return
      a.copy(x).applyMatrix4(r.root.matrixWorld)
      b.lerpVectors(x,y,ease(t,start,start+d)).applyMatrix4(r.root.matrixWorld)
      line(a,b);dot.position.copy(b)
    }
    limb(r.neck,r.pelvis,1.46,.17)
    for(const l of r.limbs){
      limb(r.limbs[0].shoulder,r.limbs[1].shoulder,1.57,.04);limb(l.shoulder,l.elbow,1.58);limb(l.elbow,l.hand,1.685)
      limb(r.pelvis,l.knee,1.77);limb(l.knee,l.foot,1.875)
    }
    if(t>=1.98){
      for(const side of [-1,1])circle(side*.149,-.012,.351,frameRadius,ease(t,1.98,2.18))
      line(a.set(-.03,0,.351).applyMatrix4(r.head.matrixWorld),b.set(.03,0,.351).applyMatrix4(r.head.matrixWorld))
    }
  }
  // Draw an open polyline through the exact fractional endpoint.
  function path(coords:number[],u:number,parent:T.Object3D|null,c:T.Color){
    const count=coords.length/3-1
    tip.fromArray(coords)
    if(parent)tip.applyMatrix4(parent.matrixWorld)
    for(let j=0;j<count&&j<count*u;j++){
      prev.copy(tip)
      p.fromArray(coords,3*j+3)
      if(parent)p.applyMatrix4(parent.matrixWorld)
      tip.lerp(p,Math.min(1,count*u-j))
      line(prev,tip,c)
    }
  }
  function write(text:string,u:number,width:number,night:boolean){
    const part=text.slice(0,Math.floor(text.length*u))
    if(lastText!==part){
      lastText=part
      ctx.clearRect(0,0,768,96)
      ctx.font='600 64px monospace'
      ctx.fillStyle=night?'#22d3ee':'#242329'
      ctx.fillText(part,0,70)
      texture.needsUpdate=true
    }
    const size=width*768/(Math.max(1,text.length)*38.54)
    caption.visible=true
    caption.scale.setScalar(size)
    caption.position.copy(base)
    caption.position.x+=(size-width)/2
    tip.copy(base);tip.x+=width*(u-.5)
  }
  function portal(group:T.Object3D,i:number,u:number){
    const [rim,,sculpture]=group.children
    const contour=sculpture.children[0] as T.LineSegments
    const geo=contour.geometry,attr=geo.getAttribute('position')
    if(i===0){
      // Draw one full contour, then pass across homologous vertices of the remaining layers.
      const stride=attr.count/24
      const head=u<.5?Math.floor(u*2*stride/2)*2:stride+2*Math.floor((u-.5)*(attr.count-stride))
      geo.setDrawRange(0,head)
      tip.fromBufferAttribute(attr,Math.max(0,head-1))
      if(head<attr.count)tip.fromBufferAttribute(attr,head)
      tip.applyMatrix4(contour.matrixWorld)
    }else if(i===1){
      const k=Math.floor(80*u)
      ;(rim as T.Mesh).geometry.setDrawRange(0,k*6)
      tip.set(.89*cos(tau*k/80),.89*sin(tau*k/80),0).applyMatrix4(rim.matrixWorld)
    }else{
      prev.set(0,0,0).applyMatrix4(sculpture.matrixWorld)
      for(let n=1;n<=4;n++){
        const node=sculpture.children[n]
        node.visible=u*4>=n
        p.setFromMatrixPosition(node.matrixWorld)
        if(u*4>=n-1){
          tip.lerpVectors(prev,p,Math.min(1,u*4-n+1))
          if(u<1)line(prev,tip,graphite)
        }
        prev.copy(p)
      }
    }
  }
  function frame(props:Props,camera:T.Camera,dt:number,compact:boolean){
    const {motion:m,options:o,zone,display,rig,opening,points,labels,scale}=props
    const floor=props.platform.current!
    if(document.hidden)return
    if(o.paused&&!display)dt=0
    const still=o.reduced,night=o.form==='Engineer',cheap=compact||o.quality==='Low'
    const elapsed=still?9:buildTime(opening,!!zone)
    const t=zone?9:elapsed
    if(opening!==null)entry=true
    const drawing=t<6.45||zone&&(!entry&&clock<.25||elapsed<1.86)
    const unfoldingScene=display&&!display.lab&&props.progress.current<.98
    bridge.frame?.(opening!==null,still?0:o.paused&&!display?6:drawing||unfoldingScene||!started?0:6)
    const main=night?cyan:zone?violet:graphite
    const h=Math.min(dt,.08)
    if(!started){
      if(handoff&&!still&&performance.now()-handoff.time<1800&&t>=7.5){
        angle=handoff.angle;form=handoff.form
        for(const tool of tools){
          tool.pos.copy(handoff.offsets[tool.id])
          tool.ready=true
          tool.blend=Number(form<0)
        }
      }
      handoff=undefined
      started=true
    }
    center.set(m.position.x,0,m.position.y)
    const goal=night?-1:zone?1:0
    form=still?goal:lerp(form,goal,1-Math.exp(-h*4))
    clock+=h
    angle+=still?0:h*(m.idle>8?.062:.29)*(1-.72*m.seated)
    caption.visible=false
    birth(rig,t)
    const uniforms=(floor.getObjectByName('paper') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>).material.uniforms
    uniforms.build.value=3*ease(t,3.24,4.41)+98*ease(t,4.41,4.58)
    if(m.destination!==nav){nav=m.destination;travel=0}
    travel=still?1:Math.min(1,travel+h*1.65)
    uniforms.trace.value=ease(travel,.29,.96)
    const view=display&&!display.lab?root.parent?.getObjectByName('presentation'):null
    const copy=view?document.querySelector('.unfold-copy'):null
    const scrollTop=copy?.scrollTop??0
    if(!!o.vision!==vision){vision=!!o.vision;visionAt=clock}
    let nearest=-1,distance=Infinity
    for(let j=0;j<points.length;j++){
      const d=m.position.distanceToSquared(points[j])
      if(d<distance){nearest=j;distance=d}
    }
    const active=zone?.active??-1
    const pointing=m.action==='Point'
    const hover=pointing?labels.findIndex(label=>label?.matches(':hover')):-1
    const indicated=hover>=0?hover:points.findIndex(pt=>Math.sign(pt.x)===props.pointing.pointing)
    const next=active>=0?active:pointing?indicated:distance<2.55?nearest:-1
    const cue=view?'show'+display!.step+display!.technical+vision:nav&&next<0?'move':
      next>=0?'zone'+next+zone?.finished[next]:vision?'inspect':''
    if(cue!==command||Math.abs(scrollTop-scroll)>110){
      command=cue;since=clock;target=next;scroll=scrollTop
      for(const tool of tools)tool.launch.copy(tool.pos)
    }
    const age=(clock-since)*pace
    const visionAge=(clock-visionAt)*pace
    const unfolding=props.progress.current
    const exhibition=view&&display
    const title=exhibition?copy?.querySelector('h2')?.textContent??'':''
    if(view)view.updateWorldMatrix(true,true)
    if(!zone&&(t<6.6||!constructed)||zone&&elapsed<2.15)floor.updateWorldMatrix(true,true)
    if(zone){
      if(elapsed>=2.15||display){
        if(assembling){
          build.finish()
          for(let j=0;j<points.length;j++){
            floor.getObjectByName('route'+j)!.visible=true
            floor.getObjectByName('marker'+j)!.visible=true
          }
          assembling=false
        }
      }else{
        assembling=true
        uniforms.build.value=1.42*ease(elapsed,0,.34)+18*ease(elapsed,.34,1.1)
      }
    }
    if(view&&display?.fusion){
      const track=view.children[0]
      const lanes=track.children[4] as T.LineSegments
      const ribs=track.children[5] as T.LineSegments
      const f=still?1:unfolding
      lanes.geometry.setDrawRange(0,2*Math.floor(192*f))
      ribs.geometry.setDrawRange(0,2*Math.floor(17*f))
      for(let n=0;n<3;n++)track.children[n].visible=f>=.15+.35*n
    }
    const reveal=display?.closing?unfolding:Math.min(unfolding,ease(age,.19,.83))
    if(view&&!display?.fusion){
      const object=view.children[0]
      if(display?.technical){
        const wire=object?.children[0] as T.LineSegments
        for(const child of object.children){
          if(child instanceof T.Mesh&&child.position.y===-.85){
            if(child.geometry.parameters.width===2.5){
              child.scale.x=unfolding
              child.position.x=1.25*(unfolding-1)
            }else child.visible=unfolding>=.5+child.position.x*.38
          }
        }
        if(wire?.isLineSegments)wire.geometry.setDrawRange(0,still?Infinity:2*Math.floor(wire.geometry.attributes.position.count*unfolding/2))
      }else if(object){
        for(let j=0;j<3;j++){
          const layer=object.children[j]
          const extent=still?1:ease(unfolding,j*.13,.72+j*.13)
          layer.scale.x=extent
          layer.position.x+=extent-1
          layer.updateWorldMatrix(false,false)
        }
      }
    }
    const recent=performance.now()-visitor.moved
    const interactive=!still&&opening===null&&!o.paused&&!display&&!nav&&!m.speed&&(!m.action||m.action==='Point')
    inspect.update(floor,camera,labels,!!zone,interactive&&visionAge>=1.76)
    const attention=interactive?1-ease(recent,430,1520):0
    if(!attention)followers.clear()
    if(attention&&followers.size===0){
      const distance=(i:number)=>Math.hypot(instruments[i].x-visitor.x,instruments[i].y-visitor.y)
      for(const {id} of [...instruments].sort((a,b)=>distance(a.id)-distance(b.id))){
        if(!instruments[id].busy&&!instruments[id].working)followers.set(id,followers.size)
        if(followers.size>=3)break
      }
    }
    rig.head.getWorldPosition(face).project(camera)
    const fx=(face.x+1)*innerWidth/2,fy=(1-face.y)*innerHeight/2
    for(const tool of tools){
      const i=tool.id,side=i%2?1:-1
      const phi=i*tau/6+angle+.08*sin(angle*2+i)
      const run=ease(m.speed,1,3.6)
      const radius=(compact?.84:1.03)+.08*sin(i*4+angle)+.11*run
      const x=radius*cos(phi),z=radius*sin(phi)*.97
      const behind=(.15+.18*run)*(1+i%3)
      orbit.set(m.position.x+lerp(x,side*(.64+.18*(i%3)),run*.65)-m.direction.x*behind*run,
        1.05+.09*sin(phi*2+i*.31)+.075*sin(angle*3+i)+m.height-.49*m.seated,
        m.position.y+z-m.direction.y*behind*run)
      // Reserve the projected head area even on the far half of the orbit.
      orbit.y=Math.min(orbit.y,1.62+(orbit.z-m.position.y)*.46+m.height-.6*m.seated)
      if(compact){
        // Three different depths on each side leave a central corridor on narrow screens.
        orbit.x=m.position.x+side*(.67+.105*cos(phi))-.10*run*m.direction.x
        orbit.y=.72+.37*Math.floor(i/2)+.07*sin(phi)+m.height-.43*m.seated
        orbit.z=m.position.y+.17*sin(phi)-.08*run*m.direction.y
      }
      if(still)orbit.set(m.position.x+side*(.66+.1*(i%3)),.62+.37*Math.floor(i/2)-.34*m.seated,m.position.y+.06*(i%3))
      const fusion=!!display?.fusion
      const tech=fusion?(i>=3):night
      const accent=(fusion?tech:form<0)?cyan:violet
      const mix=Math.abs(form)
      const blend=still?1:1-Math.exp(-h*12)
      tool.blend+=((tech?1:0)-tool.blend)*blend
      tool.ink.copy(night?paper:graphite).lerp(accent,mix*(i%3===0?.98:.74))
      if(fusion&&!night&&tech)tool.ink.set(0x087e99)
      let w=0,u=0
      tip.copy(orbit)
      if(!zone&&(t<6.6||!constructed)){
        const code=i>=3,j=i%3,key=Number(code)
        const gate=floor.getObjectByName('portal'+key)!
        const road=floor.getObjectByName('road'+key) as T.Mesh<T.TubeGeometry>
        const amount=ease(t,3.26,4.38)
        const k=Math.floor(amount*64)
        road.geometry.setDrawRange(0,k*30)
        floor.getObjectByName('pulse'+key)!.visible=amount===1
        if(t>=4.5&&j===1){
          const disk=gate.children[1]
          disk.position.x=disk.position.z=0
          disk.scale.setScalar(1)
        }
        const phase=ease(t,4.67,5.77)
        portal(gate,j,phase)
        if(t<4.5){
          const end=baseEnd.copy(tip)
          w=ease(t,3,3.26);u=amount
          if(i===0||i===3)road.geometry.parameters.path.getPointAt(k/64,tip)
          if(i===1)tip.set(-3*u*cos(PI*u),.024,3*u*sin(PI*u))
          if(i===2){
            base.set(0,2.95,0)
            if(w>0)write('O R I G I N',u,1.74,false)
          }
          if(i===4||i===5){
            const dest=points[i-4]
            tip.set(dest.x*u,.025,dest.y*u)
            tip.z+=(i===4?1:-1)*sin(PI*u)*.82
            const landing=floor.getObjectByName("portal"+(i-4))!
            const disk=landing.children[1] as T.Mesh
            const lift=ease(t,3.35,4.38)
            disk.position.x=(tip.x-dest.x)/scale
            disk.position.z=(tip.z-dest.y)/scale
            disk.scale.setScalar(lift)
            if(u>0&&u<1)line(a.set(tip.x,.018,tip.z-.11),b.set(tip.x,.018,tip.z+.11),i===4?violet:cyan)
          }
          tip.lerp(end,ease(t,4.38,4.5))
        }else{
          w=1-ease(t,5.86,6.5);u=phase
          tool.ink.lerp(code?cyan:violet,.7*w)
        }
      }
      if(!still&&t>=6.6){
        if(view&&exhibition){
          const k=display.closing?unfolding:ease(age,0,.2)
          w=k*(1-ease(age,1.08,1.62))
          if(display.closing)w=ease(1-unfolding,0,.35)*ease(unfolding,0,.34)
          u=reveal
          const c=tool.ink
          if(w>0){
            const y=.54,mat=view.matrixWorld
            if(fusion&&i!==2&&i!==5){
              const track=view.children[0]
              const wire=track.children[4] as T.LineSegments
              const attr=wire.geometry.attributes.position
              const offset=i===0?0:(i%3)*128
              const n=i===0?Math.max(0,wire.geometry.drawRange.count-2):Math.floor((i<3?u:1-u)*63)*2
              tip.fromBufferAttribute(attr,offset+n).applyMatrix4(track.matrixWorld)
              prev.fromBufferAttribute(attr,offset+n+1).applyMatrix4(track.matrixWorld)
              line(prev,tip,c)
            }else if(i===0)path([-1,-y,0,-.7,-.65,0,.68,-.65,0,1,-y,0],u,view,c)
            else if(i===1){
              const wire=view.children[0]?.children[0] as T.LineSegments
              if(display.technical&&!fusion&&wire?.isLineSegments){
                tip.fromBufferAttribute(wire.geometry.attributes.position,Math.max(0,wire.geometry.drawRange.count-1)).applyMatrix4(wire.matrixWorld)
              }else path([-1,-y,.1,-1,y,.1,1,y,.1,1,-y,.1,-1,-y,.1],u,view,c)
            }
            else if(i===2){
              base.set(0,.78,0).applyMatrix4(mat)
              write(title.slice(0,18),u,view.scale.x*.91,night)
            }
            else if(i===3)path([-.9,-.612,.47,0,-.612,.47,.9,-.612,.47],display.technical?unfolding:u,view,c)
            else if(i===4||i===5){
              if(!display.technical&&!fusion){
                const layer=view.children[0].children[i===4?1:2]
                tip.set(1,i===4?.5:-.5,.015).applyMatrix4(layer.matrixWorld)
              }else tip.set((i===4?-1:1)*u,i===4?y:-y,.13).applyMatrix4(mat)
              line(a.set(-.05,0,0).add(tip),b.set(.05,0,0).add(tip),c)
              line(a.set(0,-.05,0).add(tip),b.set(0,.05,0).add(tip),c)
            }
          }
        }else if(nav&&i===0){
          u=uniforms.trace.value
          w=ease(travel,0,.29)
          tip.set(lerp(m.position.x,nav.x,u),.035,lerp(m.position.y,nav.y,u))
        }else if(!display&&visionAge<1.76&&i<points.length){
          const road=floor.getObjectByName((zone?'route':'road')+i) as T.Mesh<T.TubeGeometry>
          const curve=zone?road.userData.curve:road.geometry.parameters.path
          u=ease(visionAge,.27,1.24)
          if(!vision)u=1-u
          w=ease(visionAge,0,.27)*(1-ease(visionAge,1.31,1.76))
          curve.getPoint(u,tip)
          tip.y+=.055
          if(w===1){
            for(let s=0;s<10;s++){
              curve.getPoint(s*u/10,a);a.y+=.055
              curve.getPoint((s+1)*u/10,b);b.y+=.055
              line(a,b,tool.ink)
            }
          }
          if(w>.95)line(a.copy(tip).addScalar(-.055),b.copy(tip).addScalar(.055),main)
        }else if(!display&&zone&&elapsed<2.15){
          const trace=(x:T.Vector3,y:T.Vector3)=>line(x,y,tool.ink)
          const core=floor.getObjectByName('core')!
          const coreTime=ease(elapsed,.1,.39)
          if(i===0)build.outline(core,coreTime,tip,trace)
          if(elapsed<.39&&i!==0){
            const k=i*tau/6
            tip.set(cos(k)*coreTime*1.42,.025,sin(k)*coreTime*1.42)
          }
          w=ease(elapsed,0,.1)*(1-ease(elapsed,1.81,2.14))
          for(let j=i;j<points.length;j+=6){
            // The seventh station borrows the first tool after Render finishes.
            const split=i===0&&points.length===7
            const start=j===6?1.07:.39
            const end=split&&j===0?1.07:1.81
            const f=clamp01((elapsed-start)/(end-start))
            const route=floor.getObjectByName('route'+j)!
            const baseGroup=floor.getObjectByName('base'+j)!
            const curve=route.userData.curve
            const road=ease(f,0,.4)
            route.visible=road===1
            floor.getObjectByName('marker'+j)!.visible=road===1
            const amount=ease(f,.4,1)
            build.outline(baseGroup,amount,baseEnd,trace)
            if(elapsed<start||split&&j===0&&elapsed>=end)continue
            u=f
            if(road<1){
              curve.getPoint(road,tip)
              for(let s=0;s<24;s++){
                curve.getPoint(s*road/24,a);curve.getPoint((s+1)*road/24,b)
                trace(a,b)
              }
            }else tip.copy(baseEnd)
          }
        }else if(!display&&target>=0&&age<1.68&&(!nav||i!==0)){
          const station=floor.getObjectByName('station'+target)
          const dest=points[target]
          u=ease(age,.32,1.13)
          w=ease(age,0,.32)*(1-ease(age,1.17,1.68))
          const sy=zone?1.12:1.32
          base.set(dest.x,sy*scale,dest.y)
          if(station)station.getWorldPosition(base)
          if(i===4&&station){
            tip.set(2*u-1,.18*sin(PI*u),.36).applyMatrix4(station.matrixWorld)
            if(w===1)line(a.copy(tip).addScaledVector(camera.up,-.19),b.copy(tip).addScaledVector(camera.up,.19),tool.ink)
          }else if(i===2){
            const text=labels[target]?.lastElementChild?.textContent?.replace(/^\d+/,'').slice(0,17)
            base.y+=1.1*scale
            if(text)write(text,u,scale,night)
          }else{
            const k=tau*(u+i)/5
            tip.set(cos(k),sin(k),.05)
            if(night)tip.divideScalar(Math.max(Math.abs(tip.x),Math.abs(tip.y)))
            tip.multiplyScalar(scale*.93).add(base)
            if(w===1)line(a.copy(tip).addScalar(-.043),b.copy(tip).addScalar(.043),tool.ink)
          }
        }
      }
      const probing=interactive&&(!w||pointing)?inspect.trace(i,tip,tool.ink,line):0
      if(probing)w=probing
      const follow=!w&&followers.has(i)&&!instruments[i].busy?attention:0
      if(follow){
        const theta=(followers.get(i)??0)*tau/3+.28*sin(angle+i)
        const radius=42+9*(i%3)
        let x=visitor.x+radius*cos(theta),y=visitor.y+radius*sin(theta)
        if(tech){x=Math.round(x/8)*8;y=Math.round(y/8)*8}
        const depth=projected.copy(orbit).project(camera).z
        projected.set(x*2/innerWidth-1,1-y*2/innerHeight,depth).unproject(camera)
        orbit.lerp(projected,follow)
      }
      const awaken=ease(t,2.2+i*.032,2.96)
      tool.last.copy(tool.pos)
      const phase=w===0?'orbit':w===1?u>=1?'complete':'construct':tool.work>w?'return':w<.35?'deploy':'approach'
      const exact=phase==='construct'||phase==='complete'
      if(t<3)orbit.lerp(a.set(0,1.51,0),1-awaken)
      if(!tool.ready||still||exact||t<3||(!zone&&t>=7.5&&!constructed)){
        tool.pos.copy(w?tip:orbit)
        if(!tool.ready||still||(!zone&&t>=7.5&&!constructed))tool.last.copy(tool.pos)
      }
      else if(w>0){
        const from=tool.phase!=='orbit'&&age<.34&&t>6.6&&elapsed>=1.55&&!nav?tool.launch:orbit
        tool.pos.lerpVectors(from,tip,w)
        if(!tech)tool.pos.y+=.22*sin(w*PI)
        else tool.pos.x=lerp(orbit.x,tip.x,ease(w,0,.78))
      }else tool.pos.lerp(orbit,1-Math.exp(-h*(follow?5.6+.58*i:8)))
      tool.ready=true
      tool.phase=phase;tool.work=w
      const slot=instruments[i]
      p.copy(tool.pos).project(camera)
      slot.working=w>0
      slot.x=(p.x+1)*innerWidth/2;slot.y=(1-p.y)*innerHeight/2
      if(!awaken||slot.busy)continue
      if(recent<1800&&Math.hypot(slot.x-visitor.x,slot.y-visitor.y)<22||
        !w&&attention&&Math.hypot(slot.x-fx,slot.y-fy)<innerHeight*.065)continue
      const speed=tool.pos.distanceTo(tool.last)
      if(!cheap&&!still&&speed>h*2&&speed<1.3){
        a.lerpVectors(tool.pos,tool.last,Math.min(.83,(.13+run*.09)/speed))
        line(a,tool.pos,tool.ink)
      }
      const bearing=Math.atan2(visitor.y-slot.y,visitor.x-slot.x)+Math.PI*.75
      tool.angle+=((follow?Math.atan2(sin(bearing),cos(bearing))*follow:tech?0:sin(phi)*.27)-(.24*w+PI*ease(.4-tool.pos.y,0,.25))-tool.angle)*blend
      const rot=tool.angle,cs=cos(rot),sn=sin(rot),size=(compact?.015:.016)*(1+.16*w)*(1-.42*w*Number(!!view))
      const shape=lerp(.07+.93*w,1,mix)
      for(let j=0;j<16;j+=2){
        const x=lerp(pointer[j],lerp(creative[i][j],technical[i][j],tool.blend),shape)*awaken
        const y=lerp(pointer[j+1],lerp(creative[i][j+1],technical[i][j+1],tool.blend),shape)
        p.set((x*cs-y*sn)*size,-(x*sn+y*cs)*size*awaken,0).applyQuaternion(camera.quaternion).add(tool.pos)
        if(j){
          line(q,p,tool.ink)
          if(j>=4&&shape<.65){
            fill.put(tool.pos,tool.ink);fill.put(q,tool.ink);fill.put(p,tool.ink)
          }
        }
        q.copy(p)
      }
    }
    constructed=t>=6.6
    lines.flush();fill.flush()
  }
  return {root,frame,dispose(){
    if(started)handoff={time:performance.now(),angle,form,offsets:tools.map(tool=>tool.pos.clone().sub(center).clampLength(0,1.8))}
    build.finish();texture.dispose();disposeTree(root)
  }}
}

export function Genesis(props:Props){
  const [controller]=useState(create)
  const invalidate=useThree(state=>state.invalidate)
  useEffect(()=>{
    bridge.scene=true;bridge.wake=invalidate
    return ()=>{bridge.scene=false;bridge.wake=undefined;controller.dispose()}
  },[controller,invalidate])
  useFrame(({camera,size},dt)=>controller.frame(props,camera,dt,size.width<760))
  return <primitive object={controller.root}/>
}

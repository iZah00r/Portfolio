import {call,divide} from './awakening'
import {field} from './field'
import {inspection} from './inspection'
import {assembly} from './assembly'
import {Swarm} from './powers'
import {pulseRadius,recall,strike,launch,landing,type forge} from './forge'
import {spans} from './geography'
import {Network} from './sentience'
import type {Awareness} from './awareness'
import {sonic} from '../foundation/sound'
import {genesisDuration,instruments,bridge,buildTime,pace,visitor} from '../foundation/construction'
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
type Props=Pick<SceneProps,'corridor'|'expedition'|'opening'|'zone'|'display'|'options'> & {
  director:ReturnType<typeof forge>
  pointing:Awareness,motion:Motion,rig:Rig,points:T.Vector2[],scale:number,progress:RefObject<number>,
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
  return {obj,night:0,put(p:T.Vector3,c:T.Color){
    pos.setXYZ(n,p.x,p.y,p.z)
    const f=this.night
    if(f&&Math.max(c.r,c.g,c.b)<.112)rgb.setXYZ(n++,lerp(c.r,.79,f),lerp(c.g,.84,f),lerp(c.b,.92,f))
    else rgb.setXYZ(n++,c.r,c.g,c.b)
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
  const axis=new V(0,0,1)
  const nearby=field()
  const swarm=new Swarm(),network=new Network()
  const extra=Array.from({length:8},()=>({working:false,busy:false,x:0,y:0}))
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
  const tools=Array.from({length:20},(_,id)=>({id})).map(({id})=>({id,pos:new V(),last:new V(),launch:new V(),ink:new T.Color(),angle:0,phase:'orbit',blend:0,work:0,ready:false}))
  let assembling=false,entry=false
  let started=false,form=0
  const center=new V()
  let lastText='',clock=0,angle=0,command='',since=0,scroll=0,nav:T.Vector2|null=null,travel=0
  let target=-1,vision=false,visionAt=-10,constructed=false
  function line(x:T.Vector3,y:T.Vector3,c=graphite){lines.put(x,c);lines.put(y,c)}
  const matter=new T.Color(0x087e99)
  const echo=Array.from({length:3},()=>({time:-1,points:Array.from({length:10},()=>new V())}))
  let lastEcho=-1
  const nibs=Array.from({length:3},()=>new V())
  const guideInk=new T.Color(0xbdb7c7)
  function birth(r:Rig,t:number,compact:boolean,ft:number){
    dot.visible=t>1.84&&t<2.48
    if(t>=divide&&ft<0||ft>2.94)return
    if(t<2.36)for(const nib of nibs)nib.set(0,1.57,0)
    r.root.updateWorldMatrix(true,true)
    dot.position.set(0,1.57,0)
    if(t>=1.9&&t<2.62){
      const f=ease(t,1.91,2.61),size=compact?2:3.68
      for(const side of [-1,1])for(let j=0;j<10;j++){
        const c=side<0?violet:matter
        for(let k=0;k<=30;k++){
          const u=k/30*(1-f*f),x=size*u
          const bend=side<0?.37*sin(7*u+t*4+j*.31)*sin(PI*u):0
          p.set(x*side,1.57+u*(j-4.5)*.39+bend,.27*sin(j)*u)
          if(k){
            line(prev,p,c)
            a.copy(prev);a.y+=u*.10*sin(j+u*4)
            b.copy(p);b.y+=u*.10*sin(j+u*4)
            if(j%3===1){
              fill.put(prev,c);fill.put(a,guideInk);fill.put(p,c)
              fill.put(p,c);fill.put(a,guideInk);fill.put(b,c)
            }
          }
          prev.copy(p)
        }
        if(side>0&&j%2){
          a.copy(p).multiplyScalar(.75);a.y+=.48;b.copy(a);b.y+=.105;line(a,b,c)
          if(j%4===1){q.copy(b);q.x+=.065;line(b,q,c);b.copy(q);b.y-=.105;line(q,b,c);line(b,a,c)}
        }
      }
    }
    if(t<2.36)return
    const world=r.root.matrixWorld
    for(let i=0;i<3;i++)nibs[i].set(i===0?-.81:.87,i===1?1.52:2.31,i===2?-.14:.16).applyMatrix4(world)
    function arc(i:number,x:number,y:number,z:number,size:number,u:number,c:T.Color){
      const tip=nibs[i]
      for(let j=0;j<=64;j++){
        const k=tau*u*j/64
        p.set(x+size*sin(k),y-size*cos(k),z).applyMatrix4(r.head.matrixWorld)
        if(j)line(tip,p,c)
        tip.copy(p)
      }
    }
    if(t<2.84)arc(0,0,0,0,radius+.016,ease(t,2.36,2.84),graphite)
    if(t<4.67){
      const trace=(i:number,x:T.Vector3,y:T.Vector3,start:number,len:number)=>{
        if(t<start||t>start+len)return
        nibs[i].lerpVectors(x,y,(t-start)/len).applyMatrix4(world)
      }
      trace(0,r.neck,r.pelvis,2.84,.37)
      for(const l of r.limbs){
        const i=l.side>0?1:0,lag=i*.07
        trace(i,l.shoulder,l.elbow,3.04+lag,.26)
        if(!i)trace(0,l.elbow,l.hand,3.3,.28)
        trace(i?1:2,r.pelvis,l.knee,3.17+lag,.24)
        trace(i?1:2,l.knee,l.foot,3.41+lag,.25)
      }
      const w=ease(t,2.52,2.97)*(1-ease(t,4.13,4.46))
      for(let j=0;j<2;j++){
        a.set(-1.38*w,1.86+j*.41,0);b.set(1.38*w,a.y,0);line(a,b,guideInk)
        a.set((j-.5)*1.16,1.82-w,0);b.copy(a);b.y+=2*w;line(a,b,guideInk)
      }
      if(t>3.28&&t<4.42){
        const arm=r.limbs[1]
        a.copy(arm.elbow).applyMatrix4(world);b.copy(r.tip).applyMatrix4(world)
        for(let j=0;j<14;j+=2)line(p.lerpVectors(a,b,j/14),q.lerpVectors(a,b,(j+1)/14),guideInk)
        for(const i of [1,2]){
          nibs[i].set(i===1?1.16:1.32,i===1?2.24:1.21,.15).applyMatrix4(world)
          line(nibs[i],i===1?a:b,i===1?violet:matter)
        }
      }
    }
    if(t>=4.89&&t<5.66){
      const progress=ease(t,4.97,5.4)
      for(let j=0;j<2;j++){
        const d=j*2-1
        if(t<5.4)arc(j,d*.149,-.117,.581,frameRadius,progress,j?matter:violet)
        const fly=ease(t,5.4,5.66)
        nibs[j].x+=d*fly;nibs[j].y+=.35*fly
      }
      if(t>5.29&&t<5.76){
        const u=ease(t,5.29,5.51),v=ease(t,5.35,5.76)
        a.set(-.03,-.11+.11*v,.581-.23*v);b.copy(a);b.x+=.06*u
        line(a.applyMatrix4(r.head.matrixWorld),b.applyMatrix4(r.head.matrixWorld))
      }
    }
    if(t>5.67&&t<6.42){
      nibs[1].set(1.46,1.18,-.48);nibs[2].set(-1.48,2.67,-.26)
      const near=ease(t,5.67,6.12)*(1-ease(t,6.22,6.42))
      nibs[0].set(1.38,2.91,.4).lerp(r.limbs[1].hand,near*.93).applyMatrix4(world)
    }
    if(t<5||ft>=0&&ft<2.9){
      const weight=t<5?ease(t,2.7,3.34):1-ease(ft,2.32,2.9)
      for(let j=-6;j<=6;j++){
        a.set(j*.74,0,1);b.set(j*1.76,0,1-6*weight);line(a,b,guideInk)
        if(j>=0){a.set(-5*weight,0,.6-j*.72);b.copy(a);b.x*=-1;line(a,b,guideInk)}
      }
    }
    const action=t<5?ease(t,4.14,4.36)*(1-ease(t,4.65,4.92)):ft<0?ease(t,6.32,6.58)*(1-ease(t,6.68,7.05)):ease(ft,1.1,1.45)*(1-ease(ft,2.1,2.25))
    if(action>0){
      for(let j=0;j<22;j++){
        const k=j*2.4,d=1.21+.28*sin(j*7)
        a.set(d*cos(k)*1.62,r.root.position.y+1.34+d*sin(k),-.13)
        b.copy(a);b.x+=action*cos(k)*2;b.y+=action*sin(k)
        line(a,b,j%4?guideInk:j%8?violet:matter)
      }
      for(const frame of echo){
        if(t-frame.time<=0||t-frame.time>.115)continue
        for(let j=0;j<10;j+=5)for(let n=0;n<4;n++)line(frame.points[j+n],frame.points[j+n+1],guideInk)
      }
      if(t-lastEcho>.043){
        const frame=echo.shift()!;echo.push(frame);frame.time=lastEcho=t
        r.limbs.forEach((l,j)=>[l.hand,l.elbow,l.shoulder,r.pelvis,l.knee].forEach((v,n)=>frame.points[j*5+n].copy(v).applyMatrix4(world)))
      }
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
    lines.night=fill.night=props.expedition?.eclipse.mix??0
    const still=o.reduced,night=(props.corridor?.pending?props.corridor.form:o.form)==='Engineer',cheap=compact||o.quality==='Low'
    const art=props.expedition?.creative
    const elapsed=still||art?9:buildTime(opening,!!zone)
    const t=zone?9:elapsed
    if(opening!==null)entry=true
    const ft=props.expedition?.forgeTime??-1,forging=ft>=0
    const drawing=forging?ft<13.54:t<6.45||zone&&(!entry&&clock<.25||elapsed<1.86)
    const unfoldingScene=display&&!display.lab&&props.progress.current<.98
    bridge.frame?.(opening!==null,still||props.expedition?.airborne||m.power.active?0:o.paused&&!display?12:drawing||unfoldingScene||!started?0:12)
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
    const goal=night?-1:props.corridor?.pending?Number(props.corridor.form==='Creator'):zone?1:0
    form=still?goal:lerp(form,goal,1-Math.exp(-h*4))
    clock+=h
    angle+=still?0:h*(m.idle>8?.062:.29)*(1-.72*m.seated)
    caption.visible=false
    const creation=t*genesisDuration/3
    birth(rig,creation,compact,ft)
    const uniforms=(floor.getObjectByName('paper') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>).material.uniforms
    uniforms.build.value=forging?pulseRadius(ft):3*ease(t,3.24,4.41)+98*ease(t,4.41,4.58)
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
    if(!zone&&(forging||t<6.6||!constructed)||zone&&elapsed<2.15)floor.updateWorldMatrix(true,true)
    if(zone){
      if(elapsed>=2.15||display){
        if(props.expedition?.creative&&props.expedition.studio.time>=(props.expedition.framework?14.5:11))build.finish()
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
    const interactive=o.interactions!==false&&props.pointing.available&&!props.expedition?.atlas.open&&!props.expedition?.show.active&&!props.expedition?.explore.selected&&!m.power.active&&!props.expedition?.airborne&&!still&&opening===null&&!o.paused&&!display&&!nav&&!m.speed&&(!m.action||m.action==='Point')
    inspect.update(floor,camera,labels,!!zone,interactive&&visionAge>=1.76)
    const attention=interactive?1-ease(recent,430,1520):0
    if(!attention)followers.clear()
    if(attention&&followers.size===0){
      const distance=(i:number)=>Math.hypot(instruments[i].x-visitor.x,instruments[i].y-visitor.y)
      for(const {id} of [...instruments].sort((a,b)=>distance(a.id)-distance(b.id))){
        if(!instruments[id].busy&&!instruments[id].working)followers.set(id,followers.size)
        if(followers.size>=2)break
      }
    }
    rig.head.getWorldPosition(face).project(camera)
    const fx=(face.x+1)*innerWidth/2,fy=(1-face.y)*innerHeight/2
    const trip=props.expedition,power=m.power,ability=power.active
    const support=!!ability||!!trip?.airborne
    const construction=trip?.tips.filter(t=>t.weight>0)??[]
    const show=trip?.show.active?trip.show:null
    if(show)show.draw(line,rig)
    const corridor=props.corridor?.pending?props.corridor:null
    if(corridor)corridor.draw(line,fill)
    const exploring=!trip?.atlas.open&&!corridor&&!show&&!!trip?.explore.enabled&&opening===null&&!o.paused
    if(exploring)nearby.draw(trip,rig,m,line,cheap)
    const demand=trip?.atlas.open?(trip.atlas.phase<.8?8:0):trip?.framework&&(trip.runtime.cascade>=0||trip.runtime.action&&trip.runtime.elapsed<1.4||trip.studio.time>1&&trip.studio.time<17)?8:trip?.creative&&trip.studio.time>1&&trip.studio.time<15?8:corridor?(corridor.progress<.67?8:0):show?show.demand:forging?Number(drawing)*8:exploring&&trip.explore.selected&&trip.explore.time<1.34&&(trip.explore.action==='Unfold'||trip.explore.action==='Fragment')?4:creation<divide?0:drawing||instruments.filter(slot=>slot.busy).length>=5||construction.length>=4||ability==='Reality Pulse'||unfoldingScene?8:
      0
    if(creation<divide)swarm.update(1,0,true)
    else swarm.update(h,demand,still)
    m.summon=!forging&&t>=3&&demand&&!still&&!support?sin(PI*swarm.children[0].split):0
    root.userData.population=swarm.count
    const living=opening===null&&!still&&!forging&&!show&&!display&&!corridor&&!trip?.atlas.open&&!trip?.explore.selected
    network.begin(h,m,trip,props.pointing,tools,instruments,demand,living)
    root.userData.members=network.members
    const shift=trip?.eclipse
    if(shift&&shift.phase<1&&!still&&!display&&!corridor){
      const u=ease(shift.phase,.25,.89),n=cheap?32:72
      if(u>0&&u<1)for(let j=0;j<=n;j++){
        const theta=tau*j/n
        const r=(.5+u*14)*(art&&!night?1+.074*sin(theta*3+u*5):1)
        p.set(r*cos(theta),.09+(1-u)*.53,r*sin(theta)).add(rig.root.position)
        if(j&&(!night||j%3)&&u<.97)line(q,p,night?cyan:art||j<n/2?violet:cyan)
        if(j%6===0)line(p,a.copy(p).addScaledVector(camera.up,.16*(1-u)),paper)
        q.copy(p)
      }
    }
    const homeY=rig.root.position.y
    const ground=trip?.altitude??0
    const here=trip?trip.map.sites[trip.current]:null
    const ox=here?.x??0,oz=here?.y??0
    const fxColor=zone?main:graphite
    const close=!display&&opening===null&&!trip?.airborne&&(!trip||trip.active>=0)&&Math.hypot(m.position.x-ox,m.position.y-oz)<9
    // The suspended polygon and its attachment are decorative. Never alter the deck.
    if(close&&!show&&!corridor){
      const swing=ability==='Line Swing'
      const fracture=ability==='Reality Break'&&!still?power.arc:0
      const top=ground+6
      if(trip&&swing){
        for(const side of [-1,1]){
          a.set(ox+side*3,ground,oz-2.4)
          b.set(a.x,top,oz-2.4);line(a,b,main)
          a.x=ox;a.y=top;line(a,b,main)
        }
      }
      if(fracture){
        const count=night?8:24
        for(let j=0;j<count;j++){
          const theta=j*tau/count
          const x=ox+fracture*sin(j*17)*2.7
          const y=ground+.06+fracture*(1.85+cos(j*11)*1.7)
          const z=oz+fracture*(sin(j*9)*1.5-2.4)
          a.set(x+2.65*cos(theta),y,z+2.65*sin(theta))
          b.set(x+2.65*cos(theta+tau/count),y,z+2.65*sin(theta+tau/count))
          line(a,b,fxColor)
          if(fracture>.15){
            b.copy(a);b.x+=.16;line(a,b,main)
            b.y+=.23;line(a,b,main)
          }
        }
      }
    }
    if(trip&&!still&&(forging||construction.length||show||corridor||trip.explore.selected||ability==='Reality Pulse')){
      // Each nib receives one binary unit, compresses it to a point and marks its axes.
      for(let j=0;j<(cheap?6:12);j++){
        const u=forging?ease(ft,.15+.046*j,1.94):show?ease(show.time,.02,.87):corridor?ease(corridor.progress,.08,.61):trip.explore.selected?ease(trip.explore.time,0,.72):ability==='Reality Pulse'?power.u:clock%1
        if(!u||u>=1)continue
        const d=1-u,theta=j*2.4+u*2
        const dest=tools[j].pos
        base.set(dest.x+cos(theta)*d*4,dest.y+sin(theta)*3*d+1.7*d,dest.z-2*d)
        const h=.13*d+.015
        a.copy(base);a.y+=h;b.copy(base);b.y-=h
        const c=j%3===0?matter:j%3===1?violet:graphite
        line(a,b,c)
        if(j%2===0){
          p.copy(a);p.x+=h;line(a,p,c);q.copy(b);q.x+=h;line(b,q,c);line(p,q,c)
        }
        if(u>.64){a.copy(base);b.copy(base);a.x-=h*2;b.x+=h*2;line(a,b,c)}
      }
    }
    if(forging){
      const {travel,trail}=props.director
      const pos=rig.root.position
      if(ft<1.32){
        base.copy(rig.limbs[1].hand).applyMatrix4(rig.root.matrixWorld)
        const grab=ease(ft,.08,.51)
        const length=(1.52+ease(ft,.53,1.09)*1.54)*(1-ease(ft,1.04,1.32))
        for(const side of [-1,1]){
          prev.copy(base)
          for(let j=1;j<=36;j++){
            const u=grab*j/36
            p.set(base.x+side*length*u,lerp(base.y,1.61*(1-ease(ft,1.8,strike)),u)+sin(u*PI)*.32*sin(ft*9+u*4),base.z-u*u*1.32)
            line(prev,p,graphite);prev.copy(p)
          }
        }
      }
      if(ft>1.37&&ft<5.5){
        a.set(0,.09,0);b.set(0,.09,-78*ease(ft,1.37,3.87));line(a,b,graphite)
        if(ft<3.87)line(b,pos,matter)
      }
      if(ft>strike&&ft<5.48||ft>landing){
        const r=ft>landing?(ft-landing)*6:pulseRadius(ft)
        for(let j=0;j<96;j++){
          const k=j*tau/96
          a.set(r*cos(k),.12,r*sin(k));b.set(r*cos(k+tau/96),.12,r*sin(k+tau/96))
          line(a,b,ft<2.96?j<48?matter:violet:graphite)
          if(j%8===0)line(a,b.copy(a).multiplyScalar(1.17),matter)
          if(j%24===0)line(a,b.set(0,.1,0),graphite)
        }
      }
      if(ft>strike&&ft<2.77){
        for(let j=0;j<2;j++){
          prev.copy(rig.limbs[1].hand).applyMatrix4(rig.root.matrixWorld)
          const size=5*ease(ft,strike,2.54)
          for(let k=1;k<=36;k++){
            const f=k/36
            a.set((j?-1:1)*size*f,.045+.065*sin(f*8+ft*12),1.03+.42*sin(f*6+ft*8))
            line(prev,a,j?violet:matter);prev.copy(a)
          }
        }
      }
      if(ft>1.97&&ft<2.96){
        const converge=ease(ft,2.24,2.84),spread=1-ease(ft,2.71,2.96)
        for(let j=0;j<12;j++){
          const x=(j%2?1:-1)*(1.5+.48*(j%5)),z=-1-j*.44
          const y=(1-converge)*(1.1+sin(j*7))+.09
          for(let k=0;k<4;k++){
            a.set(x,y+k*.24*(1-converge),z)
            b.copy(a);b.y+=.12*(1-converge)*spread
            const c=j%2?violet:matter
            line(a,b,c)
            if((j+k)%2){
              q.copy(b);q.x+=.055*(1-converge);line(b,q,c)
              b.copy(q);b.y=a.y;line(q,b,c);line(b,a,c)
            }
          }
          b.copy(a);b.y+=1.4*converge*spread;line(a,b,guideInk)
          q.copy(b);q.x+=.58*converge*spread;line(b,q,guideInk)
        }
      }
      if(ft>5.62&&ft<8.49){
        for(const side of [-1,1]){
          a.copy(rig.limbs[side>0?1:0].hand).applyMatrix4(rig.root.matrixWorld)
          b.set(side*5*sin(ft*3),19,-84).lerp(a,1-ease(ft,5.62,6.66)*(1-ease(ft,7.8,8.49)))
          line(a,b,side>0?matter:violet)
        }
      }
      if(ft>launch&&ft<10){
        const n=Math.floor(travel(ft)*128)
        for(let j=Math.floor(ease(ft,7,10)*128);j<n;j++)line(trail[j],trail[j+1],graphite)
        if(n<128)line(trail[n],pos,graphite)
      }
    }
    if(!still&&!display){
      const pulse=ability==='Reality Pulse'
      const shock=pulse?power.u:power.impact?1-power.impact:ability==='Power Leap'?Math.min(1,power.u*3):1
      if(shock<1){
        const count=cheap?18:42
        for(let j=0;j<count;j++){
          const r=(pulse?7:2)*shock+.21,theta=tau*j/count
          a.set(m.position.x+r*cos(theta),ground+.06,m.position.y+r*sin(theta))
          b.set(m.position.x+r*cos(theta+tau/count),ground+.06,m.position.y+r*sin(theta+tau/count))
          line(a,b,main)
          if(j%3===0){
            b.copy(a);b.y+=(1-shock)*.48;line(a,b,main)
            if(pulse&&j%2===0){
              a.x+=.09;b.x+=.09;line(a,b,main)
              p.copy(a);q.copy(b);p.x+=.12;q.x+=.12
              line(a,p,main);line(b,q,main);line(p,q,main)
            }
          }
        }
      }
      const velocity=Math.max(m.speed,trip?.velocity.length()??0)
      if(ability==='Air Dash'||ability==='Cursor Dash'){
        if(trip?.framework)for(let k=0;k<7;k++){
           const d=k*.57*power.arc
           a.set(m.position.x-power.heading.x*d,homeY+.11,m.position.y-power.heading.y*d)
           b.copy(a);b.x-=.37*power.heading.x;b.z-=.37*power.heading.y
           line(a,b,cyan)
         }
         const trail=power.arc*1.25
        base.set(-power.heading.x*trail,0,-power.heading.y*trail)
        for(const limb of rig.limbs){
          a.copy(limb.foot).applyMatrix4(rig.root.matrixWorld).add(base)
          b.copy(limb.knee).applyMatrix4(rig.root.matrixWorld).add(base)
          line(a,b,main)
          a.copy(rig.pelvis).applyMatrix4(rig.root.matrixWorld).add(base);line(a,b,main)
          b.copy(rig.neck).applyMatrix4(rig.root.matrixWorld).add(base);line(a,b,main)
          a.copy(limb.elbow).applyMatrix4(rig.root.matrixWorld).add(base);line(a,b,main)
        }
      }
      if(velocity>4.4){
        const x=sin(m.yaw),z=cos(m.yaw)
        for(let j=0;j<(cheap?3:7);j++){
          const side=(j%2?1:-1)*(.45+.09*j)
          a.set(m.position.x+side*z,homeY+.25+.23*j,m.position.y-side*x)
          b.copy(a);b.x-=x*velocity*.13;b.z-=z*velocity*.13
          if(zone&&!night)b.y+=.25*sin(clock*9+j)
          line(a,b,main)
        }
      }
    }
    for(const tool of tools){
      const child=swarm.children[tool.id-12]
      if(child&&!child.split){tool.ready=false;continue}
      const i=tool.id,side=i%2?1:-1
      const phi=i*tau/12+angle+.08*sin(angle*2+i)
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
        orbit.x=m.position.x+side*(.67+.105*cos(phi)+.32*Number(i>=6))-.10*run*m.direction.x
        orbit.y=.72+.31*Math.floor(i%12/2)+.07*sin(phi)+m.height-.43*m.seated
        orbit.z=m.position.y+.17*sin(phi)-.08*run*m.direction.y
      }
      if(still)orbit.set(m.position.x+side*(.66+.1*(i%3)),.62+.31*Math.floor(i%12/2)-.34*m.seated,m.position.y+.06*(i%3))
      if(trip&&!zone&&!support&&!show&&opening===null&&m.position.length()<5&&!compact){
        const a=tau*i/12+.19+(still?0:.09*sin(clock))
        orbit.set(m.position.x+2.9*cos(a),m.height+.76+.22*cos(2*a),m.position.y+1.93*sin(a))
      }
      if(art&&!display&&!support&&opening===null){
        const angle=tau*i/12+.17+(still?0:.08*sin(clock))
        if(night)orbit.set(m.position.x+3.5*cos(angle),1.54+.21*sin(angle*2)+m.height,m.position.y+2.7*sin(angle))
        else orbit.set(m.position.x+1.29*cos(angle),2.17+.87*sin(angle)+m.height,m.position.y+.25*sin(2*angle))
      }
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
      if(!forging&&!zone&&i<2&&props.expedition?.path[0]!==i&&constructed){
        const gate=floor.getObjectByName('portal'+i)!
        const mesh=gate.children[2].children[0] as T.LineSegments
        if(mesh.geometry.drawRange.count<mesh.geometry.attributes.position.count)mesh.geometry.setDrawRange(0,Infinity)
      }
      if(i<6&&!zone&&(!constructed||forging)){
        const key=Number(i>=3),gate=floor.getObjectByName('portal'+key)!
        const road=floor.getObjectByName('road'+key) as T.Mesh<T.TubeGeometry>
        const amount=forging?ease(ft,8.42,9.48):Number(t>=3)
        road.geometry.setDrawRange(0,Math.floor(amount*64)*30)
        floor.getObjectByName('pulse'+key)!.visible=amount===1
        gate.children[1].scale.setScalar(amount)
        const phase=forging?ease(ft,8.66+key*1.54,10.74+key*1.54):amount
        if(i%3!==0||!forging)portal(gate,i%3,phase)
        else{
          const wire=gate.children[2].children[0] as T.LineSegments
          wire.geometry.setDrawRange(0,Math.floor(phase*3)*wire.geometry.attributes.position.count/3)
        }
      }
      if(!forging&&i<6&&!still&&t>=6.6){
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
        }else if(!art&&!display&&visionAge<1.76&&i<points.length){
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
      const assignment=props.expedition?.tips[i]
      const flight=props.expedition
      if(flight?.lift){
        const a=i*tau/12+clock*.42
        const radius=1.48+.16*sin(clock*2+i)+.012*flight.velocity.length()
        orbit.lerp(base.set(m.position.x+radius*cos(a)-flight.velocity.x*.022,.48+.29*sin(2*a)-flight.velocity.y*.015,m.position.y+radius*sin(a)-flight.velocity.z*.022),flight.lift)
        w=0
      }
      if(!zone||art)orbit.y+=rig.root.position.y-m.height
      if(assignment?.weight&&t>=6.6&&!still&&(!flight?.airborne||i<2||i===3)){w=assignment.weight;tip.copy(assignment.point)}
      if(art&&assignment?.weight&&flight?.studio.tool==='Pigment')tool.ink.set(flight.studio.color)
      if(!art&&flight&&i<2&&flight.path[0]===i&&!flight.seen.has(i)&&!still){
        const remaining=flight.duration-flight.elapsed
        if(remaining<3.5){
          const group=floor.getObjectByName('portal'+i)!
          group.updateWorldMatrix(true,true)
          u=ease(3.5-remaining,.42,3)
          portal(group,0,u)
          w=ease(3.5-remaining,0,.42)*ease(remaining,0,.4)
        }
      }
      const probing=i<6&&interactive&&(!w||pointing)?inspect.trace(i,tip,tool.ink,line):0
      if(probing)w=probing
      const follow=i<12&&!w&&followers.has(i)&&!instruments[i].busy?attention:0
      if(follow){
        const theta=(followers.get(i)??0)*tau/2+.28*sin(angle+i)
        const radius=42+9*(i%3)
        let x=visitor.x+radius*cos(theta),y=visitor.y+radius*sin(theta)
        if(tech){x=Math.round(x/8)*8;y=Math.round(y/8)*8}
        const depth=projected.copy(orbit).project(camera).z
        projected.set(x*2/innerWidth-1,1-y*2/innerHeight,depth).unproject(camera)
        orbit.lerp(projected,follow)
      }
      const start=i<3?2.32+i*.03:call+(i%12)*.014
      const awaken=ease(creation,start,start+.22)
      if(forging&&trip){
        const center=rig.root.position
        const angle=i*tau/20+ft*.64
        const launchPad=ease(ft,.85,1.18)*(1-ease(ft,1.32,1.7))
        const supportRadius=1.04+.26*(i%3)
        orbit.set(supportRadius*cos(angle),lerp(.78+.36*(i%3),.04,launchPad),supportRadius*sin(angle)).add(center)
        const clear=ease(ft,1.15,1.63)*(1-ease(ft,2.56,3.1))
        if(clear){
          const space=compact?1.45:2.94
          orbit.x=lerp(orbit.x,side*space*(1+.09*sin(i)),clear)
          orbit.z-=clear*(.8+.66*cos(i))
          orbit.y+=clear*(.9*sin(i*1.39)+.14*i)
        }
        if(ft>3&&ft<14.42){
          const flying=ease(ft,3,3.54)*(1-ease(ft,7.78,8.52))+ease(ft,12.8,13.3)*(1-ease(ft,14,14.42))
          orbit.z+=(ft<9?1:-1)*flying*(1+i%4)
          if(i<4&&flying>.1){
            const length=2+7*Number(ability==='Air Dash')+1.5*(i%2)
            line(orbit,a.copy(orbit).addScaledVector(axis,(ft<9?1:-1)*flying*length),main)
          }
        }
        w=0
        if(i<2&&ft>=1.42&&ft<3.91){
          tip.set((i?1:-1)*.12,.095,-78*ease(ft,1.37,3.87));w=ease(ft,1.42,1.72)*(1-ease(ft,3.76,3.91))
        }else if(i>=4&&ft<8.5){
          const task=trip.tips[i-4]
          if(task?.weight){
            tip.copy(task.point);w=task.weight
          }else{
            const id=i-4,span=spans[id],built=trip.bridge[id]?.built
            if(span&&built>0&&built<64){
              tip.copy(span.points[Math.floor(built)])
              w=ease(built,0,3)*(1-ease(built,60,64))
            }
          }
        }else if(i>=4&&ft<13.56){
          const key=i%2,worker=Math.floor((i-4)/2)
          const gate=floor.getObjectByName('portal'+key)!
          const mesh=gate.children[2].children[0] as T.LineSegments
          const attr=mesh.geometry.attributes.position
          const phase=ease(ft,8.66+key*1.54,10.74+key*1.54)*3
          const band=Math.min(2,Math.floor(phase)),stride=attr.count/24
          const start=(band*8+worker)*stride
          const progress=(phase-band)*stride/2
          const color=key?matter:violet
          tool.ink.lerp(color,ease(ft,8.5,9))
          tip.fromBufferAttribute(attr,start).applyMatrix4(mesh.matrixWorld)
          for(let j=0;j<progress&&phase<3;j++){
            a.fromBufferAttribute(attr,start+j*2).applyMatrix4(mesh.matrixWorld)
            b.fromBufferAttribute(attr,start+j*2+1).applyMatrix4(mesh.matrixWorld)
            tip.lerpVectors(a,b,Math.min(1,progress-j))
            line(a,tip,color)
          }
          if(phase===3)tip.fromBufferAttribute(attr,start+stride-1).applyMatrix4(mesh.matrixWorld)
          w=ease(ft,8.5,8.96)*(1-ease(ft,recall,13.56))
        }
        if(w>0)orbit.lerp(tip,w)
        tip.copy(orbit)
      }else if(i>=6&&zone&&elapsed<2.15){
        const j=i%points.length,route=floor.getObjectByName('route'+j)
        if(route?.userData.curve){
          route.userData.curve.getPoint(ease(elapsed,.32,1.62),tip)
          tip.y+=.08*(1+Math.floor(i/points.length))
          w=ease(elapsed,0,.3)*(1-ease(elapsed,1.7,2.15))
        }
      }else if(!show&&i>=12&&construction.length&&!support){
        const task=construction[network.assist(tool,construction)]
        tip.copy(task.point);tip.y+=.12;tip.x+=side*.42
        line(task.point,tip,tool.ink);w=task.weight
      }else if(ability&&!trip?.steps.length){
        const k=i*tau/20,burst=power.arc
        const circle=ability==='Reality Pulse'||ability==='Power Leap'||ability==='Reality Break'
        const r=ability==='Reality Pulse'?1+power.u*6:1.13+burst*.4
        const x=power.heading.x,z=power.heading.y
        const back=.72+(i%5)*.38
        if(ability==='Reality Break'&&!still){
          const j=i%(night?8:24)
          orbit.set(ox+burst*sin(j*17)*2.7+2.65*cos(j*tau/(night?8:24)),ground+.06+burst*(1.85+cos(j*11)*1.7),oz+burst*(sin(j*9)*1.5-2.4)+2.65*sin(j*tau/(night?8:24)))
        }else if(circle)orbit.set(m.position.x+r*cos(k),homeY+.16+(i%3)*.18,m.position.y+r*sin(k))
        else if(ability!=='Cursor Surf')orbit.set(m.position.x-x*back+z*side*.65,homeY+.48+(i%4)*.38,m.position.y-z*back-x*side*.65)
        w=0
        if(i===6&&ability==='Line Swing'&&trip){
          const anchor=trip.map.sites[trip.current]
          tip.set(anchor.x,trip.altitude+6,anchor.y-2.4);w=1
          a.copy(rig.limbs[1].hand).applyMatrix4(rig.root.matrixWorld)
          a.lerp(tip,1-ease(power.u,0,.1)*ease(1-power.u,0,.12))
          line(a,tip,main)
        }
      }else if(!support&&i===6&&(m.action==='Reach'||m.seated>.1)){
        tip.copy(rig.limbs[1].hand).applyMatrix4(rig.root.matrixWorld)
        if(m.seated>.1)tip.set(m.position.x,homeY+.23,m.position.y)
        else if(m.trick===2)tip.y+=1.25*sin(PI*Math.min(1,m.elapsed/1.55))
        else{tip.x+=.23*cos(clock*9);tip.y+=.23*sin(clock*9)}
        w=m.seated>.1?m.seated:ease(m.elapsed,0,.38)*(1-ease(m.elapsed,1.25,1.55))
      }
      if(exploring&&!ability&&!trip.steps.length&&(!w||trip.explore.selected)&&!instruments[i]?.busy){
        const weight=nearby.assign(trip,i,tip,tool.ink,rig)
        if(weight>0){
          orbit.lerp(tip,weight);w=trip.explore.selected||i===7?weight:0
        }
      }
      if(trip?.creative&&trip.studio.time<16&&!still){
        const sec=trip.studio.time
        if(trip.framework&&sec>=1.32&&sec<3.1){
            const u=ease(sec,1.32,3.1)
            tip.set((1-u)*sin(i*17)*11,(1-u)*(4+3*cos(i*3))+.1,-(1-u)*8-u*i*.42)
            a.copy(tip);a.y+=.29;line(a,tip,cyan);w=1
          }else if(trip.framework&&i<9&&sec>=3&&sec<14.5){
          const piece=floor.getObjectByName('station'+i)
          const start=i===7?11.3:i===8?3.1:6+i*.52
          if(piece&&sec>=start&&sec<start+3.1){
            piece.updateWorldMatrix(true,true)
            build.outline(piece,ease(sec,start,start+2.96),tip,(x,y)=>line(x,y,cyan));w=1
          }
        }else if(!trip.framework&&i<6&&sec>=6&&sec<11){
          const piece=floor.getObjectByName('station'+i)
          if(piece){piece.updateWorldMatrix(true,true);build.outline(piece,ease(sec,6+i*.38,8.85+i*.38),tip,(x,y)=>line(x,y,tool.ink));w=1}
        }
        orbit.x+=rig.root.position.x-m.position.x
        orbit.z+=rig.root.position.z-m.position.y
      }
      tool.last.copy(tool.pos)
      if(show){
        w=show.weights[i]
        if(w){
          tip.copy(show.tips[i]);tool.ink.copy(show.inks[i])
        }
        const angle=i*tau/12
        const radius=i<12?.94:1.38
        orbit.set(rig.root.position.x+cos(angle)*radius,ground+.94+.67*sin(angle),rig.root.position.z+.35*sin(2*angle))
      }
      if(corridor){
        w=corridor.assign(i,tip,tool.ink)
        orbit.copy(rig.root.position);orbit.y+=1+.68*sin(phi);orbit.x+=1.25*cos(phi)
      }
      if(living&&trip?.steps.length&&i<6){
        const dir=trip.movingStep||trip.stepDir||1
        const start=Math.max(0,Math.min(trip.steps.length-6,trip.step-(dir>0?1:4)))
        const index=start+((i-start)%6+6)%6
        const step=trip.steps[index]
        if(step){
          orbit.copy(step);orbit.y+=.16;orbit.x+=side*.88
          w=0
        }
      }
      if(living&&follow&&followers.get(i)===0&&!cheap&&props.pointing.pathSize>2){
        const trace=props.pointing.trace
        for(let j=1;j<props.pointing.pathSize;j++){
          if(trace[j-1].distanceToSquared(trace[j])<.36)line(trace[j-1],trace[j],accent)
        }
      }
      const available=living&&!w&&!follow&&!instruments[i]?.busy&&(!ability||ability==='Air Dash')&&!trip?.steps.length
      const rate=available?network.steer(tool,orbit,rig.root.position,tools,m,props.pointing,tool.ink,line,h,cheap):8
      if(shift?.perform&&available&&i<4){
        const u=shift.phase
        a.copy(rig.limbs[1].hand).applyMatrix4(rig.root.matrixWorld)
        a.x+=.29*cos(phi);a.y+=.27*sin(phi)
        orbit.lerp(a,ease(u,.01,.23)*(1-ease(u,.31,.57)))
      }
      const phase=w===0?'orbit':w===1?u>=1?'complete':'construct':tool.work>w?'return':w<.35?'deploy':'approach'
      const exact=phase==='construct'||phase==='complete'
      if(t<3){
        const k=Math.floor(i/2)*PI/5
        const move=ease(creation,call,6.9)
        const side=i%2?1:-1
        a.set(side*(compact?.85:1.24+.62*sin(k)),1.36+1.05*cos(k),.33*sin(k*2))
        if(i<3)orbit.copy(nibs[i])
        else orbit.copy(nibs[i%3])
        orbit.lerp(a,move)
        if(i>=3&&move>0&&move<.92)line(nibs[i%3],orbit,i%2?matter:violet)
        w=0
      }
      if(forging||!tool.ready||still||exact||t<3||(!zone&&t>=7.5&&!constructed)){
        tool.pos.copy(w?tip:orbit)
        if(!tool.ready||still||(!zone&&t>=7.5&&!constructed))tool.last.copy(tool.pos)
      }
      else if(w>0){
        const from=tool.phase!=='orbit'&&age<.34&&t>6.6&&elapsed>=1.55&&!nav?tool.launch:orbit
        tool.pos.lerpVectors(from,tip,w)
        if(!tech)tool.pos.y+=.22*sin(w*PI)
        else tool.pos.x=lerp(orbit.x,tip.x,ease(w,0,.78))
      }else tool.pos.lerp(orbit,1-Math.exp(-h*(follow?5.6+.58*i:rate)))
      tool.ready=true
      tool.phase=phase;tool.work=w
      if(!available)network.work(tool,!!show||!!display,!!child,!!child&&!child.hold)
      if(child&&child.split<.85)tool.pos.lerp(orbit,.06)
      const parent=child?tools[child.parent]:null
      if(child&&parent){
        const split=ease(child.split,0,1)
        tool.pos.lerp(parent.pos,1-split)
        if(child.split<.62)line(parent.pos,tool.pos,tool.ink)
        if(!still&&!cheap&&child.split>.15&&child.split<.85){
          const u=ease(child.split,.15,.85)
          a.lerpVectors(parent.pos,tool.pos,u)
          b.copy(a);b.y+=.07
          line(a,b,accent)
        }
      }
      const slot=instruments[i]??extra[i-12]
      p.copy(tool.pos).project(camera)
      slot.working=w>0||support||!!(exploring&&i>=9&&trip.explore.scan)
      slot.x=(p.x+1)*innerWidth/2;slot.y=(1-p.y)*innerHeight/2
      if(!awaken||slot.busy&&!support||still&&flight?.steps.length&&i<6)continue
      if(i===6&&(power.surf>.01||m.seated>.1)){
        const f=power.surf>.01?power.surf:m.seated
        base.set(m.position.x,homeY+(m.seated>.1?.23:0),m.position.y)
        tool.pos.lerp(base,f>.9?1:f)
        for(let j=0;j<16;j+=2){
          p.set((pointer[j]-3)*.31*f,.008,(5-pointer[j+1])*.26*f).applyAxisAngle(camera.up,m.yaw).add(tool.pos)
          if(j){line(q,p,main);fill.put(tool.pos,main);fill.put(q,main);fill.put(p,main)}
          q.copy(p)
        }
        continue
      }
      if(recent<1800&&Math.hypot(slot.x-visitor.x,slot.y-visitor.y)<22||
        !w&&attention&&Math.hypot(slot.x-fx,slot.y-fy)<innerHeight*.065)continue
      const speed=tool.pos.distanceTo(tool.last)
      if(!cheap&&!still&&speed>h*2&&speed<1.3){
        a.lerpVectors(tool.pos,tool.last,Math.min(.83,(.13+run*.19+(flight?.free?.26:0))/speed))
        if(tech&&available){
          line(a,b.lerpVectors(a,tool.pos,.38),tool.ink)
          line(b.lerpVectors(a,tool.pos,.61),tool.pos,tool.ink)
        }else line(a,tool.pos,tool.ink)
      }
      const bearing=Math.atan2(visitor.y-slot.y,visitor.x-slot.x)+Math.PI*.75
      tool.angle+=((available?network.members[i].turn+.19*sin(phi):follow?Math.atan2(sin(bearing),cos(bearing))*follow:tech?0:sin(phi)*.27)-(.24*w+PI*ease(.4-tool.pos.y,0,.25))-tool.angle)*blend
      if(child&&parent)tool.angle=lerp(parent.angle,tool.angle,child.split)
      const splitting=i>=4&&i<12?sin(PI*swarm.children[i-4].split):0
      if(art&&!w&&!follow)tool.ink.copy(night?i%3?paper:cyan:i%2?violet:graphite)
      if(trip&&!zone&&!support&&!show&&opening===null&&!w&&!follow&&i%4===0)tool.ink.copy(i%8?cyan:violet)
      if(shift?.mix&&!w){
        const highlight=i%4===0
        tool.ink.lerp(highlight?(night||!art&&i%8===0?cyan:shift.tint.setHex(0xb387ff)):paper,shift.mix)
      }
      if(child)tool.ink.lerp(paper,.18)
      const rot=t<3?.22*sin(i*3+creation):tool.angle,cs=cos(rot),sn=sin(rot),size=(t<3?Math.min(1.36,camera.position.distanceTo(tool.pos)*.23):forging?Math.max(1,camera.position.distanceTo(tool.pos)/13):1)*(compact?.015:.016)*(trip?.framework&&!display?1.45:1)*(1+splitting*.36)*(1+.16*w)*(1-.42*w*Number(!!view))
      const shape=t<3||forging||art&&!w?0:lerp(.07+.93*w,1,mix)
      for(let j=0;j<16;j+=2){
        const x=lerp(pointer[j],lerp(creative[i%6][j],technical[i%6][j],tool.blend),shape)*awaken*(child?ease(child.split,0,.38):1)
        const y=lerp(pointer[j+1],lerp(creative[i%6][j+1],technical[i%6][j+1],tool.blend),shape)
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
    if(sonic.core){
      const tool=tools.find(v=>v.phase==='construct')
      const scout=network.members.findIndex(v=>v.state!=='standby'&&v.state!=='returning')
      sonic.core.swarm(swarm.count,!!tool,network.members[Math.max(0,scout)].state,tool?.pos??tools[Math.max(0,scout)].pos)
    }
    constructed=!forging&&t>=6.6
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

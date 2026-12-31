'use client'
import {sonic} from '../foundation/sound'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import {useMemo,useEffect,useLayoutEffect,useRef,useState} from 'react'
import {awaken,openingCamera} from './awakening'
import {forge,strike} from './forge'
import {genesisDuration,buildTime} from '../foundation/construction'
import {Framework,systemLens} from './framework'
import {Imaginarium,artistLens} from './imaginarium'
import {Landscape} from './landscape'
import {sites,staircase} from './geography'
import {Eclipse} from './eclipse'
import {Genesis} from './genesis'
import {Echo} from './fusion'
import {Display} from './unfold'
import {Floor} from './floor'
import {systems} from '../foundation/systems'
import {Circuit,SystemCore} from './circuit'
import {studios} from '../foundation/design'
import {Core,Studio} from './studio'
import {studiosLayout} from './studios'
import {Portal} from './portal'
import {Follow} from './camera'
import {marks,type SceneProps} from '../app/model'
import {Vector2,Vector3,PerspectiveCamera,Group,MathUtils} from 'three'
import {makeRig} from './rig'
import {Universe} from './living'
import {Awareness} from './awareness'
import {Motion} from './controller'
import {animate} from './animation'
import {useMonitor} from './monitor'
import {bind} from './input'
import {disposeTree} from './geometry'

function World({corridor,expedition:trip,display,zone,controls,options,status,fail,labels,opening,enter}:SceneProps & {labels:(HTMLButtonElement|null)[]}){
  const [rig]=useState(makeRig)
  const [viewRay]=useState(()=>new Vector3())
  const [director]=useState(forge)
  useEffect(()=>{rig.setForm(options.form??'Origin',trip?.framework)},[rig,options.form,trip])
  const {gl,camera,size,scene}=useThree()
  const heading=useRef<HTMLElement|null>(null)
  useEffect(()=>{
    const root=gl.domElement.closest('.origin')
    heading.current=root?.querySelector<HTMLElement>('h1')??null
  },[gl])
  const [universe]=useState(()=>new Universe())
  const ripple=useRef<import('three').Mesh<import('three').RingGeometry,import('three').MeshBasicMaterial>>(null)
  const [awareness]=useState(()=>new Awareness())
  const intensity=useRef(0)
  const [motion]=useState(()=>new Motion())
  useEffect(()=>awareness.watch(gl.domElement),[gl,awareness])
  const [follow]=useState(()=>new Follow())
  const [project]=useState(()=>new Vector3())
  const art=trip?.creative
  const zoned=!!zone
  const engineering=options.form==='Engineer'
  const {points,scale,stops}=useMemo(()=>{
    if(trip?.creative){const points=trip.map.sites.slice(0,trip.framework?7:6);return {points,stops:points,scale:4}}
    if(zoned)return studiosLayout(size.width,size.height,engineering)
    const layout={points:sites.slice(0,2),scale:14}
    return {...layout,stops:layout.points}
  },[trip,zoned,engineering,size.width,size.height])
  const active=zone?.active??-1
  const event=[active,zone?.finished[active],options.vision,!!display].join('/')
  const anchors=useRef(stops)
  useLayoutEffect(()=>{
    const old=anchors.current
    if(old===stops)return
    anchors.current=stops
    if(zoned&&visit.current!==null)motion.move(stops[visit.current],settings.current.reduced)
    else if(active>=0&&old[active]&&!motion.destination&&motion.position.distanceToSquared(old[active])<.00001){
      motion.position.copy(stops[active])
      follow.focus.copy(motion.position)
    }
  },[stops,zoned,motion,active,follow])
  useEffect(()=>()=>sonic.core?.leave(motion),[motion])
  useMonitor(motion,fail,options.paused,options.quality)
  const settings=useRef(options)
  const input=useRef<ReturnType<typeof bind>|null>(null)
  const visit=useRef<number|null>(null)
  const previous=useRef('')
  const pauseLatch=useRef(false)
  const platform=useRef<Group>(null),gates=useRef<Group>(null),body=useRef<Group>(null)
  const progress=useRef(0)
  const traced=useRef(0)
  useEffect(()=>{
    gl.domElement.setAttribute('aria-label',options.manual?'Movement grid. Use arrows or WASD, Shift to run and Escape to stop.':'Movement grid. Select a destination for guided travel. Escape stops movement.')
  },[gl,options.manual])
  useEffect(()=>{
    settings.current=options
    if(options.reduced && motion.destination) motion.move(motion.destination,true)
  },[options,motion])
  useEffect(()=>{
    const io=bind(gl.domElement,camera,motion,()=>settings.current,trip)
    input.current=io
    controls.current={
      power:p=>{
        const message=motion.power.use(p,motion,trip)
        if(message===p)gl.domElement.focus({preventScroll:true})
        else sonic.core?.play('key','ui',undefined,.34,.56)
        return message
      },
      jump:()=>{if(!settings.current.reduced)motion.jump()},
      go:i=>{motion.power.stop();io.clear();visit.current=i;motion.move(anchors.current[i],settings.current.reduced)},
      cancel:()=>{visit.current=null;motion.power.stop();io.clear();motion.cancel()},
      reset:()=>{visit.current=null;motion.power.stop();io.clear();motion.move(new Vector2(),settings.current.reduced)},
      gesture:g=>{io.clear();motion.pose(g)}
    }
    if(trip){
      const api=controls.current
      if(trip.current!==2){motion.position.copy(trip.position);follow.focus.copy(trip.position)}
      trip.present=()=>{
        if(trip.active<0||trip.airborne||trip.walking.length||motion.jumpTime>=0||!trip.explore.enabled||trip.show.active)return
        io.clear();motion.power.stop();motion.cancel();motion.speed=0
        trip.explore.reset();trip.explore.panel=false;trip.explore.scan=trip.explore.trick=0
        trip.show.open(trip.active,settings.current.reduced)
      }
      trip.go=api.go=i=>{
        trip.explore.reset();trip.explore.clearGuide();trip.explore.climbAfterLanding=-1;trip.explore.detail=false
        if(trip.method==='Guide'&&!trip.airborne){
          io.clear();motion.power.stop();motion.cancel();trip.clearModes()
          trip.explore.guideTo(trip,i)
          if(!settings.current.reduced)motion.pose('Point')
          gl.domElement.focus({preventScroll:true});return
        }
        motion.power.stop()
        io.clear()
        motion.cancel();motion.speed=0;motion.jumpTime=-1
        if(!trip.airborne&&trip.method==='Walk'&&!settings.current.reduced){
          trip.clearModes();trip.walk(i);return
        }
        trip.walking=[]
        if(!trip.airborne&&trip.current===i&&trip.active>=0){motion.move(trip.map.sites[i],settings.current.reduced);return}
        if(!trip.lift)motion.pose('Trace')
        trip.launch(i)
      }
      trip.cancel=api.cancel=()=>{
        trip.explore.climbAfterLanding=-1
        trip.explore.reset();trip.explore.clearGuide()
        motion.power.stop()
        io.clear();motion.cancel()
        if(trip.airborne)trip.launch(trip.current)
        else trip.clearModes()
      }
      trip.jump=()=>{if(!trip.airborne)api.jump()}
      trip.fly=()=>{
        trip.explore.climbAfterLanding=-1
        const height=motion.height
        const speed=motion.speed
        const swing=motion.power.active==='Line Swing'
        const vx=trip.velocity.x,vz=trip.velocity.z
        trip.explore.reset();trip.explore.clearGuide()
        motion.power.stop()
        if(trip.free){trip.cancel();return}
        io.clear();motion.cancel();motion.jumpTime=-1;motion.speed=0
        if(!trip.lift)motion.pose('Trace')
        trip.startFree()
        if(height>0||speed>0||trip.lift>0){
          trip.altitude+=height
          trip.startLift=trip.lift=Math.max(trip.lift,Math.min(1,height+.2))
          trip.velocity.set(vx+motion.direction.x*speed,0,swing?-6:vz+motion.direction.y*speed)
        }
        gl.domElement.focus({preventScroll:true})
      }
      trip.climb=()=>{
        trip.explore.reset();trip.explore.clearGuide()
        motion.power.stop()
        const steps=staircase(trip.current,trip.map)
        if(!steps.length||trip.airborne)return
        io.clear();motion.cancel();trip.clearModes()
        trip.step=Math.abs(steps[0].y-trip.altitude)<.001?0:steps.length-1
        const p=steps[trip.step]
        trip.walkingTo=-2;trip.walking=[new Vector2(p.x,p.z)]
        gl.domElement.focus({preventScroll:true})
      }
      api.reset=()=>trip.go(trip.framework?7:art?6:2)
    }
    return ()=>{io.dispose(); controls.current=null; disposeTree(rig.root)}
  },[gl,camera,controls,motion,rig,trip])
  const [eclipse]=useState(()=>trip?new Eclipse(trip):null)
  useEffect(()=>()=>eclipse?.dispose(),[eclipse])
  useFrame((_,dt)=>{
    if(!trip||!eclipse||!platform.current)return
    const busy=opening!==null||!!corridor?.pending||options.paused
    const start=eclipse.update(scene,platform.current,trip,dt,options.reduced,busy)
    const shift=trip.eclipse
    if(start)shift.perform=true
    if(busy||shift.phase===1||trip.airborne||trip.walking.length||trip.show.active||trip.atlas.open||display||motion.state!=='Idle'||motion.destination||motion.manual.lengthSq()||motion.power.active)shift.perform=false
  },-1)
  useFrame(({invalidate},dt)=>{
    const goal=options.vision?1:0
    const delta=options.reduced?1:Math.min(dt,.05)/.65
    intensity.current=MathUtils.clamp(goal,intensity.current-delta,intensity.current+delta)
    rig.vision(MathUtils.smoothstep(intensity.current,0,1),options.reduced?0:awareness.pulse,trip?.eclipse.mix)
    if(intensity.current!==goal)invalidate()
    if(options.paused){trip?.explore.reset();pauseLatch.current=true;if(!display&&previous.current)return}
    if(pauseLatch.current){dt=0;pauseLatch.current=false}
    const elapsed=buildTime(opening,zoned)
    const seconds=zoned?8:elapsed
    if(art){
      const last=trip.studio.time
      trip.studio.time=opening===null||options.reduced?(trip.framework?21:18):Math.max(0,(performance.now()-opening)/1000)
      if(opening!==null){
        const t=trip.studio.time
        if(last<.5&&t>=.5)motion.pose('Reach')
        if(last<6&&t>=6||last<10&&t>=10||last<12&&t>=12)motion.pose('Trace')
      }
      if(opening!==null&&last<15.7&&trip.studio.time>=15.7)motion.pose('Adjust')
    }
    const filming=!!trip&&!art&&opening!==null&&seconds>=3
    const ft=filming?Math.min(15.5,(seconds-3)*15.5/4.5):-1
    if(trip){
      if(trip.forging){
        motion.power.active=null;motion.power.time=0
        if(!filming)trip.bridge.forEach(state=>state.built=64)
      }
      trip.forging=filming
      trip.forgeTime=ft
    }
    platform.current!.visible=seconds>=3&&(!filming||ft>=strike)
    platform.current!.scale.setScalar(1)
    gates.current!.visible=!trip||art||!!options.vision
    gates.current!.scale.setScalar(1)
    const age=seconds*genesisDuration/3
    body.current!.visible=age>=2.84
    rig.head.visible=age>=2.84
    for(const part of rig.head.children){
      if(part.name==='Circular frame'){
        part.visible=age>=5.4
        const wear=MathUtils.smoothstep(age,5.35,5.76)
        part.position.z=.351+.23*(1-wear)
        part.position.y=-.012-.105*(1-wear)
        part.children[0].visible=age>=5.4
      }else if('isInstancedMesh' in part)part.visible=age>=5.76
    }
    if(!art&&!display&&zone&&zone.active>=0&&points[zone.active].x<0&&motion.action==='Trace')rig.root.scale.x=-1
    else rig.root.scale.x=1
    if(opening!==null&&opening!==Infinity){
      if(traced.current<2&&zoned){motion.pose('Trace');traced.current=2}
    }else if(opening===null&&traced.current){
      if(motion.action==='Trace'||motion.action==='Adjust')motion.cancel()
      traced.current=0
    }
    const power=motion.power
    if(display||opening!==null)power.stop()
    power.reduced=options.reduced
    power.tick(Math.min(dt,.1),motion,trip)
    if(trip)motion.sitAllowed=false
    const ambient=!options.paused&&!corridor?.pending&&!trip?.atlas.open&&!trip?.explore.panel&&!trip?.explore.detail&&!trip?.walking.length&&!(trip&&trip.explore.target>=0)&&!trip?.forging&&!trip?.postcard&&!trip?.show.active&&!trip?.explore.selected&&!power.active&&!trip?.airborne&&options.interactions!==false&&!options.reduced&&!display&&opening===null&&visit.current===null
    awareness.update(motion,Math.min(dt,.1),ambient,!!options.vision,rig,camera,trip)
    if(trip?.walking.length){
      if(motion.manual.lengthSq())trip.clearModes()
      else{
        while(trip.walking.length&&trip.walking[0].distanceTo(motion.position)<.12)trip.walking.shift()
        if(trip.walking.length){
          if(!motion.destination||!motion.destination.equals(trip.walking[0]))motion.move(trip.walking[0],options.reduced)
        }else if(trip.walkingTo===-2){
          motion.cancel();trip.steps=staircase(trip.current,trip.map);trip.active=-1
          trip.stepDir=trip.step? -1:1
        }
      }
    }
    const airborne=trip?.airborne
    motion.bank=options.reduced?0:trip?.bank??0
    motion.glide=options.reduced?0:art&&opening!==null?MathUtils.smoothstep(trip.studio.time,1.5,2.3)-MathUtils.smoothstep(trip.studio.time,15,15.72):trip?.lift??0
    motion.hop=trip?.acrobatic&&!options.reduced?Math.sin(trip.stepPhase*Math.PI):0
    if(airborne){motion.speed=0;motion.manual.setScalar(0)}
    const oldX=motion.position.x,oldZ=motion.position.y
    motion.advance(dt,!!trip?.run||options.run||!!input.current?.running(),options.reduced,false)
    if(power.active==='Line Swing'){
      const f=MathUtils.smoothstep(power.u,0,.19)
      motion.position.lerpVectors(power.start,power.pivot,f)
      motion.position.y+=f*(3.04*Math.sin(power.swingAngle)-2.4)
      motion.yaw=MathUtils.damp(motion.yaw,Math.PI,18,dt)
    }
    if(!trip&&(power.active||motion.manual.lengthSq()))motion.position.clampLength(0,8)
    if(trip){
      trip.fracture=power.active==='Reality Break'&&!options.reduced?power.arc:0
      trip.acrobatic=power.active==='Acrobatic Ascent'&&!options.reduced
      trip.powerBoost=power.active==='Cursor Boost'
      if(trip.airborne){
        if(power.active==='Air Dash'){
          trip.velocity.x=power.heading.x*power.speed
          trip.velocity.z=power.heading.y*power.speed
        }
        motion.manual.set(0,0)
        motion.destination=null
        const step=Math.min(.1,dt)
        const landed=trip.free?trip.steer(step):trip.steps.length?trip.climbTick(step):trip.advance(step,options.reduced)
        if(landed){power.stop();if(!options.reduced){motion.jumpTime=.70;power.impact=1}}
        if(trip.path.length)motion.yaw=Math.atan2(trip.map.sites[trip.path[0]].x-trip.position.x,trip.map.sites[trip.path[0]].y-trip.position.y)
        if(trip.free&&Math.hypot(trip.velocity.x,trip.velocity.z)>.2)motion.yaw=MathUtils.damp(motion.yaw,Math.atan2(trip.velocity.x,trip.velocity.z),6,step)
        motion.position.copy(trip.position)
        if(landed&&trip.explore.climbAfterLanding===trip.current){trip.explore.climbAfterLanding=-1;trip.climb()}
      }else{
        if((power.speed||power.active==='Cursor Boost'||engineering&&!trip.walking.length)&&!trip.clearPath(motion.position)){
          if(engineering){motion.position.copy(trip.position);motion.destination=null;power.stop();motion.speed=0}
          else {motion.position.set(oldX,oldZ);motion.speed=0;power.stop()}
        }
        if(trip.support(motion.position))trip.position.copy(motion.position)
        else {motion.position.copy(trip.position);if(engineering&&!trip.walking.length)motion.destination=null;if(power.speed){motion.speed=0;power.stop()}}
      }
    }
    if(trip){
      const state=trip.explore
      if(trip.show.active)trip.show.update(Math.min(.1,dt),motion,options.reduced)
      else if(opening===null)state.update(trip,motion,Math.min(.1,dt),options.reduced,options.interactions!==false&&!trip.postcard&&!trip.atlas.open&&awareness.available)
      else state.enabled=false
    }
    if(trip&&!trip.creative){
      const a=trip.atlas
      a.yaw=motion.yaw
      if(a.command){a.command=false;if(!options.reduced&&trip.active===5&&!trip.walking.length)motion.pose('Point')}
      a.mix=options.reduced?Number(a.open):MathUtils.clamp(a.mix+dt*(a.open?1.35:-2.8),0,1)
    }
    trip?.updateMinimap?.(motion)
    if(visit.current!==null){
      const index=visit.current,goal=stops[index]
      if(!motion.destination){
        visit.current=null
        if(!motion.manual.lengthSq() && motion.position.distanceToSquared(goal)<.000001)enter(index)
      }else if(!motion.destination.equals(goal))visit.current=null
    }
    if(!engineering&&!display&&zone&&zone.active>=0){
      const stop=stops[zone.active]
      if(motion.destination||motion.manual.lengthSq()||motion.position.distanceToSquared(stop)>.00001)enter(-1)
    }
    const quiet=options.reduced||!!display||opening!==null
    universe.update(motion,Math.min(dt,.12),event+(power.active==='Reality Pulse'?'pulse':''),quiet,gl.getPixelRatio()<1)
    const title=heading.current
    if(title){
      const offset=Math.round(4*universe.travel*motion.direction.x)
      const rise=Math.round(3*universe.response(motion.position))
      const shift=offset||rise?offset+'px '+(-rise)+'px':''
      if(title.style.translate!==shift)title.style.translate=shift
    }
    const ring=ripple.current!
    ring.visible=universe.strength>0
    if(ring.visible){
      ring.position.set(universe.origin.x,.028,universe.origin.y)
      ring.scale.setScalar(.18+1.48*(1-universe.strength))
      ring.material.opacity=universe.strength*.46
    }
    if(filming)director.cue(motion,ft)
    animate(rig,motion,options.reduced,options.form,awareness.pointing)
    if(seconds<3)awaken(rig,age)
    const flying=trip?.lift??0
    rig.root.rotation.x=options.reduced?0:flying*(.18+Math.min(.48,(trip?.velocity.length()??0)*.024))*(1-power.surf)
    if(trip?.acrobatic&&trip.steps.length)rig.root.rotation.x+=.44*Math.sin(trip.stepPhase*Math.PI)
    if(!options.reduced&&power.active==='Air Dash')rig.root.rotation.y+=Math.PI*2*MathUtils.smoothstep(power.u,.12,.94)
    if(!options.reduced&&power.active==='Power Leap'&&power.roll){
      const roll=2*Math.PI*MathUtils.smoothstep(power.u,.34,.89)
      rig.root.rotation.x+=roll
      rig.root.position.y+=1.18*(1-Math.cos(roll))
      rig.root.position.z-=1.18*Math.sin(roll)
    }
    rig.head.rotation.y+=awareness.gazeX*.18
    rig.head.rotation.x+=awareness.gazeY*.09
    follow.update(camera as PerspectiveCamera,motion,size.width,size.height,dt,options.reduced)
    const lens=camera as PerspectiveCamera
    if(art&&(!display||display.lab)){
      if(trip.explore.enabled)trip.explore.pose(rig,motion)
      rig.root.position.y+=trip.altitude
      ring.position.y+=trip.altitude
      rig.root.rotation.z=options.reduced?0:trip.bank
      if(engineering)systemLens(trip,lens,rig,project,dt,options.reduced||!!options.steady,motion)
      else artistLens(trip,lens,rig.root,project,dt,options.reduced||!!options.steady)
    }else if(trip?.framework&&display){
      const range=size.width/size.height<.86?14.6:12.1
      lens.position.set(motion.position.x,3.62,motion.position.y+range)
      lens.lookAt(motion.position.x,1.51,motion.position.y)
      lens.updateMatrixWorld()
    }else if(!zoned){
      const wide=MathUtils.smoothstep(seconds,3,7.5)
      const y=trip?.altitude??0
      rig.root.rotation.z=options.reduced?0:(trip?.bank??0)*(1-power.surf)
      rig.root.position.y+=y*wide
      if(ring.visible)ring.position.y+=y
      const deep=size.width<size.height
      if(trip?.free&&!options.reduced)rig.root.rotation.x+=trip.velocity.z*.011*(1-power.surf)
      if(trip?.show.active)trip.show.pose(rig)
      else if(trip?.explore.enabled)trip.explore.pose(rig,motion)
      const cx=follow.focus.x,cz=follow.focus.y
      if(trip?.explore.enabled&&!options.reduced&&!options.steady){
        lens.position.z+=trip.explore.intensity*.67
        lens.position.x+=trip.explore.direction.x*trip.explore.intensity*.23
      }
      lens.position.y+=wide*(y+5+5*(trip?.lift??0))
      lens.position.z+=wide*(deep?11:8)
      const near=Math.min(points[0].distanceTo(motion.position),points[1].distanceTo(motion.position))
      const portal=1-MathUtils.smoothstep(near,1,17)
      const board=1-MathUtils.smoothstep(sites[5].distanceTo(motion.position),0,7)
      const focus=(i:number)=>1-MathUtils.smoothstep(sites[i].distanceTo(motion.position),2,18)
      const core=focus(4),identity=focus(3),skills=focus(7),contact=focus(10)
      const gallery=focus(6)+focus(9)
      const lift=trip?.lift??0
      lens.lookAt(cx-identity*3,1.57+wide*(y+1.2+portal*7+board*2.1+core*8+identity*5+skills*3+contact*4),cz-3*wide)
      if(trip){
        trip.distance=options.reduced?trip.zoom:MathUtils.damp(trip.distance,trip.zoom,5,Math.min(dt,.1))
        const factor=1+(trip.distance-1)*wide
        project.set(cx-identity*3,1.57+wide*(y+1.2+portal*7+board*2.1+core*8+identity*5+skills*3+contact*4),cz-3*wide)
        lens.position.sub(project).multiplyScalar(factor).add(project)
        lens.position.y+=Math.max(0,factor-1)*8
        const panorama=MathUtils.smoothstep(factor,2,12)
        if(panorama){
          project.x*=1-panorama
          project.z=MathUtils.lerp(project.z,-51,panorama)
          project.y=MathUtils.lerp(project.y,10,panorama)
          lens.position.x*=1-panorama
          lens.position.z=MathUtils.lerp(lens.position.z,100,panorama)
          lens.position.y=MathUtils.lerp(lens.position.y,deep?1160:410,panorama)
        }
        if(scene.fog&&'near' in scene.fog){
          scene.fog.near=55+Math.max(0,factor-1)*38+panorama*(deep?1050:190)
          scene.fog.far=scene.fog.near+81+factor*14
        }
        lens.lookAt(project)
      }
      const home=(1-MathUtils.smoothstep(motion.position.length(),1,13))*(1-MathUtils.smoothstep(Math.abs((trip?.distance??1)-1),0,.7))*MathUtils.smoothstep(seconds,3,4.55)*(1-lift)
      if(home){
        lens.position.y=MathUtils.lerp(lens.position.y,deep?17:9.4,home)
        lens.position.z=MathUtils.lerp(lens.position.z,deep?18:25,home)
        project.y=MathUtils.lerp(project.y,deep?7:7.17,home)
        lens.lookAt(project)
        if(scene.fog&&'near' in scene.fog){scene.fog.near+=home*104;scene.fog.far+=home*104}
      }
      lens.updateMatrixWorld()
      const zoom=1-wide*(1-MathUtils.smoothstep(trip?.distance??1,2,9))*(.25+.37*portal+board*(deep?.36:.16)+core*.465+identity*.32+skills*.29+contact*.29+gallery*.13+.09*lift)+Math.min(.86,size.width/size.height)*(.73*(1-MathUtils.smoothstep(seconds,2.3,3.95))+.11*(1-MathUtils.smoothstep(seconds,6.5,7.5)))
      let composed=seconds<3?openingCamera(lens,age,size.width/size.height,zoom):MathUtils.lerp(zoom,Math.min(.71,size.width/size.height*(deep?.373:.42)),home)
      if(filming){
        director.pose(rig,ft)
        composed=director.camera(lens,rig,ft,size.width/size.height,composed)
        const far=MathUtils.smoothstep(ft,2.2,4)*(1-MathUtils.smoothstep(ft,12.6,14.7))
        if(scene.fog&&'near' in scene.fog){scene.fog.near+=far*48;scene.fog.far+=far*100}
        lens.updateMatrixWorld()
      }
      if(trip?.explore.enabled&&trip.explore.framing>.001){
        const f=trip.explore.framing
        const center=trip.explore.center
        project.copy(rig.root.position).lerp(center,.47)
        project.y=trip.altitude+1.44
        lens.position.x+=f*(project.x-motion.position.x)
        lens.position.y+=f*(trip.altitude+5-lens.position.y)
        lens.position.z+=f*(project.z+13*trip.distance-lens.position.z)
        const view=viewRay.set(0,0,-1).applyQuaternion(lens.quaternion).multiplyScalar(13).add(lens.position)
        lens.lookAt(view.lerp(project,f))
        composed=MathUtils.lerp(composed,Math.min(1.12,size.width/size.height*.77),f)
        lens.updateMatrixWorld()
      }
      if(trip&&opening===null){
        const speed=options.reduced||options.steady?0:Math.min(1,trip.velocity.length()/26+motion.speed*.035+motion.height*.065+power.impact*.06)
        composed*=1-.105*speed
        if(trip.orbit||trip.tilt){
          const target=viewRay.set(cx,y+1.63,cz)
          const d=lens.position.distanceTo(target)
          const a=trip.orbit,b=Math.min(1.49,Math.max(.05,Math.asin((lens.position.y-target.y)/d)+trip.tilt))
          lens.position.set(target.x+d*Math.sin(a)*Math.cos(b),target.y+d*Math.sin(b),target.z+d*Math.cos(a)*Math.cos(b))
          lens.lookAt(target);lens.updateMatrixWorld()
        }
      }
      if(trip?.atlas.mix){
        const a=trip.atlas,k=MathUtils.smoothstep(a.mix,0,1),aspect=size.width/size.height
        const compact=size.width<760,arc=options.reduced?0:Math.sin(a.phase*Math.PI)
        const distance=Math.max(a.expanded?19:21, (compact?24:34)/aspect)
        viewRay.set(0,0,-1).applyQuaternion(lens.quaternion).multiplyScalar(distance).add(lens.position)
        project.set(23+(compact?0:1.12)+a.focus,4.25+(compact?-distance*.024:.36)+(a.stack?.25:0),-28.6)
        const x=project.x,y=project.y
        project.set(x+(.38+arc*.11)*distance,y+.204*distance,-28.6+distance)
        lens.position.lerp(project,k)
        project.set(x,y,-28.6)
        lens.lookAt(viewRay.lerp(project,k));lens.updateMatrixWorld()
        composed=MathUtils.lerp(composed,1,k)
        a.camera=lens
      }
      if(trip?.show.active)composed=trip.show.camera(lens,composed)
      if(lens.zoom!==composed){lens.zoom=composed;lens.updateProjectionMatrix()}
    }
    if(trip?.eclipse.perform){
      const f=trip.eclipse.phase,arm=rig.limbs[1]
      const lift=MathUtils.smoothstep(f,0,.27)*(1-MathUtils.smoothstep(f,.46,.86))
      const reach=MathUtils.smoothstep(f,.22,.43)*(1-MathUtils.smoothstep(f,.54,.86))
      rig.head.rotation.x+=.14*lift-.24*reach
      arm.hand.y+=.63*lift+.13*reach;arm.hand.x+=.48*reach;arm.hand.z+=.47*(lift-reach)
      arm.elbow.x+=.22*reach;arm.elbow.y+=.29*lift;arm.update()
    }
    awareness.present(rig,options.reduced||options.interactions===false?'':display&&!display.lab?'work'+display.step+display.technical:trip?.show.active?'show'+trip.show.id+'-'+trip.show.index:'',Math.min(.1,dt))
    if(ambient){
      awareness.pose(rig,trip)
      if(!options.steady&&awareness.frame>.001&&trip?.zoom===1&&!trip.orbit&&!trip.tilt){
        lens.position.lerp(rig.root.position,.018*awareness.frame)
        lens.updateMatrixWorld()
      }
    }
    if(trip)sonic.core?.frame(motion,trip,camera,rig.root.position,opening===null?-1:opening===Infinity?-2:Math.max(0,(performance.now()-opening)/1000),!!options.vision,awareness.event,!!display,!!display?.fusion,display?.step??-1,!!corridor?.pending,options.reduced||options.quality==='Low',dt)
    if(display){
      const compact=size.width<=760||size.width/size.height<1.12
      const previousProgress=progress.current
      const direction=display.closing?-1:1
      progress.current=options.reduced||trip?.runtime.skip?Number(!display.closing):
        MathUtils.clamp(progress.current+direction*dt/(display.fusion?(display.closing?.64:1.24):display.closing?.38:engineering?(trip?.runtime.repeatView?.35:3.1):.68),0,1)
      if(display.fusion&&!options.reduced&&previousProgress<.62&&progress.current>=.62)motion.pose('Trace')
      const k=MathUtils.smoothstep(progress.current,0,1)
      lens.zoom=compact?1-.5*k:1
      lens.setViewOffset(size.width,size.height,size.width*(display.fusion?(compact?.36:.40):compact?.32:.355)*k,size.height*(compact&&size.height>550?.263:0)*k,size.width,size.height)
      gates.current!.scale.setScalar(1-k)
    }else if(lens.view?.enabled){
      progress.current=0
      lens.zoom=1
      lens.clearViewOffset()
    }
    if(corridor?.pending){
      corridor.update(rig,lens)
      if(corridor.progress>.28)platform.current!.visible=false
      if(trip) {
        corridor.bg.lerp(trip.eclipse.tint.setHex(0x121723),trip.eclipse.mix)
        rig.vision(intensity.current,0,trip.eclipse.mix)
      }
      scene.background=corridor.bg
    }else if(corridor&&scene.background===corridor.bg){
      scene.background=null;rig.setForm(options.form??'Origin',trip?.framework)
    }
    points.forEach((point,i)=>{
      const button=labels[i]
      if(!button)return
      if(!zoned){
        project.set(point.x,22,point.y+4).project(camera)
        button.hidden=!!trip?.orbit||!!trip?.tilt||(filming?ft<10.81||ft>12.94&&ft<15.23:seconds<6.5)||motion.position.length()>7||Math.abs(project.x)>.91||project.z>1||(trip?.distance??1)>1.55
        button.style.left=MathUtils.clamp((1+project.x)*size.width/2,61,size.width-61)+'px'
        button.style.top=(1-project.y)*50+'%'
        return
      }
      const lift=universe.response(point)
      const offset=Math.round(lift*4)
      const label=button.lastElementChild as HTMLElement|null
      const translate=offset?'0px '+(-offset)+'px':''
      if(label&&label.style.translate!==translate)label.style.translate=translate
      project.set(point.x,(zoned?1.12:1.32)*scale,point.y)
      const radius=Math.max(zoned?23:34,(engineering&&i===1?.72:1)*scale*size.height/(.555*camera.position.distanceTo(project)))
      project.project(camera)
      const x=(project.x+1)*size.width/2,y=(1-project.y)*size.height/2
      const hide=zoned?
        elapsed<1.55||(zone.active>=0&&(zone.active!==i||!zone.openProjects))||x<40||x>size.width-40||y<(engineering?60:80)||y+radius>size.height-62||motion.position.distanceTo(point)<.9*scale:
        seconds<7||x<42||x>size.width-42||y<80||y+radius*1.82>size.height-(size.height<540?50:75)||motion.position.distanceTo(point)<.85*scale
      if(button.hidden!==hide)button.hidden=hide
      const transform='translate('+Math.round(x)+'px, '+Math.round(y)+'px) translate(-50%,-50%)'
      const value=Math.round(radius)+'px'
      if(button.style.getPropertyValue('--radius')!==value)button.style.setProperty('--radius',value)
      if(button.style.transform!==transform)button.style.transform=transform
    })
    if(previous.current!==motion.state){
      previous.current=motion.state
      status(motion.state)
    }
  })
  const Station=engineering?Circuit:Studio
  return <>
    {trip&&<fog attach="fog" args={engineering?["#0b151f",62,166]:art?["#f3e8fa",85,212]:["#f3f2ef",24,105]}/>}
    <hemisphereLight intensity={engineering?2.1:art?2.55:1.53} color={art?'#fff7ff':'white'} groundColor={engineering?'#526479':art?'#c7aecb':trip?"#edeae5":"#ffffff"}/>
    <directionalLight position={art?[6,9,4]:[-4,7,4]} intensity={art?1.42:2.3}/>
    <mesh ref={ripple} visible={false} rotation-x={-Math.PI/2}>
      <ringGeometry args={[.984,1,64]}/>
      <meshBasicMaterial transparent depthWrite={false} color={engineering?'#22d3ee':'#6548f5'}/>
    </mesh>
    <group ref={platform}>{trip?.framework?<Framework trip={trip} presenting={!!display&&!display.lab} finished={zone!.finished} vision={!!options.vision} low={options.quality==="Low"} reduced={options.reduced}/>:art?<Imaginarium trip={trip} hidden={!!display&&!display.lab} finished={zone!.finished} vision={!!options.vision} low={options.quality==="Low"} reduced={options.reduced}/>:trip&&<Landscape vision={!!options.vision} trip={trip} reduced={options.reduced} low={options.quality==="Low"} opening={opening}/> }<Floor presenting={engineering&&!!display&&!display.lab} trip={trip} paper={zoned&&!engineering} dark={engineering} rig={rig} motion={motion} follow={follow}/>
      <group ref={gates}><group name="core">{engineering&&!trip?<SystemCore/>:zoned&&!art&&<Core/>}</group>{!art&&points.map((point,i)=>zone?<Station universe={universe} vision={!!options.vision} key={i} index={i} point={point} scale={scale} motion={motion} finished={zone.finished[i]} active={zone.active} reduced={options.reduced}/>:<Portal universe={universe} vision={!!options.vision} key={i} reduced={options.reduced} code={i===1} at={point} scale={scale} motion={motion}/>)}</group>
    </group>
    {display?.fusion&&<Echo rig={rig} dark={engineering} progress={progress}/>}
    {display&&!display.lab&&zone&&<Display fusion={display.fusion} dark={engineering} reduced={options.reduced} vision={!!options.vision} index={zone.active} step={display.step} technical={display.technical} progress={progress}/>}
    <Genesis corridor={corridor} director={director} expedition={trip} pointing={awareness} {...{rig,motion,options,opening,zone,display,progress,points,scale,platform,labels}}/>
    <group ref={body}><primitive object={rig.root}/></group>
  </>
}
export default function Stage(props:SceneProps){
  const labels=useRef<(HTMLButtonElement|null)[]>([])
  return <><Canvas dpr={props.options.quality==='Low'?.75:props.options.quality==='Medium'?1:[1,1.5]} frameloop={props.options.paused?'demand':'always'} camera={{position:[0,5.8,11],fov:31}} onCreated={({camera})=>camera.lookAt(0,1.2,0)}>
    <World {...props} labels={labels.current}/>
  </Canvas>
  {props.expedition?.creative?null:props.zone?(props.options.form==='Engineer'?systems:studios).map((studio,i)=><button key={studio.name} className="gate zone" hidden ref={el=>{labels.current[i]=el}}
    aria-label={props.zone?.active===i?'Open '+studio.name+' projects':'Visit '+studio.name}
    onClick={props.zone?.active===i?props.zone.openProjects:()=>props.controls.current?.go(i)}>
    {props.zone?.active===i?<span>Projects ↗</span>:<>
    {props.options.form==='Engineer'&&<code aria-hidden="true">{['</>','{}','[]','ƒ','Δ','::','λ'][i]}</code>}
    <span><small>{props.options.form==='Engineer'?(i+1).toString(2).padStart(3,'0'):'0'+(i+1)}</small>{studio.name}{props.zone?.finished[i]?' ✓':''}</span></>}</button>):props.expedition?marks.map((m,i)=><button key={m.id} hidden data-scout={i} className="world-title" ref={el=>{labels.current[i]=el}} onClick={()=>props.controls.current?.go(i)}>{m.name} ↗<small>{i?"Development":"Design"} Universe</small></button>):marks.map((mark,i)=><button key={mark.id} className="gate" hidden ref={el=>{labels.current[i]=el}}
    aria-label={'Visit '+mark.name} onClick={()=>props.controls.current?.go(i)}>
    <svg aria-hidden="true" width="42" height="42" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      {i?<path d="M13 12l-9 8 9 8m14-16 9 8-9 8M24 6l-8 28"/>:<g transform="rotate(-45 20 20)"><path d="M20 3L9 21l5 9h12l5-9L20 3v14M13 30v5h14v-5"/><circle cx="20" cy="20" r="3"/></g>}
    </svg>
    <span>{mark.name} <b>↗</b><small>{mark.text}</small></span></button>)}
  </>
}

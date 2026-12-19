import {Markers,useOwnedGeometry} from './vision'
import {binaryTarget,matter,type Universe} from './living'
import {useFrame} from '@react-three/fiber'
import {useLayoutEffect,useMemo,useRef} from 'react'
import * as T from 'three'
import type {Motion} from './controller'

const cyan='#22d3ee',silver='#c6c9d4',dim='#727781'
type Point=[number,number,number]
function segments(){
  const vertices:number[]=[],colors:number[]=[]
  const color=new T.Color()
  function edge(a:Point,b:Point,tint=silver){
    color.set(tint)
    vertices.push(...a,...b)
    for(let k=0;k<2;k++)colors.push(color.r,color.g,color.b)
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,tint=silver){
    const corners=Array.from({length:8},(_,i):Point=>[x+(i&1?w:-w)/2,y+(i&2?h:-h)/2,z+(i&4?d:-d)/2])
    corners.forEach((p,i)=>{for(const n of [1,2,4])if(!(i&n))edge(p,corners[i+n],tint)})
  }
  function build(){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    return geometry
  }
  return {edge,box,build}
}

export function structure(i:number){
  const {edge,box,build}=segments()
  switch(i){
    case 0: // viewport and component tree
      for(let k=0;k<3;k++)box(0,0,-.39*k,1.78,1.28,.055,k?dim:silver)
      box(-.52,-.12,.06,.44,.8,.05,cyan)
      box(.27,.1,.06,.89,.36,.05)
      box(.27,-.36,.06,.89,.3,.05)
      edge([-.87,.4,.04],[.87,.4,.04])
      break
    case 1: // processor
      box(0,0,0,1.19,1.19,1.19)
      box(0,0,0,.72,.72,.72,cyan)
      for(let k=-2;k<=2;k++)for(const sign of [-1,1]){
        edge([sign*.6,k*.2,0],[sign*.91,k*.2,0],dim)
        edge([k*.2,sign*.6,0],[k*.2,sign*.91,0],dim)
      }
      break
    case 2:
      for(const layer of [-1,0,1]){
        box(0,layer*.52,0,1.42,.13,1.32,layer? silver:cyan)
        for(let k=-2;k<=2;k++)edge([-.69,.07+layer*.52,k*.22],[.69,.07+layer*.52,k*.22],dim)
      }
      break
    case 3: // inference graph
      for(const column of [-1,0,1]){
        const count=column===0?5:3
        for(let k=0;k<count;k++){
          const y=(k-(count-1)/2)*.39
          box(column*.74,y,0,.115,.115,.115,column?'#a78bfa':cyan)
          if(column)for(let j=-2;j<=2;j++)edge([column*.74,y,0],[0,j*.39,0],'#8776bc')
        }
      }
      break
    case 4:
      for(let k=0;k<12;k++)for(let n=0;n<40;n++){
        const v=(a:number):Point=>[.81*Math.sin(a)*Math.cos(k*Math.PI/12),.81*Math.cos(a),.81*Math.sin(a)*Math.sin(k*Math.PI/12)]
        edge(v(n*Math.PI/20),v((n+1)*Math.PI/20),k%3?dim:silver)
        if(!k)edge([1.1*Math.sin(n*Math.PI/20),0,1.1*Math.cos(n*Math.PI/20)],[1.1*Math.sin((n+1)*Math.PI/20),0,1.1*Math.cos((n+1)*Math.PI/20)],cyan)
      }
      break
    case 5:
      for(const x of [-.47,.47])for(const z of [-.47,.47]){
        box(x,-.37,z,.62,.62,.62)
        edge([x,-.06,z],[0,.39,0],dim)
      }
      box(0,.54,0,.66,.66,.66,cyan)
      break
    case 6:
      for(let j=0;j<13;j++)for(let k=0;k<12;k++){
        const v=(a:number,b:number):Point=>[(a-6)*.145,.42*Math.sin(a*.51)*Math.cos(b*.51),(b-6)*.145]
        edge(v(j,k),v(j,k+1),j%3?dim:cyan)
        edge(v(k,j),v(k+1,j),silver)
      }
  }
  return build()
}
function Wires({geometry}:{geometry:T.BufferGeometry}){
  useOwnedGeometry(geometry)
  return <lineSegments geometry={geometry}><lineBasicMaterial vertexColors/></lineSegments>
}
function Packet({size=.09}:{size?:number}){
  return <mesh><boxGeometry args={[size,size,size]}/><meshBasicMaterial color={cyan}/></mesh>
}

export function SystemCore(){
  const grid=useMemo(()=>{
    const {edge,build}=segments()
    for(const radius of [1.11,1.23,1.37])for(let j=0;j<8;j++){
      const p=(n:number):Point=>[Math.sin((n+.5)*Math.PI/4)*radius,.018,Math.cos((n+.5)*Math.PI/4)*radius]
      edge(p(j),p(j+1),radius===1.23?cyan:dim)
    }
    return build()
  },[])
  return <Wires geometry={grid}/>
}

export function Circuit({universe,vision,point,index,scale,motion,finished,active,reduced}:{universe:Universe,vision:boolean,point:T.Vector2,index:number,scale:number,motion:Motion,finished:boolean,active:number,reduced:boolean}){
  const shape=useMemo(()=>binaryTarget(structure(index),index),[index])
  useOwnedGeometry(shape)
  const center=useRef<T.Group>(null)
  const wire=useRef<T.LineSegments>(null)
  useLayoutEffect(()=>{wire.current?.updateMorphTargets()},[shape])
  const transition=useRef({selected:false,finished:false,progress:1})
  const unit=useRef<T.Group>(null),packet=useRef<T.Group>(null),signal=useRef<T.Group>(null)
  const route=useMemo(()=>{
    const {edge,build}=segments()
    const {x,y:z}=point
    const corners:Point[]=[[0,.016,0],[x*.53,.016,z*.32],[x,.016,z*.32],[x,.016,z]]
    const path=new T.CurvePath<T.Vector3>()
    for(let i=1;i<corners.length;i++){
      const a=corners[i-1],b=corners[i]
      if(a[0]===b[0]&&a[2]===b[2])continue
      edge(a,b,finished||vision?cyan:'#377481')
      path.add(new T.LineCurve3(new T.Vector3(...a),new T.Vector3(...b)))
    }
    return {geometry:build(),path}
  },[point,finished,vision])
  const markers=useMemo(()=>route.path.curves.map(segment=>segment.getPoint(1)),[route])
  const links=useMemo(()=>{
    const {edge,box,build}=segments()
    for(let j=-1;j<=1;j++){
      box(0,j*.94,.02,.21,.21,.21,cyan)
      if(j)edge([0,0,0],[0,j*.94,0],cyan)
    }
    return build()
  },[])
  useFrame((_,dt)=>{
    const t=reduced?0:motion.age
    const state=transition.current
    const selected=active===index
    if(selected!==state.selected||finished!==state.finished){
      state.progress=0
      state.selected=selected
      state.finished=finished
    }
    state.progress=universe.quiet?1:Math.min(1,state.progress+dt*1.05)
    const digit=matter(state.progress)
    const weights=wire.current?.morphTargetInfluences
    if(weights)weights[0]=digit
    center.current!.scale.setScalar(1-digit*.95)
    const wave=universe.response(point)
    packet.current!.scale.setScalar(1+wave+universe.travel)
    route.path.getPoint(universe.along(index),packet.current!.position)
    const group=unit.current!
    const near=T.MathUtils.smoothstep(motion.position.distanceTo(point)/scale,.36,1.15)
    const k=reduced?1:1-Math.exp(-7*dt)
    group.scale.setScalar(group.scale.x+((active===index?1.25:index===1?.8:.97)*near-group.scale.x)*k)
    const yaw=(point.x>0?-.45:.48)+.12*Math.sin(t*.64+index)
    group.rotation.y+=((finished?yaw*.34:yaw)-group.rotation.y)*k
    group.scale.z*=1+wave*.14
    wire.current!.rotation.y=-group.rotation.y*digit
    if(signal.current)signal.current.position.y=((t*.77+.5)%1-.5)*1.88
  })
  return <>
    <group name={"route"+index} userData={{curve:route.path}}><Wires geometry={route.geometry}/></group>
    {vision&&<Markers points={markers} size={[.09,.09,.09]} color={cyan}/>}
    <group name={"marker"+index} ref={packet}><Packet size={.066}/></group>
    <group name={"base"+index} position={[point.x,0,point.y]} scale={scale} visible={active<0||active===index}>
      <mesh rotation-x={-Math.PI/2} position-y={.022}>
        <ringGeometry args={[.66,.684,6]}/><meshBasicMaterial color={finished?cyan:dim}/>
      </mesh>
      <group name={"station"+index} ref={unit} position-y={1.12} rotation-x={index===0||index===3?-.26:.08}>
        <lineSegments ref={wire} geometry={shape}><lineBasicMaterial vertexColors/></lineSegments>
        <group ref={center}><Packet size={finished?.33:.15}/></group>
        {(vision||finished)&&<group rotation-z={-Math.PI/2} position-z={.54}><Wires geometry={links}/><group ref={signal}><Packet size={.14}/></group></group>}
      </group>
    </group>
  </>
}

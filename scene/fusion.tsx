import {useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {strokePoint,type Rig} from './rig'

// Only the lightweight pose transforms and tinted materials belong to the reflection.
export function reflection(rig:Rig,dark:boolean){
  const root=rig.root.clone()
  const sources:T.Object3D[]=[]
  const pairs:[T.Object3D,T.Object3D][]=[]
  const inks=new Map<T.Material,T.MeshBasicMaterial>()
  rig.root.traverse(o=>sources.push(o))
  root.traverse(o=>{
    const source=sources[pairs.length]
    pairs.push([o,source])
    if(!(o instanceof T.Mesh))return
    const m=o.material
    if(!inks.has(m))inks.set(m,new T.MeshBasicMaterial({
      color:source===rig.head.children[0]?(dark?0x18181b:0xf9f9f6):(dark?0xb69aff:0x00768a),
      side:m.side,transparent:true,depthWrite:!m.transparent
    }))
    o.material=inks.get(m)
  })
  const mirroredLine=pairs.find(([,source])=>source===rig.line)![0]
  root.remove(mirroredLine)
  const stroke=new T.BufferAttribute(new Float32Array(15),3)
  const trace=new T.Line(new T.BufferGeometry().setAttribute('position',stroke),
    new T.LineBasicMaterial({color:dark?0xb69aff:0x00768a,transparent:true}))
  trace.frustumCulled=false
  root.add(trace)
  const knot=new T.Vector3()
  return {root,sync(k:number){
    for(const [o,s] of pairs){
      o.position.copy(s.position)
      o.quaternion.copy(s.quaternion)
      o.scale.copy(s.scale)
      o.visible=s.visible
      if(o instanceof T.InstancedMesh&&s instanceof T.InstancedMesh&&o.parent===root){
        o.instanceMatrix.array.set(s.instanceMatrix.array)
        o.instanceMatrix.needsUpdate=true
      }
    }
    trace.visible=rig.line.visible
    if(trace.visible){
      for(let i=0;i<=4;i++)strokePoint(knot,rig.limbs[1].hand,rig.tip,i/4*rig.line.userData.amount,dark?.32:0).toArray(stroke.array,i*3)
      stroke.needsUpdate=true
      trace.material.opacity=k
    }
    root.rotation.y=-root.rotation.y-.48*k
    root.scale.x*=-1
    root.visible=k>0
    inks.forEach((ink,m)=>{ink.opacity=m.opacity*.76*k})
  },dispose(){
    for(const [o] of pairs)if(o instanceof T.InstancedMesh)o.dispose()
    trace.geometry.dispose()
    trace.material.dispose()
    inks.forEach(m=>m.dispose())
  }}
}

export function Echo({rig,dark,progress}:{rig:Rig,dark:boolean,progress:React.RefObject<number>}){
  const echo=useMemo(()=>reflection(rig,dark),[rig,dark])
  useEffect(()=>()=>echo.dispose(),[echo])
  useFrame(({camera,size})=>{
    const compact=size.width<=760||size.width/size.height<1.12
    const k=T.MathUtils.smoothstep(progress.current,0,1)
    echo.sync(k)
    camera.updateMatrixWorld()
    const point=echo.root.position
    point.y+=1.57
    point.project(camera)
    point.x+=(compact?1.44:.78)*k
    point.unproject(camera)
    point.y-=1.57
  })
  return <primitive object={echo.root} dispose={null}/>
}

// The same racing line becomes a stepped signal. Rungs reveal its construction.
export function routePoint(p:T.Vector3,u:number,lane:number,mix:number){
  const bend=Math.sin((u-.5)*Math.PI*2)
  const signal=T.MathUtils.smoothstep(u,.18,.21)-2*T.MathUtils.smoothstep(u,.48,.51)+T.MathUtils.smoothstep(u,.78,.81)
  return p.set(2*u-1,.42*T.MathUtils.lerp(bend,signal,mix)+lane*.16,
    .23*Math.cos(Math.PI*u)+lane*.09)
}

export function Track({technical,dark,reduced,vision,step}:{technical:boolean,dark:boolean,reduced:boolean,vision:boolean,step:number}){
  const mix=useRef(.5)
  const time=useRef(0)
  const group=useRef<T.Group>(null)
  const data=useMemo(()=>{
    const path=new T.BufferAttribute(new Float32Array(3*64*2*3),3)
    const ribs=new T.BufferAttribute(new Float32Array(17*2*3),3)
    const geometry=[path,ribs].map(a=>new T.BufferGeometry().setAttribute('position',a))
    const point=new T.Vector3()
    return {path,ribs,geometry,draw(value:number){
      let index=0
      for(let lane=-1;lane<=1;lane++)for(let i=0;i<64;i++)for(let j=0;j<2;j++){
        routePoint(point,(i+j)/64,lane,value).toArray(path.array,index)
        index+=3
      }
      for(let i=0;i<=16;i++)for(let j=0;j<2;j++)
        routePoint(point,i/16,j*2-1,value).toArray(ribs.array,i*6+j*3)
      path.needsUpdate=ribs.needsUpdate=true
    }}
  },[])
  useEffect(()=>()=>data.geometry.forEach(g=>g.dispose()),[data])
  useFrame((_,dt)=>{
    time.current+=dt
    const target=Number(technical)
    const previous=mix.current
    mix.current=reduced?target:T.MathUtils.damp(previous,target,4,dt)
    if(Math.abs(mix.current-target)<.001)mix.current=target
    if(previous!==mix.current||!data.path.version)data.draw(mix.current)
    const g=group.current!
    g.rotation.set(.28,-.25+.5*mix.current,.16*(1-mix.current))
    for(let i=0;i<3;i++)routePoint(g.children[i].position,.15+.35*i,0,mix.current)
    const t=T.MathUtils.smoothstep(time.current,0,2)
    routePoint(g.children[3].position,t,0,mix.current)
    g.children[3].visible=!reduced&&t<1
  })
  const cyan=dark?'#22d3ee':'#00768a',purple=dark?'#b69aff':'#6548f5'
  return <group ref={group}>
    {[0,1,2,3].map(i=><mesh key={i} scale={step===i?.135:.067}>
      {technical?<boxGeometry/>:<sphereGeometry args={[.6,12,8]}/>}
      <meshBasicMaterial color={technical?purple:cyan}/>
    </mesh>)}
    {data.geometry.map((geometry,i)=><lineSegments key={i} geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial color={technical!==!!i?cyan:purple} transparent opacity={i&&!vision?.42:1}/>
    </lineSegments>)}
  </group>
}

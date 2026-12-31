import {ground} from './geography'
import type {Universe} from './living'
import {PathGuide,useOwnedGeometry} from './vision'
import {useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import type {Motion} from './controller'

// A continuous family of ink contours, or a receding stack of square frames.
function contours(code:boolean){
  const xyz:number[]=[],rgb:number[]=[]
  const ink=new T.Color()
  function point(x:number,y:number,z:number){
    xyz.push(x,y,z)
    rgb.push(ink.r,ink.g,ink.b)
  }
  const curve=new T.CubicBezierCurve3()
  const pointOnCurve=new T.Vector3()
  for(let j=0;j<24;j++){
    const u=j/23
    if(code){
      ink.set(j%6===0?'#131821':j<12?'#08788c':'#21bdd9')
      const a=.86-.12*u,z=(.5-u)*1.48
      const corners=[[-a,-a],[a,-a],[a,a],[-a,a],[-a,-a]]
      for(let k=0;k<4;k++){
        point(corners[k][0],corners[k][1],z)
        point(corners[k+1][0],corners[k+1][1],z)
      }
    }else{
      ink.set('#4930d6').lerp(new T.Color('#9966ff'),u)
      const path=(a:number)=>new T.Vector3(
        .98*Math.cos(a)+.23*Math.sin(a)+.16*Math.cos(a*2+u*4),
        .95*Math.sin(a)+.17*Math.cos(a*2-u*3),
        .5*Math.sin(2*a+u*4))
      for(let part=0;part<8;part++){
        const a=part*Math.PI/4,b=a+Math.PI/4
        curve.v0=path(a);curve.v3=path(b)
        curve.v1=path(a+.001).sub(path(a-.001)).multiplyScalar(Math.PI/.024).add(curve.v0)
        curve.v2=path(b-.001).sub(path(b+.001)).multiplyScalar(Math.PI/.024).add(curve.v3)
        for(let k=0;k<14;k++)for(const n of [k,k+1]){
          curve.getPoint(n/14,pointOnCurve)
          point(pointOnCurve.x,pointOnCurve.y,pointOnCurve.z)
        }
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  return geometry
}

export function Portal({universe,vision,at,scale,code,motion,reduced}:{universe:Universe,vision:boolean,at:T.Vector2,scale:number,code:boolean,motion:Motion,reduced:boolean}){
  const geometry=useMemo(()=>contours(code),[code])
  const sculpture=useRef<T.Group>(null),pulse=useRef<T.Mesh>(null)
  const path=useMemo(()=>{
    const road=new T.CatmullRomCurve3(Array.from({length:33},(_,i)=>{
      const u=i/32
      return new T.Vector3(at.x+(code?0:2*Math.sin(u*Math.PI)),ground(at.x,at.y)+.05,at.y-20*u)
    }))
    return {curve:road,tube:new T.TubeGeometry(road,64,.035,5)}
  },[at])
  useOwnedGeometry(geometry)
  useOwnedGeometry(path.tube)
  useFrame(()=>{
    const t=reduced?0:motion.age
    const wave=universe.response(at)
    path.curve.getPoint(universe.along(code?1:0),pulse.current!.position)
    pulse.current!.scale.setScalar(1+universe.travel+.7*wave)
    const group=sculpture.current!
    group.rotation.z=code?0:.12*Math.sin(t*.21)
    group.rotation.y=(code?-.34:.25)+wave*.14
    group.position.y=1.32+.012*Math.sin(t*1.6)
    const near=motion.position.distanceTo(at)/scale
    group.scale.setScalar((.98+.013*Math.sin(t*.91)*Number(!reduced)+.1*(1-T.MathUtils.smoothstep(near,1,3))))
  })
  const color=code?'#087e99':'#6548f5'
  return <>
    {vision&&<PathGuide curve={path.curve} color={color}/>}
    <mesh name={code?"road1":"road0"} geometry={path.tube}><meshBasicMaterial color={color}/></mesh>
    <mesh name={code?"pulse1":"pulse0"} ref={pulse}><sphereGeometry args={[.048,12,8]}/><meshBasicMaterial color={color}/></mesh>
    <group name={code?"portal1":"portal0"} position={[at.x,ground(at.x,at.y),at.y]} scale={scale}>
      <mesh visible={false} rotation-x={-Math.PI/2} position-y={.006}>
        <ringGeometry args={[.88,.895,80]}/><meshBasicMaterial color={color}/>
      </mesh>
      <mesh visible={false} rotation-x={-Math.PI/2} position-y={.004}>
        <circleGeometry args={[.88,64]}/><meshBasicMaterial color={color} transparent opacity={.055}/>
      </mesh>
      <group rotation={[code?-.08:-.21,code?-.47:.25,0 ]} ref={sculpture} position-z={-.63}>
        <lineSegments geometry={geometry}>
          <lineBasicMaterial vertexColors transparent opacity={.86}/>
        </lineSegments>
        {[[1.13,.76,.16,.074],[-.86,.99,.24,.045],[-1.22,-.42,.12,.094],[.95,-.97,.28,.044]].map(([x,y,z,r],i)=>
          <mesh key={i} position={[x,y,z]} rotation={[.2,.4,.22]} scale={r*.38}>
            {code?<boxGeometry args={[1.7,1.7,1.7]}/>:<sphereGeometry args={[1,20,16]}/>}
            <meshStandardMaterial color={code?(i%2?'#131821':'#22d3ee'):['#7658d2','#202124','#7658d2','#7658d2'][i]}/>
          </mesh>)}
      </group>
    </group>
  </>
}

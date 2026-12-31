import {useEffect,useLayoutEffect,useMemo,useRef} from 'react'
import * as T from 'three'

// Geometry supplied as a prop is not an independently mounted Fiber child.
export function useOwnedGeometry(geometry:T.BufferGeometry){
  useEffect(()=>()=>geometry.dispose(),[geometry])
}

export function Markers({points,size,color}:{points:T.Vector3[],size:[number,number,number],color:string}){
  const batch=useRef<T.InstancedMesh>(null)
  useLayoutEffect(()=>{
    const mesh=batch.current!
    const matrix=new T.Matrix4()
    points.forEach((p,i)=>mesh.setMatrixAt(i,matrix.setPosition(p)))
    mesh.instanceMatrix.needsUpdate=true
    mesh.computeBoundingSphere()
  },[points])
  return <instancedMesh ref={batch} args={[undefined,undefined,points.length]}>
    <boxGeometry args={size}/><meshBasicMaterial color={color}/>
  </instancedMesh>
}

export function PathGuide({curve,color,handles=false}:{
  curve:T.CubicBezierCurve3|T.CatmullRomCurve3,color:string,handles?:boolean
}){
  const lines=useMemo(()=>{
    const pairs:T.Vector3[]=[]
    if(handles&&curve instanceof T.CubicBezierCurve3)pairs.push(curve.v0,curve.v1,curve.v2,curve.v3)
    else pairs.push(curve.getPoint(1),curve.getPoint(1).setY(1.28))
    for(let i=1;i<9;i++){
      const t=i/10
      const point=curve.getPoint(t)
      const tangent=curve.getTangent(t)
      const normal=new T.Vector3(-tangent.z,0,tangent.x)
      for(const side of [-1,1]){
        const end=point.clone().addScaledVector(normal,side*.065)
        if(!handles)end.addScaledVector(tangent,-.09)
        pairs.push(point,end)
      }
    }
    return new T.BufferGeometry().setFromPoints(pairs)
  },[curve,handles])
  useOwnedGeometry(lines)
  const anchors=handles&&curve instanceof T.CubicBezierCurve3?[curve.v1,curve.v2,curve.v3]:[curve.getPoint(1)]
  return <group position-y={.014}>
    <lineSegments geometry={lines}><lineBasicMaterial color={color}/></lineSegments>
    <Markers points={anchors} size={[.08,.035,.08]} color={color}/>
  </group>
}

export function Registration({width=2,height=2}){
  const guides=useMemo(()=>{
    const points:T.Vector3[]=[]
    for(let i=-2;i<=2;i++){
      points.push(new T.Vector3(i/4,-.54,0),new T.Vector3(i/4,.54,0),
        new T.Vector3(-.54,i/4,0),new T.Vector3(.54,i/4,0))
    }
    return new T.BufferGeometry().setFromPoints(points)
  },[])
  useOwnedGeometry(guides)
  const corners=useMemo(()=>[-1,1].flatMap(x=>[-1,1].map(y=>new T.Vector3(x*.5,y*.5,0))),[])
  return <group scale={[width,height,1]}>
    <lineSegments geometry={guides}><lineBasicMaterial color="#6548f5" transparent opacity={.55}/></lineSegments>
    <Markers points={corners} size={[.026,.026,.01]} color="#6548f5"/>
  </group>
}

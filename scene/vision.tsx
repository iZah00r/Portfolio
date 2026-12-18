import {useMemo} from 'react'
import * as T from 'three'

export function PathGuide({curve,color,handles=false}:{
  curve:T.CubicBezierCurve3,color:string,handles?:boolean
}){
  const lines=useMemo(()=>{
    const pairs:T.Vector3[]=[]
    if(handles)pairs.push(curve.v0,curve.v1,curve.v2,curve.v3)
    else pairs.push(curve.v3,curve.v3.clone().setY(1.28))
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
  const anchors=handles?[curve.v1,curve.v2,curve.v3]:[curve.v3]
  return <group position-y={.014}>
    <lineSegments geometry={lines}><lineBasicMaterial color={color}/></lineSegments>
    {anchors.map((p,i)=><mesh key={i} position={p}>
      <boxGeometry args={[.08,.035,.08]}/><meshBasicMaterial color={color}/>
    </mesh>)}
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
  return <group scale={[width,height,1]}>
    <lineSegments geometry={guides}><lineBasicMaterial color="#6548f5" transparent opacity={.55}/></lineSegments>
    {[-1,1].flatMap(x=>[-1,1].map(y=><mesh key={x+','+y} position={[x*.5,y*.5,0]}>
      <boxGeometry args={[.026,.026,.01]}/><meshBasicMaterial color="#6548f5"/>
    </mesh>))}
  </group>
}

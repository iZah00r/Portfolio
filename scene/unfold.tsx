import {useEffect,useMemo,useRef,useState} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {Track} from './fusion'
import {Registration,useOwnedGeometry} from './vision'
import {structure} from './circuit'

function Artwork({step,vision}:{step:number,vision:boolean}){
  const [map,setMap]=useState<T.Texture>()
  useEffect(()=>{
    const source=document.querySelector('.unfold .source-art svg')
    if(!source)return
    const svg=source.cloneNode(true) as SVGElement
    svg.setAttribute('width','1200')
    svg.setAttribute('height','600')
    const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
    let live=true
    const texture=new T.TextureLoader().load(url,loaded=>{
      if(live)setMap(loaded)
    })
    texture.colorSpace=T.SRGBColorSpace
    return ()=>{live=false;texture.dispose()}
  },[])
  const stack=useRef<T.Group>(null)
  useFrame(()=>{
    const spread=[.045,.095,.022][step]
    stack.current!.children.slice(0,3).forEach((layer,i)=>{
      const depth=2-i
      layer.position.set(-depth*spread,depth*spread,-depth*.09)
    })
  })
  return <group ref={stack} rotation={[.06,-.23,-.045]}>
    {['#241c4e','#6548f5','#f8f7f4'].map((color,i)=>
      <mesh key={color}>
        <planeGeometry args={[2,1]}/>
        <meshBasicMaterial key={i===2&&map?'texture':'solid'} map={i===2?map:undefined} color={i===2&&map?'white':color} toneMapped={false}/>
      </mesh>)}
    {vision&&<group position-z={.012}><Registration height={1}/></group>}
  </group>
}

function Diagram({index,step,vision}:{index:number,step:number,vision:boolean}){
  const geometry=useMemo(()=>structure(index),[index])
  useOwnedGeometry(geometry)
  return <group scale={.72}>
    <lineSegments geometry={geometry} rotation={[.3,-.52+step*.24,0]}>
      <lineBasicMaterial vertexColors/>
    </lineSegments>
    {vision&&[-1,0,1].map(i=><mesh key={i} position={[i*1.25,-.4,.65]}>
      <boxGeometry args={[.013,.9,.013]}/><meshBasicMaterial color={step===i+1?'#22d3ee':'#a1a1aa'}/>
    </mesh>)}
    <mesh position={[0,-.85,.65]}><boxGeometry args={[2.5,.012,.012]}/><meshBasicMaterial color="#22d3ee"/></mesh>
    {[-1,0,1].map((x,i)=><mesh key={x} position={[x*1.25,-.85,.65]} scale={step===i?.21:.11}>
      <boxGeometry/><meshBasicMaterial color={step===i?'#22d3ee':'#a1a1aa'}/>
    </mesh>)}
  </group>
}

export function Display({fusion,dark,reduced,index,step,technical,progress,vision}:{
  fusion:boolean,dark:boolean,reduced:boolean
  vision:boolean
  index:number,step:number,technical:boolean,progress:React.RefObject<number>
}){
  const group=useRef<T.Group>(null)
  useFrame(({camera,size})=>{
    const aspect=size.width/size.height
    const compact=size.width<=760||aspect<1.12
    const k=fusion?T.MathUtils.smoothstep(progress.current,0,1):progress.current
    const height=6*2*Math.tan(31*Math.PI/360)
    const view=group.current!
    view.position.copy(camera.position)
    view.quaternion.copy(camera.quaternion)
    view.translateZ(-6)
    const zoom=compact?1-.50*k:1
    view.translateX(height*aspect*(fusion?(compact?.36:.195):compact?.43:.232)*k/zoom)
    view.translateY(height*(compact?.038:.045)*k/zoom)
    view.rotateY((1-k)*Math.PI/2)
    const width=fusion?Math.min(aspect*(compact?.43:.246),compact?.37:.66):compact?Math.min(aspect*.53,.37):Math.min(.337*aspect,.72)
    view.scale.setScalar(height*width*k/(2*zoom))
  })
  return <group name="presentation" ref={group}>
    {fusion?<Track technical={technical} dark={dark} reduced={reduced} vision={vision} step={step}/>:technical?<Diagram index={index} step={step} vision={vision}/>:<Artwork step={step} vision={vision}/>}
  </group>
}

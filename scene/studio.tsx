import type {Universe} from './living'
import {PathGuide,Registration,useOwnedGeometry} from './vision'
import {useEffect,useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import type {Motion} from './controller'

const purple='#6548f5',ink='#201e29',red='#ff5436',yellow='#f5cd47',paper='#f8f7f4'
const colors=[purple,red,purple,red,yellow,purple]

function Block({at,size,color,angle=0}:{at:[number,number,number],size:[number,number,number],color:string,angle?:number}){
  return <mesh position={at} rotation-z={angle}>
    <boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.76}/>
  </mesh>
}
function Dot({color,r,x=0,y=0,z=0}:{color:string,r:number,x?:number,y?:number,z?:number}){
  return <mesh position={[x,y,z]}><sphereGeometry args={[r,20,16]}/><meshStandardMaterial color={color}/></mesh>
}

// A single local drawing on a transparent type plane, with physical registration marks.
function TypeStudy(){
  const texture=useMemo(()=>{
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=384
    const pen=canvas.getContext('2d')!
    pen.font='bold 315px Georgia,serif'
    pen.fillStyle=ink
    pen.fillText('Aa',58,295)
    pen.lineWidth=2
    for(const y of [86,146,296]){
      pen.beginPath();pen.moveTo(8,y);pen.lineTo(504,y);pen.stroke()
    }
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    return map
  },[])
  useEffect(()=>()=>texture.dispose(),[texture])
  return <mesh><planeGeometry args={[2.32,1.74]}/><meshBasicMaterial transparent map={texture}/></mesh>
}

export function Poster({color}:{color:string}){
  return <group rotation={[0,-.32,-.16]}>
    <Block at={[.19,.04,-.19]} size={[1.24,1.65,.05]} color={ink} angle={-.11}/>
    <Block at={[0,0,0]} size={[1.28,1.7,.06]} color="#fffdf6"/>
    {Array.from({length:9},(_,i)=><Block key={i} at={[-.49+.12*i,.04,.05]} size={[.068,1.38,.02]} color={color}/>)}
    <mesh position={[-.16,.21,.09]}><circleGeometry args={[.48,56]}/><meshBasicMaterial color={red}/></mesh>
    <mesh position={[.42,-.55,.11]}><circleGeometry args={[.18,36]}/><meshBasicMaterial color={yellow}/></mesh>
  </group>
}
export function Sculpture({index,color}:{index:number,color:string}){
  switch(index){
    case 0:return <group rotation={[.02,.39,.08]}>
      <Block at={[-.13,.1,-.27]} size={[1.82,1.25,.06]} color={purple}/>
      <Block at={[0,0,0]} size={[1.84,1.22,.075]} color={ink}/>
      <Block at={[0,0,.042]} size={[1.77,1.15,.02]} color={paper}/>
      <Block at={[-.43,-.06,.09]} size={[.68,.78,.06]} color={color}/>
      <Block at={[.33,.16,.08]} size={[.73,.07,.04]} color={ink}/>
      <Block at={[.25,-.03,.08]} size={[.57,.04,.04]} color={ink}/>
      <Block at={[.3,-.33,.16]} size={[.62,.22,.09]} color={red}/>
      <Dot x={-.66} y={.46} z={.07} r={.055} color={ink}/>
    </group>
    case 1:return <group rotation-z={-.09}><TypeStudy/><Dot x={.92} y={-.4} r={.15} color={red}/>
      <Block at={[-.87,.48,.06]} size={[.17,.17,.09]} color={color}/></group>
    case 2:return <Poster color={color}/>
    case 3:return <group rotation={[.42,.45,.47]}>
      {Array.from({length:7},(_,i)=><mesh key={i} position-x={i*.21-.65} rotation-y={.32+i*.12}>
        <torusGeometry args={[.54,.023,6,48]}/><meshBasicMaterial color={i<3?purple:color}/>
      </mesh>)}<Dot x={.87} r={.265} color={red}/></group>
    case 4:return <group rotation={[.22,-.56,0]}>
      {[0,1,2].map(i=><Block key={i} at={[i*.53-.53,i*.21-.33,0]} size={[.51,.34+i*.42,.66]} color={[purple,color,ink][i]}/>)}
      <Dot x={-.04} y={.62} r={.24} color={red}/>
    </group>
    default:return <group rotation-y={.51}><mesh>
      <torusKnotGeometry args={[.56,.145,108,10,2,3]}/><meshStandardMaterial color={purple}/>
    </mesh><Dot x={.72} y={.54} r={.23} color={color}/></group>
  }
}

export function Core(){
  return <group position-y={.025}>
    <mesh rotation-x={-Math.PI/2}><ringGeometry args={[1.305,1.33,96]}/><meshBasicMaterial color={purple}/></mesh>
    {[-1,1].map(s=><group key={s} position-z={s*1.32}>
      <Block at={[0,0,0]} size={[1.45,.013,.013]} color={purple}/>
      <Block at={[0,.015,0]} size={[.105,.04,.105]} color={purple}/>
      <Dot x={-.73} r={.032} color={purple}/><Dot x={.73} r={.032} color={purple}/>
    </group>)}
  </group>
}

export function Studio({universe,vision,point,index,scale,motion,finished,active,reduced}:{universe:Universe,vision:boolean,point:T.Vector2,index:number,scale:number,motion:Motion,finished:boolean,active:number,reduced:boolean}){
  const art=useRef<T.Group>(null),pulse=useRef<T.Mesh>(null),outline=useRef<T.Mesh>(null)
  const amount=useRef(0)
  const pigment=useRef<T.Group>(null)
  const paint=useMemo(()=>new T.Color(colors[index]),[index])
  const neutral=useMemo(()=>new T.Color('#bcb9c4'),[])
  const materials=useRef<T.MeshStandardMaterial[]>([])
  useEffect(()=>{
    const targets:T.MeshStandardMaterial[]=[]
    pigment.current?.traverse(child=>{
      if(child instanceof T.Mesh&&child.material.color.equals(neutral))targets.push(child.material)
    })
    materials.current=targets
  },[neutral])
  const path=useMemo(()=>{
    const curve=new T.CubicBezierCurve3(new T.Vector3(0,.014,0),new T.Vector3(point.x*.65,.014,-.3),
      new T.Vector3(point.x*.25,.014,point.y),new T.Vector3(point.x,.014,point.y))
    return {curve,geometry:new T.TubeGeometry(curve,50,.009,5)}
  },[point])
  useOwnedGeometry(path.geometry)
  useFrame((_,dt)=>{
    const t=reduced?0:motion.age
    const k=reduced?1:1-Math.exp(-6*dt)
    amount.current+=((finished?1:0)-amount.current)*k
    const wave=universe.response(point)
    pulse.current!.scale.setScalar(1+wave+universe.travel)
    path.curve.getPoint(universe.along(index),pulse.current!.position)
    const layers=materials.current
    for(let i=0;i<layers.length;i++){
      const delay=i/layers.length*.44
      const blend=T.MathUtils.smoothstep(amount.current,delay,delay+.56)
      layers[i].color.lerpColors(neutral,paint,Math.max(blend,wave*.55))
    }
    pigment.current!.scale.z=1+.24*wave+.14*amount.current
    const group=art.current!,a=amount.current
    group.position.y=1.12+a*.12+(reduced?0:.055*Math.sin(t*1.65+index))
    group.rotation.y=.12*Math.sin(t*.9+index)+a*Math.PI*2
    group.rotation.z=index===5?t*.23:0
    const near=T.MathUtils.smoothstep(motion.position.distanceTo(point)/scale,.32,1.13)
    const target=near*(active===index?1.25:active<0?.95:0)
    group.scale.setScalar(group.scale.x+(target-group.scale.x)*k)
    outline.current!.rotation.z=t*.14
    outline.current!.scale.setScalar(1-a*.48)
  })
  const accent=colors[index]
  return <>
    {vision&&<PathGuide curve={path.curve} color={purple} handles/>}
    <mesh name={"route"+index} userData={{curve:path.curve}} geometry={path.geometry}><meshBasicMaterial color={finished?accent:'#9782ed'}/></mesh>
    <mesh name={"marker"+index} ref={pulse}><sphereGeometry args={[.046,10,8]}/><meshBasicMaterial color={purple}/></mesh>
    <group name={"base"+index} position={[point.x,0,point.y]} scale={scale} visible={active<0||active===index}>
      <mesh rotation-x={-Math.PI/2} position-y={.01}>
        <circleGeometry args={[.78,56]}/><meshBasicMaterial color={ink} transparent opacity={.06}/>
      </mesh>
      <group name={"station"+index} ref={art} rotation-x={-.29}>
        {vision&&<Registration/>}
        <group ref={pigment}><Sculpture index={index} color="#bcb9c4"/></group>
        <mesh ref={outline} position-z={-.41}>
          <torusGeometry args={[1.01,finished?.045:.009,6,72]}/><meshBasicMaterial color={finished?accent:'#85808e'}/>
          {[1,-1].map(s=><Block key={s} at={[s*1.01,0,0]} size={[.085,.085,.08]} color={purple}/>)}
        </mesh>
      </group>
    </group>
  </>
}

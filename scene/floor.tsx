import {useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import type {Motion} from './controller'
import type {Rig} from './rig'
import type {Follow} from './camera'

const vertexShader=`
varying vec2 pos;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  pos=p.xz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`
const fragmentShader=`
varying vec2 pos;
uniform vec2 focus;
uniform vec2 root;
uniform vec2 leftFoot;
uniform vec2 rightFoot;
uniform vec2 target;
uniform float travel;
uniform float dark;
float blob(vec2 v){return exp(-dot(v,v));}
float leg(vec2 v){return blob(v*vec2(10.,7.));}
void main(){
 vec2 grid=mat2(.8660254,.5,-.5,.8660254)*pos;
 vec2 width=max(fwidth(grid),vec2(.0001));
 vec2 line=abs(fract(grid+.5)-.5)/width;
 float fade=1.-smoothstep(2.,10.,length((pos-focus)*vec2(.77,1.)));
 float thin=1.-smoothstep(.03,.84,min(line.x,line.y));
 float crossmark=1.-smoothstep(.25,.95,min(line.x,line.y));
 float crosshair=crossmark*(1.-smoothstep(3.,4.,max(line.x,line.y)));
 float shade=fade*(thin*.094+crosshair*.19);
 vec2 d=pos-root;
 shade+=.16*blob((d-vec2(.17,-.08))*vec2(1.4,2.4));
 shade+=.34*(leg(pos-leftFoot)+leg(pos-rightFoot));
 vec3 c=vec3(.961,.961,.949)-shade;
 c=mix(c,vec3(.085,.088,.10)+shade*.33,dark);
 if(travel>.001){
   vec2 path=target-root;
   float along=clamp(dot(d,path)/max(.0001,dot(path,path)),0.,1.);
   float dist=length(d-along*path);
   float dash=step(.45,fract(along*length(path)*5.));
   float circle=abs(length(pos-target)-.21);
   float mark=max(1.-smoothstep(.009,.025,circle),1.-smoothstep(.04,.06,length(pos-target)));
   c=mix(c,vec3(.93,.28,.14),max(mark,dash*(1.-smoothstep(.005,.018,dist))));
 }
 gl_FragColor=vec4(c,1.);
}`
export function Floor({rig,motion,follow,dark}:{dark:boolean,rig:Rig,motion:Motion,follow:Follow}){
  const plane=useRef<T.Mesh>(null)
  const shader=useRef<T.ShaderMaterial>(null)
  const p=useMemo(()=>new T.Vector3(),[])
  const uniforms=useMemo(()=>({
    focus:{value:follow.focus},root:{value:motion.position},
    leftFoot:{value:new T.Vector2()},rightFoot:{value:new T.Vector2()},
    target:{value:new T.Vector2()},travel:{value:0},dark:{value:0}
  }),[follow,motion])
  useFrame(()=>{
    plane.current!.position.set(follow.focus.x,0,follow.focus.y)
    for(const [i,foot] of [uniforms.leftFoot,uniforms.rightFoot].entries()){
      rig.root.localToWorld(p.copy(rig.limbs[i].foot))
      foot.value.set(p.x,p.z)
    }
    shader.current!.uniforms.dark.value=dark?1:0
    shader.current!.uniforms.travel.value=motion.destination?1:0
    if(motion.destination) uniforms.target.value.copy(motion.destination)
  })
  return <mesh ref={plane} rotation-x={-Math.PI/2}>
    <planeGeometry args={[130,130]}/>
    <shaderMaterial ref={shader} {...{uniforms,vertexShader,fragmentShader}}/>
  </mesh>
}

function wire(i:number){
  if(i!==1){
    const form=i===0?new T.BoxGeometry(.76,.76,.76):new T.ConeGeometry(.61,.92,4)
    const edges=new T.EdgesGeometry(form)
    form.dispose()
    return edges
  }
  const vertices:T.Vector3[]=[]
  for(let k=0;k<6;k++){
    for(let j=0;j<40;j++){
      for(const angle of [j*Math.PI/20,(j+1)*Math.PI/20]){
        vertices.push(new T.Vector3(.49*Math.cos(angle),.49*Math.sin(angle),0).applyAxisAngle(new T.Vector3(0,1,0),k*Math.PI/6))
      }
    }
  }
  for(const lat of [-.3,0,.3]){
    const r=Math.sqrt(.49**2-lat**2)
    for(let j=0;j<40;j++) for(const a of [j*Math.PI/20,(j+1)*Math.PI/20])vertices.push(new T.Vector3(r*Math.cos(a),lat,r*Math.sin(a)))
  }
  return new T.BufferGeometry().setFromPoints(vertices)
}
export function Landmark({i,at,scale,motion}:{i:number,at:T.Vector2,scale:number,motion:Motion}){
  const geometry=useMemo(()=>wire(i),[i])
  const group=useRef<T.Group>(null)
  useFrame(()=>{group.current!.scale.setScalar(scale*T.MathUtils.smoothstep(motion.position.distanceTo(at),.45,1.2))})
  return <group ref={group} position={[at.x,0,at.y]} scale={scale}>
    <mesh rotation-x={-Math.PI/2} position-y={.004}>
      <circleGeometry args={[.55,56]}/><meshBasicMaterial color="#242421" transparent opacity={.055}/>
    </mesh>
    <mesh rotation-x={-Math.PI/2} position-y={.008}>
      <ringGeometry args={[.62,.635,80]}/><meshBasicMaterial color="#999994"/>
    </mesh>
    <lineSegments position-y={i===0?.54:.63} rotation-y={i===0?.52:.35} geometry={geometry}>
      <lineBasicMaterial color="#464642" transparent opacity={i===1?.62:.93}/>
    </lineSegments>
  </group>
}

import {type Expedition} from './geography'
import {useMemo,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import type {Motion} from './controller'
import type {Rig} from './rig'
import type {Follow} from './camera'

const vertexShader=`
varying vec2 pos;
uniform float terrain;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  pos=p.xz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`
const fragmentShader=`
varying vec2 pos;
uniform vec2 island;
uniform vec2 extent;
uniform vec2 focus;
uniform vec2 root;
uniform vec2 leftFoot;
uniform vec2 rightFoot;
uniform vec2 target;
uniform float travel;
uniform float build;
uniform float trace;
uniform float dark;
uniform float paper;
uniform float terrain;
uniform float presenting;
uniform float eclipse;
float blob(vec2 v){return exp(-dot(v,v));}
float leg(vec2 v){return blob(v*vec2(10.,7.));}
void main(){
 vec2 grid=mat2(.8660254,.5,-.5,.8660254)*pos;
 vec2 width=max(fwidth(grid),vec2(.0001));
 vec2 line=abs(fract(grid+.5)-.5)/width;
 float fade=1.-smoothstep(2.,10.+40.*terrain,length((pos-focus)*vec2(.77,1.)));
 float thin=1.-smoothstep(.03,.84,min(line.x,line.y));
 float crossmark=1.-smoothstep(.25,.95,min(line.x,line.y));
 float crosshair=crossmark*(1.-smoothstep(3.,4.,max(line.x,line.y)));
 float shade=fade*(thin*.094+crosshair*.19);
 shade*=1.-.7*paper;
 if(terrain>1.5&&dark>.5)shade=0.;
 float r=length(pos-island);
 if(any(greaterThan(abs(pos-island),extent)))discard;
 if(terrain>1.5 && dark<.5 && dot(pow(abs((pos-island)/extent),vec2(2.)),pow(abs((pos-island)/extent),vec2(2.)))>1.)discard;
 if(terrain>.5)shade*=.18;
 shade*=.35+.65*smoothstep(1.31,1.33,r);
 if(terrain<.5){
 shade+=.22*(1.-smoothstep(.001,.012,abs(r-1.32)));
 shade+=.24*step(.55,fract(atan(pos.y,pos.x)*16.))*(1.-smoothstep(.001,.01,abs(r-1.42)));
 shade+=.11*blob(vec2((r-1.32)*17.,0.))*step(1.32,r);
 }
 shade*=1.-smoothstep(build,build+.08,r);
 shade*=1.-.94*presenting;
 vec2 d=pos-root;
 shade+=.16*blob((d-vec2(.17,-.08))*vec2(1.4,2.4));
 shade+=.34*(leg(pos-leftFoot)+leg(pos-rightFoot));
 vec3 c=mix(mix(vec3(.961,.961,.949),vec3(.993),min(1.,terrain)),vec3(.973,.969,.957),paper)-shade;
 if(terrain>.5&&terrain<1.5){
   c=vec3(.966,.913,.886)-.32*shade-.06*length((pos-island)/extent);
   c-=.25*blob(vec2((d.x+.68)*.97,(d.y-.12+d.x*.13)*6.));
   c+=.046*blob(vec2(d.x*.35,d.y*.085));
 }
 if(terrain>1.5)c=vec3(.99,.965,1.)-shade-.055*smoothstep(1.,10.,r)-.022*blob(vec2(d.x*.28,d.y*.65))-.16*blob(vec2((d.x+.8)*1.15,(d.y-.06+d.x*.09)*7.));
 c=mix(c,vec3(.0353,.0353,.0431)+shade*.58,dark);
 if(terrain>1.5&&dark>.5){
   vec2 local=pos-island;
   vec2 gridlines=abs(fract(local/1.6+.5)-.5)/max(fwidth(local/1.6),vec2(.001));
   float seam=1.-smoothstep(0.,.6,min(gridlines.x,gridlines.y));
   c=vec3(.73,.74,.78)-shade-.043*seam-.11*length(local/extent)+.037*sin(pos.x*2.);
   c-=.25*blob(vec2((d.x+.77)*.91,(d.y-.33+.37*d.x)*4.));
 }
 vec3 deck=mix(mix(vec3(.141,.161,.196),vec3(.153,.137,.184),paper),vec3(.094,.137,.176),dark);
 vec3 night=deck+.32*(c-(dark>.5?vec3(.65):vec3(.87)))+.045*blob(d*.25);
 c=mix(c,max(vec3(.036),night),eclipse);
 if(travel>.001){
   vec2 path=target-root;
   float along=clamp(dot(d,path)/max(.0001,dot(path,path)),0.,1.);
   float dist=length(d-along*path);
   float dash=step(.45,fract(along*length(path)*5.));
   float circle=abs(length(pos-target)-.21);
   float mark=max(1.-smoothstep(.009,.025,circle),1.-smoothstep(.04,.06,length(pos-target)));
   c=mix(c,mix(vec3(.93,.28,.14),vec3(.133,.827,.933),dark),max(mark,dash*step(along,trace)*(1.-smoothstep(.005,.018,dist))));
 }
 gl_FragColor=vec4(c,1.);
}`
export function Floor({presenting,trip,rig,motion,follow,dark,paper=false}:{presenting?:boolean,trip?:Expedition,paper?:boolean,dark:boolean,rig:Rig,motion:Motion,follow:Follow}){
  const plane=useRef<T.Mesh>(null)
  const shader=useRef<T.ShaderMaterial>(null)
  const p=useMemo(()=>new T.Vector3(),[])
  const uniforms=useMemo(()=>({
    eclipse:{value:0},island:{value:new T.Vector2()},extent:{value:new T.Vector2(500,500)},build:{value:100},trace:{value:1},terrain:{value:trip?.creative?2:Number(!dark&&!paper)},focus:{value:follow.focus},root:{value:new T.Vector2()},presenting:{value:0},
    leftFoot:{value:new T.Vector2()},rightFoot:{value:new T.Vector2()},
    target:{value:new T.Vector2()},travel:{value:0},paper:{value:Number(paper)},dark:{value:0}
  }),[follow,motion,paper])
  useFrame(()=>{
    shader.current!.uniforms.eclipse.value=trip?.eclipse.mix??0
    uniforms.presenting.value=trip?.show.mix??0
    uniforms.root.value.set(rig.root.position.x,rig.root.position.z)
    if(trip){
      plane.current!.visible=!trip.creative||trip.studio.time>=3.3
      const {sites,decks,levels}=trip.map
      const p=sites[trip.current]
      plane.current!.position.set(p.x,presenting?0:levels[trip.current]+.01,p.y)
      shader.current!.uniforms.island.value.copy(p)
      if(presenting)uniforms.extent.value.set(14,12)
      else uniforms.extent.value.set(decks[trip.current][0],decks[trip.current][1])
    }else plane.current!.position.set(follow.focus.x,0,follow.focus.y)
    for(const [i,foot] of [uniforms.leftFoot,uniforms.rightFoot].entries()){
      rig.root.localToWorld(p.copy(rig.limbs[i].foot))
      foot.value.set(p.x,p.z)
    }
    shader.current!.uniforms.dark.value=dark?1:0
    shader.current!.uniforms.travel.value=motion.destination?1:0
    if(motion.destination) uniforms.target.value.copy(motion.destination)
  })
  return <mesh name="paper" ref={plane} rotation-x={-Math.PI/2}>
    <planeGeometry args={[130,130]}/>
    <shaderMaterial ref={shader} {...{uniforms,vertexShader,fragmentShader}}/>
  </mesh>
}

import {Color,DirectionalLight,HemisphereLight,MathUtils,MeshStandardMaterial,type Material,type Object3D,type Scene,type Texture} from 'three'
import type {Expedition} from './geography'

export const umbra=[
 {sky:0x11151c,fog:0x272f40,deck:0x242932,wall:0x464e5e,edge:0x717986,text:0xf0f1f5,path:0xa579ea,key:2.35,ambient:1.43},
 {sky:0x14111e,fog:0x382a46,deck:0x27232f,wall:0x453856,edge:0x9175a4,text:0xe5daf7,path:0xae7bfa,key:1.85,ambient:1.67},
 {sky:0x0c141d,fog:0x142a3a,deck:0x18232d,wall:0x334759,edge:0x5b7080,text:0xe4edf4,path:0x40d8e7,key:2.24,ambient:1.52}
]
type Surface=Material&{color:Color,map?:Texture}
type Palette=typeof umbra[number]
// Restrict substitutions to architectural finishes. Never modify media textures.
function finish(m:Surface,p:Palette){
 if(m.map)return m.map.userData.lettering?p.text:undefined
 if(m.vertexColors&&m.color.getHex()===0xffffff)return
 switch(m.color.getHex()){
 case 0xffffff:case 0xeae9e5:case 0xfff7ff:case 0xfdf6ff:case 0xc4c7d0:case 0xaab7c7:case 0xf4f1ec:return p.deck
 case 0xf0ded1:case 0xe2d1d4:case 0xe2d6d3:case 0xe8dbd9:case 0xfff8ea:case 0xdfdeda:case 0xe5d6e6:case 0xe5e1db:case 0x536172:return p.wall
 case 0xc7b4ad:case 0xcac9c6:return p.sky
 case 0x47404b:case 0x243443:return 0x3c4757
 case 0xc8b6ab:case 0xac9183:case 0x516174:case 0xdfdedb:case 0xb6b5b0:case 0xb7b6b2:return p.edge
 case 0xe3cfc1:case 0xc7cdd6:case 0xdde0ea:return p===umbra[2]?0x495f72:0x878695
 case 0xecdafa:return 0x544168
 case 0x482883:return 0xc89dff
 case 0x782acc:return 0xbc8cff
 case 0x202124:case 0x21182a:return p.text
 case 0x168ca5:case 0x36a8bb:case 0x26ccdf:return 0x40d8e7
 case 0x7658d2:case 0x993eda:case 0x8972ce:case 0x9161ce:case 0x98979c:return p.path
 case 0xaa5bdd:return 0xcc8dff
 default:return undefined
 }
}

export class Eclipse{
 private target=-1
 private start=0
 private age=0
 private duration=0
 private palette:Palette
 private fog=new Color()
 private ceiling=new Color()
 private ground=new Color()
 private light=new Color()
 private models=-1
 private finishes=new Map<Surface,{source:Color,dest:Color,metal:number,rough:number}>()
 private hemi?:HemisphereLight
 private sun?:DirectionalLight
 private lamps=[0,0]
 private ready=false
 constructor(trip:Expedition){this.palette=umbra[trip.framework?2:trip.creative?1:0]}
 private bind=(node:Object3D)=>{
   if(node instanceof HemisphereLight){
     this.hemi=node;this.lamps[0]=node.intensity;this.ceiling.copy(node.color);this.ground.copy(node.groundColor)
   }else if(node instanceof DirectionalLight){
     this.sun=node;this.lamps[1]=node.intensity;this.light.copy(node.color)
   }
   const mat=(node as Object3D&{material?:Surface|Surface[]}).material
   if(!mat)return
   if(Array.isArray(mat))mat.forEach(this.capture)
   else this.capture(mat)
 }
 private capture=(m:Surface)=>{
   if(!m.color||this.finishes.has(m))return
   const value=finish(m,this.palette)
   if(value===undefined)return
   this.finishes.set(m,{source:m.color.clone(),dest:new Color(value),metal:m instanceof MeshStandardMaterial?m.metalness:0,rough:m instanceof MeshStandardMaterial?m.roughness:1})
   m.addEventListener('dispose',this.release)
 }
 private release=(e:{target:Material})=>{
   this.finishes.delete(e.target as Surface);e.target.removeEventListener('dispose',this.release)
 }
 dispose(){
   for(const m of this.finishes.keys())m.removeEventListener('dispose',this.release)
   this.finishes.clear();this.ready=false;this.target=-1
 }
 update(scene:Scene,root:Object3D,t:Expedition,dt:number,reduced:boolean,busy:boolean){
   const state=t.eclipse,doc=document.documentElement.dataset
   const next=Number(doc.eclipse==='umbra')
   const change=next!==this.target
   const model=t.eclipse.revision
   const refresh=model!==this.models||!this.ready
   if(!change&&!refresh&&this.age>=this.duration)return false
   if(refresh){
     if(!this.ready){
       if(scene.fog)this.fog.copy(scene.fog.color)
       scene.children.forEach(o=>{if(o instanceof HemisphereLight||o instanceof DirectionalLight)this.bind(o)})
     }
     root.traverse(this.bind);this.models=model;this.ready=true
   }
   const perform=change&&this.target!==-1&&!reduced&&!busy&&performance.now()-Number(doc.shift)<600
   if(change){
     this.start=state.mix;this.age=0;this.duration=perform?1.55:0;this.target=next
   }
   if(reduced)this.duration=0
   this.age=Math.min(this.duration,this.age+dt)
   const u=this.duration?this.age/this.duration:1
   const f=state.mix=MathUtils.lerp(this.start,next,MathUtils.smoothstep(u,.15,.91))
   state.phase=u
   const p=this.palette
   if(scene.fog)scene.fog.color.copy(this.fog).lerp(state.tint.setHex(p.fog),f)
   if(this.hemi){
     this.hemi.intensity=MathUtils.lerp(this.lamps[0],p.ambient,f)
     this.hemi.color.copy(this.ceiling).lerp(state.tint.setHex(t.creative&&!t.framework?0xecdfff:0xdde8ff),f)
     this.hemi.groundColor.copy(this.ground).lerp(state.tint.setHex(p.edge),f)
   }
   if(this.sun){
     this.sun.intensity=MathUtils.lerp(this.lamps[1],p.key,f)
     this.sun.color.copy(this.light).lerp(state.tint.setHex(t.framework?0xccefff:0xffe9dc),f)
   }
   for(const [m,v] of this.finishes){
     m.color.lerpColors(v.source,v.dest,f)
     if(m instanceof MeshStandardMaterial){
       m.roughness=MathUtils.lerp(v.rough,.39,f);m.metalness=MathUtils.lerp(v.metal,.25,f)
       m.emissive.copy(v.dest).multiplyScalar(f*.23)
     }
   }
   return perform
 }
}

import * as T from 'three'
import {busWidth,strokeWidth,type Expedition} from './geography'

export function crossings(root:T.Group,trip:Expedition){
 const paper=new T.MeshBasicMaterial({toneMapped:!trip.creative,color:trip.framework?0x536172:trip.creative?0xfdf6ff:0xeae9e5,side:T.DoubleSide})
 const ink=new T.LineBasicMaterial({color:trip.framework?0x26ccdf:trip.creative?0x993eda:0x98979c})
 const paths=trip.map.spans.map(({points,id,a,b})=>{
   const side=new T.Vector3()
   const pairs=points.map((p,k)=>{
     side.subVectors(points[Math.min(k+1,64)],points[Math.max(k-1,0)])
     side.set(-side.z,0,side.x).normalize()
     const w=trip.framework?busWidth(id):trip.creative?strokeWidth(id,k/64):id===0?3.6:1.8
     return [p.clone().addScaledVector(side,-w),p.clone().addScaledVector(side,w)]
   })
   const faces=new T.BufferGeometry().setFromPoints(pairs.flat())
   const indices:number[]=[]
   for(let i=0;i<128;i+=2)indices.push(i,i+1,i+2,i+1,i+3,i+2)
   faces.setIndex(indices)
   if(trip.creative){
     const colors=[]
     for(let k=0;k<=64;k++){
       const light=.87+.13*Math.sin(k*Math.PI/64)
       colors.push(light,light*.98,light,light+.04,light+.03,light+.05)
     }
     faces.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     paper.vertexColors=true
   }
   const mesh=new T.Mesh(faces,trip.framework&&id===0?new T.MeshBasicMaterial({color:0xc4c7d0,side:T.DoubleSide}):paper)
   root.add(mesh)
   const originStairs=!trip.creative&&points[0].y!==points[64].y
   const stairs=originStairs?new T.InstancedMesh(new T.BoxGeometry(id===0?7.2:3.6,.88,points[0].distanceTo(points[64])/16+.04),new T.MeshStandardMaterial({color:'#e3cfc1'}),16):trip.framework&&points[0].y!==points[64].y?new T.InstancedMesh(new T.BoxGeometry(busWidth(id)*2,.38,Math.abs(points[64].z-points[0].z)/16+.01),new T.MeshStandardMaterial({color:0xc7cdd6}),16):null
   if(stairs){
     root.add(stairs)
     for(let j=0;j<16;j++){
       const p=points[j*4+2]
       const end=points[64]
       stairs.setMatrixAt(j,new T.Matrix4().makeRotationY(originStairs?Math.atan2(end.x-points[0].x,end.z-points[0].z):0).setPosition(p.x,p.y-(originStairs?.36:.14),p.z))
     }
   }
   if(trip.creative){
     const skin=new T.MeshBasicMaterial({color:trip.framework?0x263343:0xe5d6e6,side:T.DoubleSide})
     for(const j of [0,1]){
       const edge=new T.BufferGeometry().setFromPoints(pairs.flatMap(pair=>[pair[j],pair[j].clone().add(new T.Vector3(0,-.28,0))]))
       edge.setIndex(indices);root.add(new T.Mesh(edge,skin));mesh.userData[j]=edge
     }
   }
   const edges=[0,1].map(i=>{
     const geo=new T.BufferGeometry().setFromPoints(pairs.map(pair=>trip.framework?pair[i].clone().lerp(pair[1-i],id===0?.058:.23).add(new T.Vector3(0,.03,0)):pair[i]))
     root.add(new T.Line(geo,ink));return geo
   })
   const outline=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineDashedMaterial({color:0xbdbbc3,dashSize:.6,gapSize:.55}))
   outline.computeLineDistances();root.add(outline)
   const arrow=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-.44,0,-.55),new T.Vector3(0,0,0),new T.Vector3(.44,0,-.55)]),new T.LineBasicMaterial({color:0xca4f24}))
   arrow.position.copy(points[32]);arrow.position.y+=.14;root.add(arrow)
   return {id,a,b,stairs,mesh,faces,edges,pairs,outline,arrow}
 })
 const step=new T.BoxGeometry(2.45,.135,.79)
 const material=new T.MeshBasicMaterial({color:trip.framework?0x22b8cf:0x353338})
 const pads=trip.tips.slice(0,6).map(()=>{const pad=new T.Mesh(step,material);root.add(pad);return pad})
 let last=0
 return (t:number,sec:number,still:boolean)=>{
   const dt=Math.max(0,Math.min(.1,t-last));last=t
   let lead=0
   for(const {id,a,b,stairs,mesh,faces,edges,pairs,outline,arrow} of paths){
     const state=trip.bridge[id]
     if(trip.forging){
       const start=3.21+id*.17
       state.built=64*T.MathUtils.smoothstep(trip.forgeTime,start,start+2.94)
     }else if(still||!trip.creative&&sec>=7.5)state.built=64
     if(!trip.forging&&sec>6.5&&!trip.airborne&&state.built<64&&lead<12){
       if(!state.built&&trip.current===b)state.reverse=true
       if(state.built||trip.current===a||trip.current===b){
         state.built=Math.min(64,state.built+dt*12)
         if(state.built<64){
           const pair=pairs[state.reverse?64-Math.floor(state.built):Math.floor(state.built)]
           for(const p of pair){
             const tip=trip.tips[lead++]
             tip.point.copy(p);tip.weight=T.MathUtils.smoothstep(state.built,0,4)*(1-T.MathUtils.smoothstep(state.built,61,64))
           }
         }
       }
     }
     const n=Math.floor(state.built),start=state.reverse?64-n:0
     if(stairs)stairs.count=Math.floor(n/4)
     faces.setDrawRange(start*6,n*6)
     if(trip.creative)for(const j of [0,1])mesh.userData[j].setDrawRange(start*6,n*6)
     edges.forEach(edge=>edge.setDrawRange(start,n+1))
     const e=trip.explore
     arrow.visible=false
     if(e.enabled){
       const endpoint=trip.current===a?pairs[0][0]:trip.current===b?pairs[64][0]:null
       const dx=endpoint?endpoint.x-trip.position.x:0,dz=endpoint?endpoint.z-trip.position.y:0
       const forward=dx*e.direction.x+dz*e.direction.y
       const guide=e.next===a&&trip.current===b||e.next===b&&trip.current===a
       arrow.visible=guide
       if(guide)arrow.rotation.y=Math.atan2(trip.explore.guide.x-trip.position.x,trip.explore.guide.z-trip.position.y)
       outline.material.color.set(trip.framework?0x22b8cf:guide?0xdf491c:0xbdbbc3)
       outline.visible=n<64||guide||!!endpoint&&forward>0&&Math.hypot(dx,dz)<14&&e.intensity>.12
     }else outline.visible=n<64&&(trip.creative?sec>3:trip.forging?n>0:sec>5)
   }
   pads.forEach((pad,i)=>{
     const steps=trip.steps
     if(!steps.length){pad.visible=false;return}
     const dir=trip.movingStep||trip.stepDir||1
     const start=Math.max(0,Math.min(steps.length-6,trip.step-(dir>0?1:4)))
     const index=start+((i-start)%6+6)%6
     if(index<0||index>=steps.length)return
     const target=steps[index]
     if(pad.userData.index!==index||!pad.visible){
       pad.userData.from=pad.visible?pad.position.clone():new T.Vector3(trip.position.x,trip.altitude+1,trip.position.y)
       pad.userData.index=index;pad.userData.start=t
     }
     pad.visible=true
     const stable=Math.abs(index-trip.step)<=1
     const f=stable||still?1:T.MathUtils.smoothstep(t-pad.userData.start,0,.45)
     pad.position.lerpVectors(pad.userData.from,target,f)
     pad.position.y+=Math.sin(f*Math.PI)*1.15-.065*f
     pad.scale.setScalar(.15+.85*f)
     pad.rotation.x=(1-f)*Math.PI/2
     const next=steps[Math.min(index+1,steps.length-1)]
     pad.rotation.y=Math.atan2(next.x-pad.position.x,next.z-pad.position.z)
   })
 }
}

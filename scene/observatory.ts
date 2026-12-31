import * as T from 'three'
import {originMap,creativeMap,frameworkMap,type Expedition} from './geography'

export const charts=[originMap,creativeMap,frameworkMap]
export const worlds=['ORIGIN','STROKE','SYNTAX']
export function tier(world:number,i:number){
 const h=charts[world].levels[i]
 return world===0?h<6?0:h<16?1:2:world===1?h<4?0:h<10?1:2:h===0?0:h===3?1:2
}
const ink='#30343a',ivory='#f4f1ec',silver='#b7b6b2',violet='#9161ce',cyan='#36a8bb'
const V=T.Vector3,s=T.MathUtils.smoothstep
type Label=(g:T.Group,text:string,x:number,y:number,z:number,size:number,color?:string)=>T.Sprite
export function observatory(trip:Expedition,label:Label){
 const a=trip.atlas,root=new T.Group(),frame=new T.Group(),desk=new T.Group(),model=new T.Group()
 root.position.set(5,0,-3.6);root.add(frame,desk,model)
 const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(.34),ring=new T.TorusGeometry(.49,.055,6,32)
 const steps=new T.InstancedMesh(cube,new T.MeshStandardMaterial({color:'#c5bbae'}),16*14)
 steps.frustumCulled=false;steps.count=0;model.add(steps)
 const tread=new T.Object3D(),up=new V(0,1,0)
 let layout=''
 const arch=new T.TorusGeometry(.64,.12,6,24,Math.PI)
 const mats=new Map<string,T.MeshStandardMaterial>()
 function mat(color:string){
   if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.71,metalness:color===ink?.32:.06}))
   return mats.get(color)!
 }
 function box(parent:T.Group,x:number,y:number,z:number,w:number,h:number,d:number,color=ivory,geo:T.BufferGeometry=cube){
   const m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 const base=box(frame,0,.27,0,10.6,.54,3.2,'#e5e1db')
 box(frame,0,.09,0,10.63,.06,3.22,ink)
 for(const side of [-1,1]){
   box(frame,side*5,3.16,0,.19,5.36,.68,ink)
   box(frame,side*4.89,3.16,.26,.026,5.28,.04,silver)
 }
 box(frame,0,5.9,0,10.2,.2,.68,ink)
 const lamp=box(frame,0,5.78,.2,9.78,.025,.06,ivory)
 box(desk,0,.34,1.86,6,.68,1.22)
 box(desk,0,.8,1.86,5.98,.09,1.2,ink).rotation.x=.29
 const title=label(desk,'A T L A S   N E X U S',0,.33,2.49,.29)
 const plate=new T.Mesh(new T.PlaneGeometry(title.scale.x,title.scale.y),new T.MeshBasicMaterial({map:title.material.map,color:title.material.color,transparent:true}))
 plate.position.copy(title.position);desk.remove(title);title.material.dispose();desk.add(plate)
 for(const side of [-1,1])box(desk,side*1.95,.34,2.49,.52,.024,.03,side<0?violet:cyan)
 const controls=worlds.map((name,j)=>{
   const tag=label(desk,name,1.86*(j-1),1.03,2.32,.23,'white')
   tag.userData.pick=-2-j
   return box(desk,tag.position.x,.76,2.37,1.24,.038,.045,j===2?cyan:violet)
 })
 const matter=Array.from({length:11},(_,i)=>label(model,i%2?'1':'0',0,0,0,.21,i%2?violet:cyan))
 const marker=box(model,0,0,0,1,1,1,'#482883',new T.ConeGeometry(.15,.36,4))
 const needle=box(model,0,0,0,.05,.05,.32,ink)
 marker.rotation.z=Math.PI
 const wire=new T.MeshBasicMaterial({color:ink,wireframe:true})
 const pickables:T.Object3D[]=[...desk.children,base,...frame.children.slice(2)]
 const count=pickables.length
 const pads:Array<{group:T.Group,slab:T.Mesh,tag:T.Sprite,node:T.Mesh,home:T.Vector3}>= []
 const links:Array<{a:number,b:number,line:T.Line,points:T.Vector3[]}>= []
 const pathMat=new T.LineBasicMaterial({color:silver})
 const accent=new T.LineBasicMaterial({color:violet})
 const route=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:512},()=>new V())),new T.LineDashedMaterial({color:'#782acc',dashSize:.09,gapSize:.045,depthTest:false}))
 route.renderOrder=5;route.frustumCulled=false;model.add(route)
 const lengths=new T.BufferAttribute(new Float32Array(512),1)
 route.geometry.setAttribute('lineDistance',lengths)
 const tip=box(model,0,0,0,.09,.09,.09,violet)
 const organic=new T.Shape()
 for(let i=0;i<=48;i++){
   const angle=i*Math.PI/24,f=(n:number)=>.5*Math.sign(n)*Math.sqrt(Math.abs(n))
   organic[i?'lineTo':'moveTo'](f(Math.cos(angle)),f(Math.sin(angle)))
 }
 let soft:T.BufferGeometry|undefined
 let world=-1,stack=0,prev=0,last='',trace=0,scaleX=0,scaleZ=0,depth=0,vertical=0
 const project=(x:number,h:number,z:number)=>new V(x*scaleX,h*vertical-1.42,(z+depth)*scaleZ)
 function rebuild(w:number){
   for(const p of pads){model.remove(p.group);p.tag.material.dispose()}
   for(const l of links){model.remove(l.line);l.line.geometry.dispose()}
   pads.length=links.length=0;pickables.length=count
   trip.eclipse.revision++;world=w;last=''
   const map=charts[w],color=[ivory,'#ecdafa','#485663'][w]
   scaleX=[.074,.078,.143][w];scaleZ=w===2?.046:.023;depth=w===2?26:54;vertical=[.117,.127,.32][w]
   pathMat.color.set([silver,violet,cyan][w])
   if(w===1&&!soft)soft=new T.ExtrudeGeometry(organic,{depth:1,bevelEnabled:false}).translate(0,0,-.5).rotateX(-Math.PI/2)
   map.sites.forEach((p,i)=>{
     const group=new T.Group(),home=project(p.x,map.levels[i],p.y),[dx,dz]=map.decks[i]
     model.add(group)
     const slab=box(group,0,0,0,2*dx*scaleX,.115,2*dz*scaleZ,color,w===1?soft:cube)
     const node=box(group,0,.17,0,.12,.12,.12,w===2?cyan:violet)
     const core=i===[4,6,7][w]
     if(core){
       if(w!==1)box(group,0,.49,0,w===2?.43:1,w===2?.43:1,w===2?.43:1,w===2?cyan:ivory,w===2?cube:gem)
       if(w!==2)box(group,0,.49,0,1.36,.68,1,violet,ring).rotation.set(1,.3,.33)
       if(w!==1){
         const cage=new T.Group();group.add(cage);cage.position.y=.49;cage.rotation.z=.18
         for(const j of [-1,1]){
           box(cage,0,.36*j,0,1,.034,.045,cyan)
           box(cage,.48*j,0,0,.034,.72,.045,cyan)
         }
       }
     }else if(!w&&i===0){

       box(group,0,.07,0,1.48,1,1,violet,arch).rotation.y=.28
     }else if(!w&&i===1){
       for(const j of [-1,1])box(group,-.48+j*.44,.4,0,.105,.72,.2,ink)
       box(group,-.48,.77,0,1,.1,.2,cyan)
     }
     if(!w&&![0,1,2,4].includes(i)){
       box(group,0,.25,-dz*scaleZ,.122*dx,.45,.056,'#e5e1db')
       const n=i===6?5:i===7?6:i===9?3:1
       for(let k=0;k<n;k++)box(group,(k-(n-1)/2)*dx*.123/n,.12,.02,dx*.092/n,.19,.085,i===7?ink:i===9?'#66577a':silver)
     }
     const text=!w&&i===5?'ATLAS':map.names[i].toUpperCase()
     const tag=label(group,text,!w&&i<2?.47:0,core?-.16:i===2&&!w?-.16:!w&&i===5?.54:.31,.24,.183,ink)
     tag.material.depthTest=false;tag.renderOrder=6
     group.traverse(o=>{if(o!==group){o.userData.pick=i;pickables.push(o)}})
     pads.push({group,home,slab,tag,node})
   })
   for(const {a,b,points} of map.spans){
     const ps=points.filter((_,j)=>j%4===0).map(p=>project(p.x,p.y,p.z))
     const line=new T.Line(new T.BufferGeometry().setFromPoints(ps),pathMat)
     line.frustumCulled=false;model.add(line);links.push({a,b,line,points:ps})
   }
 }
 trip.atlas.pick=ray=>{
   for(const hit of ray.intersectObjects(pickables,false)){
     const o=hit.object
     if(o.visible&&o.parent?.visible)return o.userData.pick??-5
   }
   return -1
 }
 function update(t:number,still:boolean,build:number,distance:number){
   const dt=Math.min(.1,Math.max(0,t-prev));prev=t
   const near=distance<12,active=a.open
   lamp.material=mat(near?cyan:ivory)
   desk.scale.y=Math.max(.001,s(build,0,.32));frame.scale.y=Math.max(.001,s(build,.24,.65))
   if(build>.2&&build<.65){
     const pen=trip.tips[5],f=(build-.2)/.45*3
     pen.point.set(f<1?-5:f>2?5:-5+10*(f-1),5.9*Math.min(1,f,3-f),.35)
     root.localToWorld(pen.point);pen.weight=1
   }
   a.phase=still||!active?1:Math.min(1,a.phase+dt/(a.repeat?.84:1.83))
   if(a.phase===1&&active&&world===a.world&&a.world!==0)a.repeat=true
   if(world<0||world!==a.world&&a.phase>=.5)rebuild(a.world)
   const f=Math.min(s(build,.59,1),s(Math.abs(a.phase-.5),0,.5))
   const target=Number(active&&a.stack)
   stack=still?target:T.MathUtils.clamp(target,stack-dt/(active?.86:.36),stack+dt/(active?.86:.36))
   const spread=.41*s(stack,0,1)
   model.position.set(0,3.04,.24+a.mix*.42)
   model.rotation.y=a.angle;model.scale.setScalar(a.zoom*(.92+.08*a.mix))
   controls.forEach((m,i)=>m.visible=i===world)
   const map=charts[world],sel=a.world===world?a.selected:-1
   a.focus=T.MathUtils.lerp(a.focus,(pads[sel]?.home.x??0)*.06,still?1:Math.min(1,dt*6))
   matter.forEach((o,i)=>{
     o.visible=f<.94&&build>.35&&i<pads.length
     if(!o.visible)return
     const p=pads[i].home
     o.position.copy(p).multiplyScalar(.5+f*.5)
     o.position.y+=Math.sin(i+f*6)*(1-f)
     o.position.x+=Math.cos(i+f*6)*(1-f)
     o.material.opacity=1-f
   })
   pads.forEach(({group,home,node,slab,tag},i)=>{
     group.position.copy(home);group.position.y+=spread*(tier(world,i)-1)
     group.position.x*=.65+.35*f
     group.visible=a.layer<0||tier(world,i)===a.layer
     node.visible=build>.47&&(f<1||sel===i||a.routes)
     node.rotation.y=(1-f)*4
     node.material=mat(world===2?cyan:violet)
     slab.visible=f>.08
     slab.scale.y=.115*Math.max(.01,f)
     slab.material=a.structure?wire:mat(sel===i?'#bd8aff':world===2?'#485663':world?'#ecdafa':ivory)
     tag.visible=(active||near)&&f>.85&&!a.structure
     for(const o of group.children)if(o!==tag&&o!==node&&o!==slab)o.visible=f>.68
   })
   const signature=[world,f,spread,a.layer,a.routes,a.structure].join('/')
   if(layout!==signature){
    layout=signature
    steps.count=0;steps.visible=!a.structure
    steps.material.color.set([silver,'#c5a3e4','#718995'][world])
    for(const l of links){
     const {line,points,a:i,b:j}=l,attr=line.geometry.attributes.position
     line.visible=pads[i].group.visible&&pads[j].group.visible
     line.material=a.routes?accent:pathMat
     points.forEach((p,k)=>attr.setXYZ(k,p.x*(.65+.35*f),p.y+spread*(T.MathUtils.lerp(tier(world,i),tier(world,j),k/16)-1),p.z))
     attr.needsUpdate=true;line.geometry.setDrawRange(0,Math.ceil(17*f))
     if(line.visible)for(let k=1;k<=16*f;k++){
       const p=new V().fromBufferAttribute(attr,k-1),q=new V().fromBufferAttribute(attr,k)
       tread.position.lerpVectors(p,q,.5);tread.position.y-=.04
       tread.scale.set(world===1?.14:.095,.055+Math.abs(p.y-q.y),Math.hypot(q.x-p.x,q.z-p.z)+.01)
       tread.quaternion.setFromAxisAngle(up,Math.atan2(q.x-p.x,q.z-p.z))
       tread.updateMatrix();steps.setMatrixAt(steps.count++,tread.matrix)
     }
    }
    steps.instanceMatrix.needsUpdate=true
   }
   marker.visible=needle.visible=!world&&f>.91&&(a.layer<0||tier(0,trip.current)===a.layer)
   marker.position.copy(project(trip.position.x,trip.altitude,trip.position.y))
   marker.position.y+=.27+spread*(tier(0,trip.current)-1)
   marker.scale.setScalar(near?1.1:.8)
   needle.position.copy(marker.position);needle.rotation.y=a.yaw;needle.translateZ(.18)
   if(trip.airborne&&marker.position.y>2.25){
     needle.visible=marker.visible=false
   }
   const confirmed=trip.path.at(-1)??trip.walkingTo
   const dest=sel>=0?sel:confirmed>=0?confirmed:trip.explore.target
   route.visible=tip.visible=marker.visible&&!world&&dest>=0&&f===1&&a.layer<0
   if(route.visible){
     const key=[trip.altitude,dest,trip.current,spread,trip.position.x,trip.position.y,confirmed].join('/')
     if(last!==key){
       last=key;trace=still||confirmed>=0?1:0
       const ps=[marker.position.clone()],ids=map.itinerary(trip.current,dest)
       if(confirmed===dest&&trip.path.length){
         const start=T.MathUtils.smootherstep(trip.elapsed,trip.startLift?.05:.85,trip.duration)
         for(let i=0;i<=32;i++){
           const v=trip.sample(start+(1-start)*i/32,new V())
           ps.push(project(v.x,v.y,v.z))
         }
       }else ids.forEach((id,i)=>{
         if(i){
           const l=links.find(l=>l.a===id&&l.b===ids[i-1]||l.b===id&&l.a===ids[i-1])!
           for(let j=0;j<=16;j++)ps.push(new V().fromBufferAttribute(l.line.geometry.attributes.position,l.b===id?j:16-j))
         }
         ps.push(pads[id].group.position.clone())
       })
       const pos=route.geometry.attributes.position
       let distance=0
       ps.forEach((p,i)=>{
         if(i)distance+=p.distanceTo(ps[i-1])
         pos.setXYZ(i,p.x,p.y+.09,p.z);lengths.setX(i,distance)
       })
       pos.needsUpdate=lengths.needsUpdate=true
       route.userData.count=ps.length
     }
     trace=Math.min(1,trace+dt*2.2)
     route.material.gapSize=confirmed===dest?0:.045
     const n=Math.max(1,Math.ceil(route.userData.count*trace))
     route.geometry.setDrawRange(0,n);tip.position.fromBufferAttribute(route.geometry.attributes.position,n-1)
   }else last=''
   if((active||near&&trip.active===5||build<1)&&!trip.airborne&&!trip.walking.length&&!still){
     const n=f<1?Math.min(8,pads.length):active?3:1
     for(let j=0;j<n;j++){
       const pen=trip.tips[11-j],p=pads[(j+Math.max(0,sel))%pads.length]
       if(pen.weight||!p.group.visible)continue
       pen.point.copy(!j&&tip.visible?tip.position:matter[j].visible?matter[j].position:p.group.position);pen.point.y+=.31
       model.localToWorld(pen.point);pen.weight=active||f<1?.96:.46
     }
   }
 }
 return {root,update,dispose(){
   trip.atlas.pick=undefined;trip.atlas.camera=undefined
   for(const m of mats.values())m.dispose()
   for(const o of [soft,arch,gem,ring,wire,pathMat,accent])o?.dispose()
 }}
}

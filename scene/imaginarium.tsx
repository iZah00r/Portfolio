import * as T from 'three'
import {useMemo,useEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import type {Expedition} from './geography'
import {crossings} from './crossings'
import {disposeTree} from './geometry'
import {Sculpture} from './studio'

const {sin,cos,PI}=Math, smooth=T.MathUtils.smoothstep
const colors=['#8565df','#eb859a','#eba84e','#7454d0','#59b6a0','#8565df','#7658d2','#7658d2']
const tau=PI*2
// Ruled strips with a continuously twisting broad nib.
function stroke(path:(u:number)=>T.Vector3,width:number,n=96){
 const vertices:T.Vector3[]=[],indices:number[]=[]
 for(let k=0;k<=n;k++){
   const u=k/n,a=u*tau,p=path(u),w=width*(.03+.97*sin(PI*u)**.65)
   const v=new T.Vector3(cos(a),sin(a*1.5),sin(a)).normalize().multiplyScalar(w)
   vertices.push(p.clone().sub(v),p.clone().add(v))
   const j=k*2
   if(k)indices.push(j-2,j-1,j,j-1,j+1,j)
 }
 const surface=new T.BufferGeometry().setFromPoints(vertices)
 surface.setIndex(indices);surface.computeVertexNormals()
 return {surface,edge:new T.BufferGeometry().setFromPoints(vertices.filter((_,i)=>i%2)),path}
}
function architecture(trip:Expedition,low:boolean){
 const root=new T.Group(),routes=crossings(root,trip)
 const {sites,decks,levels,spans}=trip.map
 const signs=sites.map((p,i)=>{
   const canvas=document.createElement('canvas')
   canvas.width=768;canvas.height=96
   const ctx=canvas.getContext('2d')!
   ctx.textAlign='center';ctx.font='600 45px Space, sans-serif';ctx.fillStyle='#302841'
   ctx.fillText(trip.map.names[i],384,65,736)
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
   const label=new T.Mesh(new T.PlaneGeometry(11,1.375),new T.MeshBasicMaterial({transparent:true,map,depthWrite:false}))
   label.position.set(p.x,levels[i]+.065,p.y+5);label.rotation.x=-PI/2
   root.add(label);return label
 })
 const paper=new T.MeshStandardMaterial({color:'#ede9ff',side:T.DoubleSide,roughness:.69})
 const pencil=new T.LineBasicMaterial({color:'#ada3cb'})
 const guide=new T.LineBasicMaterial({color:'#8972ce'})
 const guides=new T.Group(),sketch=new T.Group()
 root.add(guides,sketch)
 const dot=new T.SphereGeometry(.14,8,6),violet=new T.MeshBasicMaterial({color:'#7658d2'})
 const bloom=new T.Mesh(new T.IcosahedronGeometry(1,0),violet)
 const proof=new T.Mesh(new T.PlaneGeometry(13,11),new T.MeshBasicMaterial({color:'#fffefa',side:T.DoubleSide}))
 const origin=sites[6]
 bloom.position.set(origin.x,levels[6]+8,origin.y-4)
 proof.position.set(origin.x,levels[6]+8,origin.y-10)
 root.add(bloom,proof)
 const anchor=new T.Mesh(dot,violet);anchor.position.set(1,1.55,-.4);root.add(anchor)
 const platforms=sites.map((p,i)=>{
   const [w,d]=decks[i],shape=new T.Shape()
   const bend=(n:number)=>Math.sign(n)*Math.sqrt(Math.abs(n))
   for(let k=0;k<=64;k++){
     const a=k*tau/64
     shape[k?'lineTo':'moveTo'](w*bend(cos(a)),d*bend(sin(a)))
   }
   const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.55,bevelSize:.14,bevelThickness:.12,bevelSegments:2}),paper)
   mesh.rotation.x=-PI/2;mesh.position.set(p.x,levels[i]-.68,p.y);root.add(mesh)
   const grid=new T.GridHelper(Math.min(w,d)*1.45,12,0x8469dc,0xcac1e4)
   grid.position.set(p.x,levels[i]+.035,p.y);guides.add(grid)
   return mesh
 })
 const paths=spans.map(({points})=>{
   const line=new T.Line(new T.BufferGeometry().setFromPoints(points),guide)
   line.position.y=.04;root.add(line)
   for(let k=0;k<=64;k+=16){const mark=new T.Mesh(dot,violet);mark.position.copy(points[k]);guides.add(mark)}
   return line
 })
 const bands=sites.flatMap((p,i)=>Array.from({length:i===6?4:2},(_,j)=>{
   const core=i===6,side=j%2?1:-1
   const curve=stroke(u=>{
     const a=tau*u+j*1.53
     if(core)return new T.Vector3(12*sin(a)*cos(a*.5),12+11*cos(a)+j*.8,6*sin(a*1.5)-7)
     return new T.Vector3(side*(4+u*12+3*sin(u*tau)),.18+sin(PI*u)**2*(i===7?5:6.5)-u*3,7-u*21)
   },core?2.6:i===7?.92:1.45)
   const pigment=new T.MeshStandardMaterial({side:T.DoubleSide})
   const mesh=new T.Mesh(curve.surface,paper),rim=new T.Line(curve.edge,new T.LineBasicMaterial())
   mesh.position.set(p.x,levels[i],p.y);rim.position.copy(mesh.position);root.add(mesh,rim)
   const knots=[0,.25,.5,.75,1].map(u=>curve.path(u).add(mesh.position))
   guides.add(new T.Line(new T.BufferGeometry().setFromPoints(knots),pencil))
   for(const v of knots){const m=new T.Mesh(dot,violet);m.position.copy(v);guides.add(m)}
   return {mesh,pigment,rim,i,j,curve}
 }))
 for(let i=0;i<(low?10:26);i++){
   const x=(i%2?1:-1)*(20+((i*43)%67)),y=(i*7%46)-12,z=-18-i*5
   const arc=new T.CubicBezierCurve3(new T.Vector3(x,y,z),new T.Vector3(x-26,y+24,z-8),new T.Vector3(x+23,y+10,z+8),new T.Vector3(x+8,y-6,z))
   const line=new T.Line(new T.BufferGeometry().setFromPoints(arc.getPoints(36)),pencil)
   sketch.add(line)
   const pin=new T.Mesh(dot,violet);pin.position.set(x,y,z);sketch.add(pin)
 }
 const lab=new T.InstancedMesh(new T.TorusGeometry(2.8,.043,5,56),new T.MeshBasicMaterial(),48)
 const stamp=new T.Object3D()
 root.add(lab)
 let recipe='',current=trip.active
 function update(dt:number,clock:number,still:boolean,vision:boolean,finished:boolean[]){
   const s=trip.studio,t=s.time
   if(current!==trip.active){
     current=trip.active;s.phase=0;s.playing=false;s.tool='';s.core=false
   }
   s.age+=dt
   if(s.playing&&!still){
     s.phase+=dt*(s.core?.195:.27)
     if(s.phase>=1){s.phase=1;s.playing=false}
   }
   signs.forEach((label,i)=>{
     label.visible=t>=12&&(i===7||trip.active!==i||(s.tool==='Typography'||s.core))
     const raised=i===trip.active&&(s.tool==='Typography'||s.core&&s.phase>.5)
     label.rotation.x=raised?0:-PI/2
     label.position.y=levels[i]+(raised?4:.065)
     label.position.z=sites[i].y+(raised?-2:5)
   })
   if(s.core&&trip.active!==6){s.core=false;s.playing=false;s.phase=0}
   const v=still?0:clock
   anchor.visible=t<3
   const act=s.core?s.phase:0
   proof.visible=s.core&&act>.12
   proof.scale.x=smooth(act,.12,.41)
   bloom.visible=s.core||t>=9.8&&t<13
   bloom.rotation.y=v*.44
   bloom.scale.setScalar(s.core?.32+2.3*smooth(act,.24,.42):2*sin(PI*smooth(t,9.8,13)))
   proof.material.wireframe=act<.36
   guides.visible=vision||t>3&&t<7||s.tool==='Anchor'
   sketch.visible=t>=13
   sketch.scale.y=.82+.18*smooth(t,13,15)
   platforms.forEach((m,i)=>{
     const start=i===7?1.7:3+i*.26
     m.scale.setScalar(smooth(t,start,start+1.6))
   })
   trip.tips.forEach(tip=>tip.weight=0)
   paths.forEach((line,i)=>{
     const f=smooth(t,i?3+i*.19:1.7,i?5.8+i*.19:4.1)
     trip.bridge[i].built=f*64
     line.geometry.setDrawRange(0,Math.ceil(64*f)+1)
     const tip=trip.tips[i]
     if(f>0&&f<1){tip.point.copy(spans[i].points[Math.floor(f*64)]);tip.weight=1}
   })
   routes(v,t<8?0:9,still)
   bands.forEach(({mesh,pigment,rim,i,j,curve})=>{
     const core=i===6,start=core?10+j*.26:i===7?2+j*.36:4+i*.31+j*.22
     const u=smooth(t,start,start+1.85),active=i===trip.active
     const reveal=core&&s.core?smooth(act,.14+j*.09,.5+j*.11):1
     const fill=smooth(t,11.7+i*.16,13.6+i*.16)
     const draw=active&&s.tool==='Vector Pen'?smooth(s.age,0,1.6):1
     rim.geometry.setDrawRange(0,Math.ceil(97*u*draw*reveal))
     mesh.geometry.setDrawRange(0,6*Math.floor(96*smooth(u,0.18,1)*draw*reveal))
     mesh.rotation.y=rim.rotation.y=core?v*.105:sin(v*.43+i+j)*.034
     mesh.scale.y=rim.scale.y=1+(active&&s.tool==='Shape'?.55:0)+(core&&s.core?.24*sin(v*2):0)
     const paint=active&&s.tool==='Pigment'
     const tint=finished[i]||paint||core&&s.core&&s.phase>.6
     const transport=paint?smooth(s.age,0,.9):1
     if(transport<1){
       const tip=trip.tips[j]
       tip.weight=1;tip.point.copy(curve.path(transport)).applyEuler(mesh.rotation).add(mesh.position)
     }
     rim.material.color.set('#a49eb3').lerp(violet.color,fill)
     if(tint)rim.material.color.set(s.color)
     pigment.color.set('#ede9ff').lerp(rim.material.color,transport)
     mesh.material=tint?pigment:paper
     if((u>0&&u<1)||reveal<1||draw<1||fill>0&&fill<1){
       const tip=trip.tips[(i+j*6)%12]
       tip.point.copy(curve.path(reveal<1?reveal:draw<1?draw:u<1?u:fill)).applyEuler(mesh.rotation).add(mesh.position);tip.weight=1
     }
   })
   const bend=trip.active===5?s.bend+Math.round(55*s.phase):s.bend
   const key=[s.copies,bend,s.ink].join()
   if(recipe!==key){
     recipe=key;lab.count=Math.min(48,s.copies)
     for(let i=0;i<lab.count;i++){
       stamp.rotation.set(i*.1,i*.025*bend/10,0);stamp.position.y=i*.12;stamp.updateMatrix();lab.setMatrixAt(i,stamp.matrix)
     }
     lab.instanceMatrix.needsUpdate=true;lab.material.color.set(s.ink)
   }
   lab.visible=t>9;lab.position.set(sites[5].x,levels[5]+4,sites[5].y-6);lab.rotation.y=v*.17
 }
 return {root,platforms,update,dispose(){signs.forEach(m=>m.material.map?.dispose());bands.forEach(b=>b.pigment.dispose());lab.dispose();disposeTree(root)}}
}
type Props={trip:Expedition;low:boolean;reduced:boolean;vision:boolean;finished:boolean[];hidden:boolean}
export function Imaginarium({trip,low,reduced,vision,finished,hidden}:Props){
 const world=useMemo(()=>architecture(trip,low),[trip,low])
 const pieces=useRef<T.Group>(null)
 useEffect(()=>()=>world.dispose(),[world])
 useEffect(()=>{
   const targets=[...pieces.current!.children,...world.platforms]
   trip.pickStudio=ray=>{
     if(hidden||trip.studio.time<17)return -1
     const hit=ray.intersectObjects(targets,true)[0]
     if(!hit)return -1
     let obj=hit.object
     while(obj.parent&&!targets.includes(obj))obj=obj.parent
     const index=targets.indexOf(obj)
     return index>=6?index-6:index
   }
   return ()=>{trip.pickStudio=undefined}
 },[trip,world,hidden])
 useFrame(({clock},dt)=>{
   const s=trip.studio
   world.update(Math.min(dt,.1),clock.elapsedTime,reduced,vision,finished)
   pieces.current!.children.forEach((g,i)=>{
     const active=trip.active===i,f=active?s.phase:0
     g.visible=s.time>=6+i*.38
     const study=g.children[0]
     if(i<=2)study.children.forEach((child,k)=>{
       child.position.z=child.userData.base??(child.userData.base=child.position.z)
       if(active)child.position.z+=k*.043*(s.tool==='Layers'?1:f)
     })
     if(i===4)study.children[3].position.x=-.6+1.2*f
     if(i===3)study.children[7].position.y=Math.sin(f*tau)*.55
     g.rotation.y=active&&s.tool==='Motion'&&!reduced?Math.sin(clock.elapsedTime)*.45:i===3||i===1?tau*f:0
     g.scale.set(1-(i===0?.43*f:0),1,1).multiplyScalar(4.05*smooth(s.time,6+i*.38,7.4+i*.38))
     if(i===4)study.children[3].position.y=.62+Math.sin(PI*f)*.6
     g.position.y=trip.map.levels[i]+4.65+(active&&s.tool==='Layers'?2:0)
     g.position.z=trip.map.sites[i].y-6+(i===2?f*3:0)
   })
 })
 return <group visible={!hidden}><primitive object={world.root}/><group ref={pieces}>
 {trip.map.sites.slice(0,6).map((p,i)=><group key={i} name={'station'+i} position={[p.x,trip.map.levels[i]+4,p.y-6]}>
   <Sculpture index={i} color={finished[i]?colors[i]:'#b9b0d5'}/>
   {(i===0||i===2)&&[-1,1].map(side=><group key={side} position={[side*1.9,0,-.6]} rotation-y={-side*.28} scale={.76}><Sculpture index={i} color={colors[i+2]}/></group>)}
 </group>)}
 </group></group>
}

export function artistLens(trip:Expedition,camera:T.PerspectiveCamera,root:T.Object3D,target:T.Vector3,dt:number,steady:boolean){
 const s=trip.studio,t=s.time,portrait=camera.aspect<.86
 const launch=smooth(t,1.6,5.8)-smooth(t,13,15.7)
 const sweep=smooth(t,3,7)-smooth(t,10,12)
 root.position.z-=launch*62
 root.position.y+=launch*13+5*sweep
 root.position.x+=sweep*18*sin(t*1.5)
 root.rotation.z+=launch*.3*sin(t*1.5)
 root.rotation.x+=launch*.62
 root.rotation.y+=launch*PI
 const catchAnchor=smooth(t,.6,1.4)-smooth(t,1.6,2.1)
 root.rotation.z-=catchAnchor*.18
 const wide=smooth(t,2.6,7.5)-smooth(t,13,16.9)
 trip.distance=steady?trip.zoom:T.MathUtils.damp(trip.distance,trip.zoom,5,Math.min(dt,.1))
 const d=(1+.72*(1-smooth(trip.position.distanceTo(trip.map.sites[6]),4,22)))*(portrait?39:30)*trip.distance*(1+.24*trip.lift)+wide*(portrait?127:65)
 const a=trip.orbit+wide*.47*sin(t*.54),b=T.MathUtils.clamp(.115+trip.tilt+wide*.15+trip.lift*.18,.04,1.48)
 if(s.preset===5)target.set(0,17,-70)
 else if(s.preset===1)target.set(0,6,-54)
 else target.set(root.position.x,trip.altitude+(s.preset===3?1.65:3.55)+launch*12+4*(1-smooth(trip.position.distanceTo(trip.map.sites[6]),4,22)),root.position.z-3)
 camera.position.set(target.x+d*sin(a)*cos(b),target.y+d*sin(b),target.z+d*cos(a)*cos(b))
 camera.lookAt(target);camera.updateMatrixWorld()
}

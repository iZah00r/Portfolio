import * as T from 'three'
import {useMemo,useEffect,useRef} from 'react'
import {useFrame} from '@react-three/fiber'
import type {Expedition} from './geography'
import {crossings} from './crossings'
import {disposeTree} from './geometry'
import {Folio} from './folios'

const {sin,cos,PI}=Math, smooth=T.MathUtils.smoothstep
const tau=PI*2
// Two rails describe the silhouette and the rolling face of one folded sheet.
function stroke(mark:boolean){
 const rail=(points:number[][])=>new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
 const a=rail([[-15,0,-6],[-12,5,-7],[-4,5,-10],[6,6,-13],[12,9,-11],[13,21.5,-7],[6,18.5,-5],[1,12,-3],[-3,5,0],[-8,0,1]])
 const b=rail([[-10,0,-10],[-7,3,-12],[-3,4,-13],[6,7,-9],[11,10,-6],[10,13.5,-3],[5,13.5,0],[1,11,2],[-1,4,3],[-4,0,4]])
 if(mark){
   const track=rail([[-8,0,0],[-6,6,1],[2,9,0],[-1,13,-1],[2,17,0],[8,18,1]])
   a.points=track.points
   b.points=rail([[-3,0,1],[1,2,2],[5,6,2],[2,11,2],[4,14,2],[7,14,2]]).points
 }
 const path=(u:number)=>a.getPoint(u)
 const vertices:T.Vector3[]=[],indices:number[]=[]
 for(let k=0;k<=96;k++){
   const u=k/96,j=k*2
   vertices.push(path(u),b.getPoint(u))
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
   ctx.textAlign='left';ctx.font='500 43px Arial';ctx.fillStyle='#8c21e9'
   ctx.fillText('／',0,63);ctx.fillStyle='#21182a'
   ctx.fillText(['UI','Identity','Gallery','Motion','Game Design','Parametric','Creative Core','STROKE'][i],49,62)
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
   map.userData.night=false
   const label=new T.Mesh(new T.PlaneGeometry(11,1.375),new T.MeshBasicMaterial({toneMapped:false,transparent:true,map,depthWrite:false}))
   const w=[18,10,10,18,23,23,12,12][i]
   label.scale.setScalar(w/11)
   label.position.set(p.x+w/2-[8,3.1,7.35,10.8,10,10,0,0][i],levels[i]+[5.8,4.3,3.45,4.24,5.5,6.6,4,4][i],p.y-2)
   root.add(label);return label
 })
 const paper=new T.MeshStandardMaterial({toneMapped:false,color:'#fff7ff',side:T.DoubleSide,roughness:.69})
 const pencil=new T.LineBasicMaterial({color:'#c1a4e2',transparent:true,opacity:.23})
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
 const shade=document.createElement('canvas')
 shade.width=shade.height=128
 const brush=shade.getContext('2d')!,fade=brush.createRadialGradient(64,64,1,64,64,64)
 fade.addColorStop(0,'rgba(67,27,95,.38)');fade.addColorStop(.48,'rgba(69,35,103,.14)');fade.addColorStop(1,'rgba(83,38,103,0)')
 brush.fillStyle=fade;brush.fillRect(0,0,128,128)
 const shadowMap=new T.CanvasTexture(shade)
 const shadow=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shadowMap})
 const contact=sites.slice(0,7).map((p,i)=>{
   const o=new T.Mesh(new T.PlaneGeometry(i===6?20:decks[i][0]*1.5,4),shadow)
   o.rotation.x=-PI/2;o.position.set(p.x-.6,levels[i]+.04,p.y-3.9);root.add(o);return o
 })
 const anchor=new T.Mesh(dot,violet);anchor.position.set(1,1.55,-.4);root.add(anchor)
 const platforms=sites.map((p,i)=>{
   const [w,d]=decks[i],shape=new T.Shape()
   const bend=(n:number)=>Math.sign(n)*Math.sqrt(Math.abs(n))
   for(let k=0;k<=64;k++){
     const a=k*tau/64
     shape[k?'lineTo':'moveTo'](w*bend(cos(a)),d*bend(sin(a)))
   }
   const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.22,bevelSize:.055,bevelThickness:.05,bevelSegments:2}),paper)
   mesh.rotation.x=-PI/2;mesh.position.set(p.x,levels[i]-.28,p.y);root.add(mesh)
   const lip=new T.LineLoop(new T.BufferGeometry().setFromPoints(shape.getPoints().map(point=>new T.Vector3(point.x,point.y,.28))),guide)
   mesh.add(lip)
   if(i!==7){
     const foot=new T.Mesh(new T.LatheGeometry([[.48,-36],[.54,-6],[.65,-3],[.88,-1.9],[1.4,-1.1],[2.3,-.52],[3.5,-.19],[5,0]].map(([x,y])=>new T.Vector2(x,y)),32),paper)
     foot.rotation.x=PI/2;mesh.add(foot)
   }
   const grid=new T.GridHelper(Math.min(w,d)*1.45,12,0x8469dc,0xcac1e4)
   grid.position.set(p.x,levels[i]+.035,p.y);guides.add(grid)
   return mesh
 })
 const paths=spans.map(({points})=>{
   const line=new T.Line(new T.BufferGeometry().setFromPoints(points),guide)
   line.visible=false;line.position.y=.04;root.add(line)
   for(let k=0;k<=64;k+=16){const mark=new T.Mesh(dot,violet);mark.position.copy(points[k]);guides.add(mark)}
   return line
 })
 const bands=sites.flatMap((p,i)=>Array.from({length:i===6||i===1?1:0},(_,j)=>{
   const curve=stroke(i===1)
   const pigment=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.56,vertexColors:true})
   const tone=[]
   for(let n=0;n<=96;n++){
     const light=.72+.3*cos(n*.16)
     tone.push(light,light,light+.24,1.32,1.4,1.48)
   }
   curve.surface.setAttribute('color',new T.Float32BufferAttribute(tone,3))
   const mesh=new T.Mesh(curve.surface,paper),rim=new T.Line(curve.edge,new T.LineBasicMaterial())
   mesh.position.set(p.x,levels[i],p.y-7);if(i===1){mesh.position.set(p.x-1.38,levels[i]+.74,p.y-4.45);mesh.scale.setScalar(.185);mesh.rotation.z=-.06}rim.position.copy(mesh.position);rim.scale.copy(mesh.scale);root.add(mesh,rim)
   const knots=[0,.25,.5,.75,1].map(u=>curve.path(u).add(mesh.position))
   guides.add(new T.Line(new T.BufferGeometry().setFromPoints(knots),pencil))
   for(const v of knots){const m=new T.Mesh(dot,violet);m.position.copy(v);guides.add(m)}
   return {mesh,pigment,rim,i,j,curve}
 }))
 for(let i=0;i<(low?3:7);i++){
   const x=(i%2?1:-1)*(64+((i*43)%37)),y=17+(i*7%8),z=-106-i*5
   const arc=new T.CubicBezierCurve3(new T.Vector3(x,y,z),new T.Vector3(x-26,y+4,z-8),new T.Vector3(x+23,y-3,z+8),new T.Vector3(x+8,y-6,z))
   const line=new T.Line(new T.BufferGeometry().setFromPoints(arc.getPoints(36)),pencil)
   sketch.add(line)

 }
 const lab=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({transparent:true,opacity:.74}))
 const wire=new T.BufferAttribute(new Float32Array(48*32*12),3)
 lab.geometry.setAttribute('position',wire)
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
     const map=label.material.map!,night=trip.eclipse.mix>.45
     if(map.userData.night!==night){
       const canvas=map.image as HTMLCanvasElement,ctx=canvas.getContext('2d')!
       ctx.clearRect(46,0,canvas.width-46,canvas.height);ctx.fillStyle=night?'#e5daf7':'#21182a'
       ctx.fillText(['UI','Identity','Gallery','Motion','Game Design','Parametric','Creative Core','STROKE'][i],49,62)
       map.needsUpdate=true;map.userData.night=night
     }
     label.visible=t>=12&&(i<6&&trip.active!==i||i===trip.active&&s.tool==='Typography')
     if(i>=6)label.position.set(sites[i].x,levels[i]+4,sites[i].y-2)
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
     if(i===trip.active&&s.tool==='Shape')m.scale.z*=1.85
     if(contact[i])contact[i].visible=t>7+i*.45
   })
   trip.tips.forEach(tip=>tip.weight=0)
   paths.forEach((line,i)=>{
     const f=smooth(t,i?3+i*.19:1.7,i?5.8+i*.19:4.1)
     trip.bridge[i].built=f*64
     line.geometry.setDrawRange(0,Math.ceil(64*f)+1)
     const tip=trip.tips[i]
     const span=spans[i]
     const working=(s.tool==='Pigment'||s.tool==='Vector Pen')&&(span.a===trip.active||span.b===trip.active)
     const u=smooth(s.age,0,1.6)
     line.visible=working
     if(working){
       const n=Math.floor(u*64),reverse=span.b===trip.active
       line.geometry.setDrawRange(reverse?64-n:0,n+1)
       guide.color.set(s.color)
       if(n<64){tip.point.copy(span.points[reverse?64-n:n]);tip.weight=1}
     }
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
     mesh.rotation.y=rim.rotation.y=core?.025*sin(v*.36):0
     mesh.scale.y=rim.scale.y=mesh.scale.x*(1+(active&&s.tool==='Shape'?.55:0)+(core&&s.core?.24*sin(v*2):0))
     const paint=active&&s.tool==='Pigment'
     const tint=finished[i]||paint||core&&s.core&&s.phase>.6
     const transport=paint?smooth(s.age,0,.9):1
     if(transport<1){
       const tip=trip.tips[j]
       tip.weight=1;tip.point.copy(curve.path(transport)).multiply(mesh.scale).applyEuler(mesh.rotation).add(mesh.position)
     }
     rim.material.color.set('#a49eb3').lerp(violet.color,fill)
     if(tint)rim.material.color.set(s.color)
     pigment.color.set('#ede9ff').lerp(rim.material.color,transport)
     if(!tint)pigment.color.set('#e6d8ef').lerp(rim.material.color.set('#8546bf'),fill)
     if(!tint){
       pigment.color.lerp(trip.eclipse.tint.setHex(0x6941ad),trip.eclipse.mix*.53)
       rim.material.color.lerp(trip.eclipse.tint.setHex(0xae7bfa),trip.eclipse.mix)
     }
     mesh.material=pigment
     if((u>0&&u<1)||reveal<1||draw<1||fill>0&&fill<1){
       const tip=trip.tips[(i+j*6)%12]
       tip.point.copy(curve.path(reveal<1?reveal:draw<1?draw:u<1?u:fill)).multiply(mesh.scale).applyEuler(mesh.rotation).add(mesh.position);tip.weight=1
     }
   })
   const bend=trip.active===5?s.bend+Math.round(55*s.phase):s.bend
   const key=[s.copies,bend,s.ink].join()
   if(recipe!==key){
     recipe=key
     const count=Math.min(48,s.copies*2)
     let cursor=0
     const point=(j:number,k:number)=>{
       const f=j/count,a=tau*k/32,r=1.05+1.92*Math.abs(cos(PI*f))
       wire.setXYZ(cursor++,(f-.5)*13+r*.48*sin(a),2.9*sin((f-.5)*bend*.069)+r*.8*cos(a),r*sin(a))
     }
     for(let j=0;j<=count;j++)for(let k=0;k<32;k++){
       point(j,k);point(j,k+1)
       if(j<count&&k%2===0){point(j,k);point(j+1,k)}
     }
     lab.geometry.setDrawRange(0,cursor);wire.needsUpdate=true;lab.geometry.computeBoundingSphere();lab.material.color.set(s.ink)
   }
   lab.visible=t>9;lab.scale.setScalar(smooth(t,9,10.6));lab.position.set(sites[5].x,levels[5]+5.1,sites[5].y-6);lab.rotation.y=.12*sin(v*.4)
 }
 return {root,platforms,lab,update,dispose(){shadowMap.dispose();signs.forEach(m=>m.material.map?.dispose());bands.forEach(b=>b.pigment.dispose());disposeTree(root)}}
}
type Props={trip:Expedition;low:boolean;reduced:boolean;vision:boolean;finished:boolean[];hidden:boolean}
export function Imaginarium({trip,low,reduced,vision,finished,hidden}:Props){
 const world=useMemo(()=>architecture(trip,low),[trip,low])
 const pieces=useRef<T.Group>(null)
 useEffect(()=>()=>world.dispose(),[world])
 useEffect(()=>{
   const targets=[...pieces.current!.children,...world.platforms,world.lab]
   trip.pickStudio=ray=>{
     if(hidden||trip.studio.time<17)return -1
     const hit=ray.intersectObjects(targets,true)[0]
     if(!hit)return -1
     let obj=hit.object
     while(obj.parent&&!targets.includes(obj))obj=obj.parent
     if(obj===world.lab)return 5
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
     if(i===4)study.children[7].position.set(-2.2+7.2*f,3.4+2.6*sin(PI*f),0)
     if(i===3)study.children[5].position.x=7.4*f-3.7
     if(i<=2)study.children.forEach((child,k)=>{
       child.position.z=child.userData.base??(child.userData.base=child.position.z)
       if(active)child.position.z+=k*.6*(s.tool==='Layers'?1:f)
     })
     g.rotation.y=(i===1?.25:i===2?-.18:0)+(active&&s.tool==='Motion'&&!reduced?Math.sin(clock.elapsedTime)*.45:i===1?tau*f:0)
     g.scale.set(1-(i===0?.43*f:0),1,1).multiplyScalar(smooth(s.time,6+i*.38,7.4+i*.38))
     g.position.y=trip.map.levels[i]+(active&&s.tool==='Layers'?2:0)
     g.position.z=trip.map.sites[i].y-4+(i===2?f*3:0)
     if(i!==5)study.scale.y=finished[i]?1.12:1
   })
 })
 return <group visible={!hidden}><primitive object={world.root}/><group ref={pieces}>
 {trip.map.sites.slice(0,6).map((p,i)=><group key={i} name={'station'+i} position={[p.x,trip.map.levels[i]+4,p.y-6]}>
   <Folio i={i}/>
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
 const arrival=(1-smooth(trip.position.length(),1,17))*(1-launch)*(1-trip.lift)*(s.preset?0:1)
 const fit=Math.max(1,1.76/camera.aspect)
 const dist=T.MathUtils.lerp(d,(24.15+Math.min(11,30*(fit-1)))*trip.distance,arrival)
 const pitch=T.MathUtils.lerp(b,-.006+trip.tilt+.08*(1-1/fit),arrival)
 target.y=T.MathUtils.lerp(target.y,4.04+Math.min(1.25,fit-1)+trip.altitude,arrival)
 camera.position.set(target.x+dist*sin(a)*cos(pitch),target.y+dist*sin(pitch),target.z+dist*cos(a)*cos(pitch))
 camera.lookAt(target);camera.updateMatrixWorld()
}

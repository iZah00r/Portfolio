import * as T from 'three'
import {useEffect,useMemo} from 'react'
import {useFrame} from '@react-three/fiber'
import type {Expedition} from './geography'
import {crossings} from './crossings'
import {disposeTree} from './geometry'
import {structure} from './circuit'
import {binaryTarget} from './living'
import type {Rig} from './rig'
import type {Motion} from './controller'

const {smoothstep:s,lerp,damp}=T.MathUtils
const {sin,cos,PI}=Math
function compile(trip:Expedition,low:boolean){
 const {sites,decks,levels,spans,names}=trip.map
 const root=new T.Group(),bus=new T.Group(),ocean=new T.Group()
 root.add(bus,ocean)
 const updateBus=crossings(bus,trip)
 const unit=new T.BoxGeometry(),outline=new T.EdgesGeometry(unit)
 const metal=(color:string)=>new T.MeshStandardMaterial({color,metalness:.17,roughness:.48})
 const alloy=metal('#aab7c7'),silver=metal('#dde0ea'),dark=metal('#243443'),mid=metal('#516174')
 const cyan=new T.MeshBasicMaterial({color:'#34dfee',toneMapped:false})
 const glass=new T.MeshBasicMaterial({color:'#132331',transparent:true,opacity:.77,depthWrite:false})
 const wire=new T.LineBasicMaterial({color:'#62e7fc',toneMapped:false})
 const textures:T.Texture[]=[]
 function box(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,mat:T.Material=alloy){
   const mesh=new T.Mesh(unit,mat)
   mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 function frame(parent:T.Object3D,size:number,bar:number){
   const g=new T.Group();parent.add(g)
   for(const a of [-1,1])for(const b of [-1,1]){
     const x=a*size/2,y=b*size/2
     if(parent.name!=='nested'||a!==-1||b!==1)box(g,x,0,y,bar,size,bar,a===b?dark:mid)
     else for(const sign of [-1,1])box(g,x,sign*size*.39,y,bar,size*.22,bar,mid)
     box(g,0,x,y,size+bar,bar,bar,a>0?silver:mid)
     box(g,x,y,0,bar,bar,size-bar,b>0?alloy:dark)
   }
   return g
 }
 function panel(parent:T.Object3D,label:string,x:number,y:number,z:number,w:number,h:number,style='label'){
   const canvas=document.createElement('canvas')
   canvas.width=768;canvas.height=Math.round(768*h/w)
   const c=canvas.getContext('2d')!,height=canvas.height
   const rect=(x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x*768,y*height,w*768,h*height)}
   if(style==='shadow'||style==='halo'){
     const g=c.createRadialGradient(384,height/2,1,384,height/2,380)
     g.addColorStop(0,style==='halo'?'#02efff99':'#061329aa');g.addColorStop(1,'#00182200')
     c.fillStyle=g;c.fillRect(0,0,768,height)
   }else{
     if(style==='label'){
       rect(0,0,1,1,'#08131ef0');rect(.055,.28,.013,.46,'#24ebfa')
       c.strokeStyle='#8294a2';c.lineWidth=4;c.strokeRect(0,0,768,height)
     }
     if(style==='screen'){
       rect(0,0,1,1,'#243544');rect(.08,.1,.54,.09,'#55e4ef')
       for(let j=0;j<4;j++){rect(.09,.32+j*.16,.05,.05,'#d3fcff');rect(.2,.32+j*.16,.34+(j%3)*.15,.04,'#9cafbd')}
     }
     if(style==='chart'){
       rect(0,0,1,1,'#e8ecf4');rect(.1,.14,.8,.56,'#afc2d5')
       c.fillStyle='#657f92';c.beginPath();c.moveTo(90,height*.66);c.lineTo(280,height*.27);c.lineTo(420,height*.52);c.lineTo(510,height*.36);c.lineTo(670,height*.66);c.fill()
       rect(.12,.8,.55,.04,'#5d7488')
     }
     if(style==='graph'){
       rect(0,0,1,1,'#152536')
       c.strokeStyle='#c0effc';c.lineWidth=6;c.beginPath()
       for(const [u,v] of [[.85,.5],[.52,.21],[.15,.5],[.52,.79],[.85,.5]]){c.lineTo(u*768,v*height);rect(u-.05,v-.07,.1,.14,u>.7?'#22d3ee':'#adbed0')}
       c.stroke()
     }
     c.textAlign='center';c.textBaseline='middle';c.fillStyle=style==='floor'?'#ffffff':style==='ocean'?'#40829b':'#f9fcff'
     c.font='600 '+Math.round(height*(style==='label'?.46:.72))+'px Arial'
     c.fillText(label.toUpperCase(),style==='label'?401:384,height*.52,style==='label'?654:750)
   }
   const texture=new T.CanvasTexture(canvas);textures.push(texture);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false}))
   if(style==='floor'){texture.userData.lettering=true;m.material.color.set('#0b1726')}
   m.position.set(x,y,z);parent.add(m);return m
 }
 const stations=sites.map((p,i)=>{
   const g=new T.Group();root.add(g);g.name='station'+i;g.position.set(p.x,levels[i],p.y)
   const [w,d]=decks[i]
   box(g,0,-.27,0,2*w,.49,2*d,mid)
   box(g,0,-.04,0,2*w,.08,2*d,silver)
   if(i===8||i===7){
     for(const k of [-1,1])box(g,k*(w-.57),.023,0,.077,.02,2*d,cyan)
     if(i===8){
       panel(g,'S  Y  N  T  A  X',0,.043,3.35,6.8,1.42,'floor').rotation.x=-PI/2
       box(g,0,.04,4.37,2,.02,.09,cyan)
     }
   }else{
     const side=Math.sign(p.x)||1
     for(let k=-1;k<=1;k++)box(g,side*w,.34,k*d,.052,.68,.052)
     box(g,side*w,.68,0,.055,.06,2*d)
     box(g,0,2,-d+.24,w*1.48,4,.07,glass)
     panel(g,'',0,.026,-2,2*w,d,'shadow').rotation.x=-PI/2
   }
   const mod=new T.Group();mod.position.z=i===7?0:-2;g.add(mod)
   if(i===0)for(let j=0;j<3;j++){
     const x=(j-1)*2.74
     box(mod,x,1.36,0,2.52,2.46,.22,dark)
     panel(mod,'',x,1.36,.12,2.31,2.19,['screen','chart','graph'][j])
   }
   if(i===1){
     box(mod,0,.24,0,7.5,.43,2.2)
     for(let j=0;j<3;j++){
       box(mod,(j-1)*2.73,1.23,0,1.46,1.51,1.45,j===1?mid:dark)
       panel(mod,['</>','⚙','▤'][j],(j-1)*2.73,1.24,.74,1.3,.88,'icon')
       if(j<2)panel(mod,'→',j*2.73-1.35,1.33,.52,1.16,1,'icon').material.color.set('#22eaff')
     }
   }
   if(i===2)for(let j=0;j<3;j++){
     box(mod,0,.5+j*1.55,0,11,.23,4,silver)
     for(let k=-1;k<=1;k++){
       box(mod,k*3.14,1.17+j*1.55,0,2.5,1.06,1.84,j===1?alloy:dark)
       panel(mod,'',k*3.14,1.17+j*1.55,.94,2.38,.99,j===2?'chart':j?'graph':'screen')
     }
   }
   if(i===3)for(let j=0;j<5;j++){
     box(mod,0,.39+j*.59,0,4.9,.47,3.2,dark)
     box(mod,0,.64+j*.59,0,5,.09,3.3)
     for(let k=0;k<5;k++)box(mod,1.03+k*.26,.41+j*.59,1.61,.11,.09,.04,cyan)
   }
   if(i===4)for(let j=0;j<3;j++){
     const h=[2.51,1.34,1.83][j];box(mod,(j-1)*3.1,h/2,0,1.7,h,1.8,silver)
   }
   if(i===5)for(let j=0;j<2;j++){
     const cage=frame(mod,3.35,.14);cage.position.set(j*3.72-1.86,1.74,0)
     box(mod,cage.position.x,.78,.55,2,1.4,2,dark)
     box(mod,cage.position.x,1,1.56,.76,.12,.03,cyan)
   }
   if(i===6){
     box(mod,1.2,1,0,.38,2,.4);box(mod,1.2,2,0,6.7,3,.24,mid)
     panel(mod,'',1.2,2,.14,6.36,2.8,'graph')
     box(mod,-3.7,.56,0,2.27,1,1.1,dark);box(mod,-3.7,.6,.57,1,.08,.05,cyan)
   }
   if(i===7){
     mod.name="nested";mod.position.y=5.36;mod.position.z=-.6;mod.rotation.set(0,PI/4,0,'YXZ')
     frame(mod,6.25,.34);frame(mod,4.25,.25);frame(mod,2.76,.19)
     const node=box(mod,0,0,0,1.35,1.35,1.35,cyan)
     const edges=new T.LineSegments(outline,new T.LineBasicMaterial({color:0xd5ffff}))
     node.add(edges)
     panel(mod,'',-.93,0,.93,5,5,'halo').rotation.y=-PI/4
   }
   const tag=i===8?null:panel(g,names[i],0,[3.28,3,6.42,3.96,4.14,4.27,4.35,.82][i],i===7?2:-2.8,[8,6.7,12,7.75,12,9,11.8,6.7][i],i===2||i===4||i===6?1.75:1.18)
   const bounds=new T.LineSegments(outline,wire)
   bounds.scale.set(2*w,.55,2*d);bounds.position.copy(g.position);bounds.position.y-=.2;root.add(bounds)
   const debug=i<7?new T.LineSegments(binaryTarget(structure(i),i),new T.LineBasicMaterial({color:'#54f6ff'})):null
   if(debug){debug.position.copy(g.position);debug.position.y+=2;debug.position.z-=1;debug.scale.setScalar(2.5);root.add(debug)}
   const beacon=box(root,p.x,levels[i]+.05,p.y+d-.18,2*w,.053,.063,cyan)
   return {g,mod,tag,bounds,debug,beacon}
 })
 const packets=spans.map(({points})=>{
   const group=new T.Group();root.add(group)
   const p=box(group,0,0,0,.28,.28,.28,cyan)
   const path=new T.Line(new T.BufferGeometry().setFromPoints(points),wire);path.position.y=.13;group.add(path)
   return {group,p,path}
 })
 for(const side of [-1,1]){
   const stream=panel(ocean,side<0?'0 1 0 0 1 1 0 1 0':'1 0 0 1 0 1 1 0 0',side*32,11,-37,9,.83,'ocean')
   stream.rotation.z=side*.19
 }
 const far=new T.LineBasicMaterial({color:'#304f61',transparent:true,opacity:.28})
 for(let i=0;i<(low?16:40);i++){
   const obj=new T.LineSegments(outline,far)
   obj.scale.set(5+i%5,27+i%6*3,6);obj.position.set((i%2?1:-1)*(18+(i*23)%54),-16+12*sin(i*17),-46-i*2)
   ocean.add(obj)
   if(i%3===0)panel(ocean,i%2?'0 1 0 0 1 0 0 1':'1 0 0 1 1 0 0 0',obj.position.x,6+sin(i)*9,-40-i,8,1,'ocean')
 }
 const pos=new T.Vector3()
 function tick(clock:number,still:boolean,vision:boolean,done:boolean[]){
   const t=trip.studio.time,r=trip.runtime
   const cascade=t<17?t-13.7:r.cascade
   trip.tips.forEach(n=>n.weight=0)
   ocean.visible=t>15.3||t<3.1
   ocean.position.y=still?0:sin(clock*.22)*.4
   stations.forEach(({g,mod,tag,bounds,debug,beacon},i)=>{
     const start=i===8?3.1:i===7?11.3:6+i*.52
     const f=s(t,start,start+2.96)
     const active=trip.active===i
     const pulse=cascade>0&&cascade<6&&Math.abs(cascade-1-i*.36)<.47
     g.visible=t>=start;bounds.visible=vision||t>=4.5&&f<1||pulse
     beacon.visible=t>start&&(active&&i<7||pulse||vision)
     if(tag)tag.visible=f>.86&&!active
     if(debug){
       debug.visible=vision||t>2&&f<1||active&&!!r.action||done[i]
       debug.morphTargetInfluences![0]=1-s(t,2.3+i*.23,5.4+i*.21)
       debug.position.y=levels[i]+2+(still?0:.08*sin(clock*2))
     }
     if(i===7){
       const spin=cascade>=0?s(cascade,0,2.7)*(1-s(cascade,4.7,6.45)):0
       mod.position.y=5.36+1.7*(1-s(trip.position.distanceToSquared(sites[7]),1,36))
       for(let j=0;j<3;j++)mod.children[j].rotation.y=(j%2?-1:1)*PI*.5*spin
       mod.children[3].scale.setScalar(1.33+(still?0:.046*sin(clock*2))+(cascade>=0?.7*sin(PI*spin):0))
     }else if(i<7){
       const f=active?r.step:0
       mod.children.forEach((o,j)=>{
         const base=o.userData.rest??(o.userData.rest=o.position.clone())
         o.position.copy(base)
         if(active&&(r.action==='Inspect'||r.action==='Compile'||r.action==='Execute')){
           if(i===4)o.position.y+=.68*(1+sin(f*2+j))
           else if(i===0){
             const page=Math.floor(j/2)
             o.position.x*=.42+f*.24
             o.position.z+=page*.28
             o.position.y+=(page-1)*(2-f)*.47
           }
           else if(i===5){
             o.position.x*=1.16
             o.position.y+=Number(Math.floor(j/3)===f%2)*1.24
           }
           else if(i===3)o.position.z+=Number(Math.floor(j/7)===f)*1.06
           else if(i===1&&j>0)o.position.y+=.34*Number(Math.floor((j-1)/3)===Math.min(2,f))
           else if(i===2)o.position.y+=Math.floor(j/7)*.23
           else o.position.y+=.32*Number(j%4===f%4)
         }
       })
     }
   })
   spans.forEach(({points,a,b,id},i)=>{
     const f=s(t,3.7+i*.38,6.7+i*.38)
     trip.bridge[id].built=64*f
     const {group,p,path}=packets[i]
     const active=vision||cascade>=0||trip.active<0||trip.explore.next===a||trip.explore.next===b||((done[a]||done[b]||r.action)&&[a,b].includes(trip.active))
     group.visible=!!active||t<10&&f>0
     const u=f<1?f:still?.5:cascade>=0?s(cascade,.25+i*.13,1.65+i*.19):(clock*.48+i*.24)%1
     const k=Math.min(63,Math.floor(64*u))
     pos.lerpVectors(points[k],points[k+1],u*64-k)
     p.position.copy(pos);p.position.y+=.19
     path.geometry.setDrawRange(0,f<1?k+1:65)
     if(f>0&&f<1||cascade>=0&&u>0&&u<1){
       const nib=trip.tips[i];nib.weight=1;nib.point.copy(p.position)
     }
   })
   updateBus(clock,t<11?0:9,still)
 }
 return {root,stations,tick,dispose(){textures.forEach(t=>t.dispose());disposeTree(root)}}
}
export function Framework({trip,presenting,reduced,low,vision,finished}:{trip:Expedition;presenting:boolean;reduced:boolean;low:boolean;vision:boolean;finished:boolean[]}){
 const scene=useMemo(()=>compile(trip,low),[trip,low])
 useEffect(()=>{
   const targets=scene.stations.map(o=>o.g)
   trip.pickStudio=ray=>{
     if(!scene.root.visible||trip.studio.time<20)return -1
     const hit=ray.intersectObjects(targets,true)[0]
     if(!hit)return -1
     let parent=hit.object
     while(parent.parent&&parent.parent!==scene.root)parent=parent.parent
     return targets.findIndex(g=>g===parent)
   }
   return ()=>{trip.pickStudio=undefined;scene.dispose()}
 },[trip,scene])
 useFrame(({clock})=>{
   scene.tick(clock.elapsedTime,reduced,vision,finished)
   // Reframe the same architecture behind the inspector, leaving the active deck clear.
   if(presenting){
     scene.root.scale.setScalar(.32)
     scene.root.position.set(trip.position.x+2.4,2.62,trip.position.y-8.6)
   }else{
     scene.root.scale.setScalar(1)
     scene.root.position.setScalar(0)
   }
 })
 return <primitive object={scene.root}/>
}

export function systemLens(trip:Expedition,c:T.PerspectiveCamera,rig:Rig,aim:T.Vector3,dt:number,steady:boolean,m:Motion){
 const r=trip.runtime,t=trip.studio.time
 const body=rig.root
 const fly=s(t,4.2,8.7)-s(t,12.65,17.9)
 const jump=sin(PI*s(t,4.45,5.9))
 const climb=s(t,5.3,7.8)-s(t,8,10.4)
 body.position.z-=fly*44
 body.position.x+=sin(t*1.62)*fly*10
 body.position.y+=fly*11.5+2.76*jump+climb*3
 body.rotation.z+=.41*fly*sin(t*1.62)
 body.rotation.y+=PI*(s(t,3.2,4.34)-s(t,13.6,16.1))
 if(t<3.2)rig.vision(s(t,.47,1.2)*(1-s(t,2,3)),0,trip.eclipse.mix)
 const active=trip.active
 const moving=m.manual.lengthSq()||trip.airborne||trip.walking.length||m.destination
 if(r.cascade>=0){
   r.cascade+=dt*(r.repeated?2.3:1)
   if(r.cascade>=6.5||moving){r.cascade=-1;r.repeated=true}
 }
 if(r.cascade>=0)rig.vision(1,0,trip.eclipse.mix)
 if(active!==r.focus){r.focus=active;r.action='';r.step=0;r.running=false}
 r.elapsed+=dt
 if(r.running&&r.elapsed>.65){r.step=(r.step+1)%4;r.elapsed=0}
 const cascade=steady||r.cascade<0?0:sin(PI*r.cascade/6.5)
 const arrival=(1-s(trip.position.length(),1,12))*(1-trip.lift)*(1-fly)
 const reveal=s(t,15.8,18.75)-s(t,18.75,20)
 const approach=s(t,2.75,6.6)
 const dash=steady?0:Math.min(1,m.speed*.09+m.power.speed*.027)
 const portrait=c.aspect<.88
 trip.distance=steady?trip.zoom:damp(trip.distance,trip.zoom,6,dt)
 const zoom=trip.distance
 const core=1-s(trip.position.distanceTo(trip.map.sites[7]),1,9)
 const d=(core*12+cascade*17+lerp(portrait?32:21,portrait?62:38,arrival)+trip.lift*12+dash*4+reveal*23+fly*26-11*(1-approach))*zoom
 const view=active>=0&&active<7?1-s(trip.position.distanceTo(trip.map.sites[active]),.1,4):0
 const a=trip.orbit+view*(active===5?.55:active===3?-.48:.38)+fly*.34*sin(t*.92)+cascade*.42+(trip.steps.length?.36:0)
 const b=T.MathUtils.clamp(-core*.135+lerp(.26,.162,arrival)+view*(active===3?.25:.1)+trip.tilt+reveal*.12+trip.lift*.26+fly*.17,.04,1.47)
 aim.set(body.position.x,body.position.y-m.height+lerp(2.35,5.61,arrival)+cascade*.38,body.position.z-2)
 aim.y+=core*1.54
 c.position.set(aim.x+d*sin(a)*cos(b),aim.y+d*sin(b),aim.z+d*cos(a)*cos(b))
 c.lookAt(aim);c.updateMatrixWorld()
}

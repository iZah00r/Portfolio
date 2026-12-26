import {useEffect,useState} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {foundationTime,strike} from './forge'
import {crossings} from './crossings'
import {sites,radii,names,ground,decks as dimensions,levels,spans,type Expedition} from './geography'
import {profile} from '../foundation/profile'
import {historyItems} from './presentation'
import {featured} from '../foundation/atlas'
import {buildTime} from '../foundation/construction'
import {disposeTree} from './geometry'

const V=T.Vector3,ink='#202124',gray='#b6b5b0',purple='#7658D2',cyan='#168CA5'
const {sin,cos,PI}=Math,turn=PI*2
const smooth=T.MathUtils.smoothstep
function create(trip:Expedition,low:boolean){
 const root=new T.Group(),textures=new Set<T.Texture>()
 const materials=new Map<string,T.LineBasicMaterial>()
 function stroke(owner:T.Group,points:T.Vector3[],color=ink){
   if(!materials.has(color))materials.set(color,new T.LineBasicMaterial({color}))
   const line=new T.Line(new T.BufferGeometry().setFromPoints(points),materials.get(color))
   owner.add(line);return line
 }
 function sample(n:number,fn:(a:number)=>T.Vector3){return Array.from({length:n+1},(_,i)=>fn(i/n))}
 function frame(owner:T.Group,x:number,y:number,z:number,w:number,h:number,c=ink){
   return stroke(owner,[[0,0],[1,0],[1,1],[0,1],[0,0]].map(([a,b])=>new V(x+w*(a-.5),y+h*(b-.5),z)),c)
 }
 const fonts=new Map<string,T.CanvasTexture>()
 function label(owner:T.Group,text:string,x:number,y:number,z:number,size:number,color=ink){
   const key=text+color
   let map=fonts.get(key)
   if(!map){
    const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')!
    sheet.width=Math.min(2048,Math.max(100,text.length*52));sheet.height=112
    ctx.fillStyle=color;ctx.font='600 80px monospace';ctx.textBaseline='middle';ctx.textAlign='center'
    ctx.fillText(text,sheet.width/2,56,sheet.width)
    map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;fonts.set(key,map);textures.add(map)
   }
   const sprite=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
   sprite.scale.set(size*map.image.width/112,size,1);sprite.position.set(x,y,z);owner.add(sprite)
   return sprite
 }
 const guide=stroke(root,sample(48,()=>new V()),'#e65c34')
 guide.frustumCulled=false
 const mini=(x:number,y:number,z:number)=>new V(x*.069,1.5+y*.13,-5+(z+75)*.063)
 const location=new T.Mesh(new T.SphereGeometry(.17,10,8),new T.MeshBasicMaterial({color:'#d64b16'}))
 const nodes=sites.map((site,i)=>{
   const g=new T.Group(),h=ground(site.x,site.y)
   g.position.set(site.x,h,site.y);root.add(g)
   const color=i===0?purple:i===1?cyan:ink
   const [w,d]=dimensions[i]
   const disk=new T.Mesh(new T.BoxGeometry(w*2,.36,d*2),[0,1,2,3,4,5].map(k=>new T.MeshBasicMaterial({color:k===2?'#ffffff':k===3?'#cac9c6':'#dfdeda'})))
   disk.position.y=-.19;g.add(disk)
   const rim=(y:number,inset:number,c:string)=>stroke(g,sample(80,t=>{
     const a=w-inset,b=d-inset
     return new V(a*(1-2*Math.min(1,Math.max(0,4*t-1))+2*Math.max(0,t*4-3)),y,b*(1-2*Math.min(1,t*4)+2*Math.min(1,Math.max(0,4*t-2))))
   }),c)
   rim(0,0,gray);rim(-.36,0,gray);rim(.025,.32,'#dfdedb')
   const circle=stroke(g,[new V(-1,.035,1.9),new V(1,.035,1.9)],color)
   const title=label(g,names[i].toUpperCase(),0,.67,2,.46,color)
   const parts=new T.Group();g.add(parts)
   const print=(s:string,x:number,y:number,z:number,size=.62,c=color)=>label(parts,s,x,y,z,size,c)
   if(i===2){
     for(const x of [-3.6,3.6])stroke(g,[new V(x,.03,10),new V(x,.03,-18)],gray)
     stroke(g,[new V(-1,.035,-1),new V(1,.035,-1),new V(-1,.035,1),new V(1,.035,1)])
     const seed=new T.Mesh(new T.SphereGeometry(.1),new T.MeshBasicMaterial({color:ink}));g.add(seed)
   }
   if(i===3){
     for(let n=0;n<9;n++)stroke(g,[new V(-13,19,-4-n*.17),new V(-2,19,-4-n*.17),new V(-13,1,-4-n*.17),new V(-2,1,-4-n*.17)],n===8?gray:ink)
     print(profile.name,6,5,-4,1.62);print(profile.title,6,3.7,-4,.65)
   }
   if(i===4){
     for(let j=0;j<9;j++){
       const a=j*PI/9,x=6.5*cos(a),z=6.5*sin(a),h=15-j*.76
       const pt=(k:number,f:number)=>new V(k*x,17+h*f,-7+k*z)
       stroke(g,[pt(-1,-1),pt(-1,1),pt(1,1),pt(1,-1),pt(-1,-1)],j===2?purple:j===7?cyan:j%2?gray:ink)
     }
     for(let j=0;j<2;j++)stroke(g,sample(72,u=>new V(4*sin(turn*u+PI*j),2+30*u,-7+4*cos(turn*u+PI*j))),j?cyan:purple)
     const nucleus=new T.Mesh(new T.OctahedronGeometry(2),new T.MeshStandardMaterial({color:ink,flatShading:true}))
     nucleus.position.set(0,17,-7);g.add(nucleus)
     print('01  10',0,11,-4,.87,cyan)
   }
   if(i===5){
     for(const {points} of spans)stroke(g,points.filter((_,j)=>j%4===0).map(p=>mini(p.x,p.y,p.z)),gray)
     sites.forEach((p,k)=>{
       const m=mini(p.x,levels[k],p.y),[x,z]=dimensions[k]
       const model=new T.Mesh(new T.BoxGeometry(.138*x,.14,.126*z),new T.MeshBasicMaterial({color:k===0?purple:k===1?cyan:ink}))
       model.position.copy(m);parts.add(model)
       print(String(k).padStart(2,'0'),m.x,m.y+.35,m.z,.39)
     })
     parts.add(location)
     const face=new T.Mesh(new T.PlaneGeometry(800*.069/2.96,550*.063/2.52),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
     face.rotation.x=-PI/2;face.position.set(.14,2.2,-4.85);g.add(face);trip.board=face
   }
   if(i===6){
     stroke(g,[new V(-29,.04,-4),new V(29,.04,-4)])
     historyItems.forEach((item,j)=>{
       const x=(j-2.5)*9.6
       frame(g,x,5,-5,8.85,8.5)
       print(item.start||'—',x,6,-5,2.28);print(item.organization,x,3.9,-5,.68)
     })
   }
   if(i===7)['Creative','Engineering','Tools'].forEach((s,j)=>{
     const x=(j-1)*12
     frame(g,x,6,-7,11.5,11.5);frame(g,x,6,-4,11.5,11.5,gray)
     print(s,x,7,-4,1.12,j===0?purple:j===1?cyan:ink)
     for(const side of [-1,1])stroke(g,[new V(x+side*5.75,.25,-4),new V(x+side*5.75,.25,-7),new V(x+side*5.75,11.75,-7),new V(x+side*5.75,11.75,-4)],gray)
   })
   if(i===8){
     frame(g,0,6,-6,9,12);frame(g,0,6,-5,6.7,9,gray)
     print('CV',0,8,-5,2.1);print(profile.resume?'Résumé':'Preview',0,5,-5,.76)
     for(let k=0;k<4;k++)stroke(g,[new V(-2,4-k*.48,-5),new V(2,4-k*.48,-5)],gray)
   }
   if(i===9)featured.forEach((d,j)=>{
     const x=(j-2)*12.5,z=-5
     frame(g,x,5,z,11.6,9.8,j<2?purple:cyan)
     const art=document.querySelectorAll('.canvas-prints svg')[j]
     if(art){
       const svg=art.cloneNode(true) as SVGElement
       svg.setAttribute('width','600');svg.setAttribute('height','300')
       const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg)))
       textures.add(map);map.colorSpace=T.SRGBColorSpace
       const image=new T.Mesh(new T.PlaneGeometry(9.8,4.9),new T.MeshBasicMaterial({map,toneMapped:false}))
       image.position.set(x,5.85,z+1.1);parts.add(image)
     }
     print(d.title,x,2.22,z,.98);print('DEMO',x,1.36,z,.48)
   })
   if(i===10){
     for(const x of [-6,6])frame(g,x,5,-5,6.5,9)
     stroke(g,[new V(-6,4,-5),new V(-2,4,-5),new V(2,6,-5),new V(6,6,-5)],cyan)
     print('@',0,6,-4,7);print(profile.email,0,2,-3,.8)
   }
   if(i<2){
     print(names[i],0,4,-8,3.5,color)
     print(i?'[ 01 ]    Development Universe':'Design Universe',0,2,-8,.94)
   }
   const ghost=rim(.05,0,'#c0c1bf')
   ghost.visible=false
   const lines=g.children.filter((item):item is T.Line=>item instanceof T.Line&&item!==ghost)
   return {g,ghost,disk,title,parts,lines,circle,start:-1,done:trip.seen.has(i)}
 })
 const field=new T.Group();root.add(field)
 const digits:T.Sprite[]=[]
 for(let k=0;k<(low?45:108);k++){
   const layer=k%3,row=Math.floor(k/3)
   const x=((row%6)-2.5)*42+(layer-1)*8
   const z=-Math.floor(row/6)*43-11-layer*10
   const digit=label(field,k%2?'01':'10',x,6+layer*13+sin(row*2)*4,z,.52+layer*.36,gray)
   digit.userData.rest=digit.position.clone();digits.push(digit)
 }
 const decks=new T.Group();root.add(decks)
 const routes=crossings(decks,trip)
 function update(t:number,sec:number,still:boolean){
   const e=trip.explore
   const show=trip.show
   decks.visible=show.mix<.55
   const pos=trip.position
   if(still||trip.postcard)t=0
   location.position.set(pos.x*.069,1.75+trip.altitude*.13,-5+(pos.y+75)*.063)
   const ftime=trip.forgeTime,forming=trip.forging
   const reveal=forming?smooth(ftime,strike,5.4):smooth(sec,3,6.55)
   field.visible=reveal>.1&&show.mix<.55
   for(const digit of digits){
     const rest=digit.userData.rest
     const d=Math.hypot(rest.x-pos.x,rest.z-pos.y)
     digit.visible=d<152&&trip.distance<3.4&&d>5
     if(!digit.visible)continue
     digit.position.copy(rest)
     digit.material.opacity=.58*(1-smooth(d,52,152))
     if(!still){
       const near=1-smooth(d,4,32)
       digit.position.y+=.7*sin(t*.26+rest.x)+near*(e.ripple+e.lift*.36)
       digit.position.x+=near*e.direction.x*e.intensity*2
       digit.position.z+=near*e.direction.y*e.intensity*2
       if(forming)digit.position.multiplyScalar(.18+.82*smooth(ftime,2.3,6))
     }
   }
   for(const tip of trip.tips)tip.weight=0
   routes(t,sec,still)
   let assigned=false
   guide.visible=!!trip.path.length
   if(guide.visible){
     const attr=guide.geometry.attributes.position
     const point=trip.tips[3].point
     const draw=smooth(trip.elapsed,.22,2)
     for(let k=0;k<=48;k++){
       trip.sample(draw*k/48,point)
       attr.setXYZ(k,point.x,point.y+.19,point.z)
     }
     attr.needsUpdate=true
     trip.tips[3].weight=smooth(trip.elapsed,.22,.6)*(1-smooth(trip.elapsed,2,2.55))
   }
   nodes.forEach(({g,parts,title,lines,ghost},i)=>{
     const node=nodes[i],distance=pos.distanceTo(sites[i])
     const begin=foundationTime(i)
     const rim=smooth(ftime,begin,begin+1.44)
     const build=i<2?8.66+i*1.54:i===4?5.99:begin+.24
     const structure=smooth(ftime,build,build+2.18)
     ghost.visible=forming&&rim<1
     node.disk.scale.set(forming?rim:1,1,forming?rim:1)
     node.disk.position.y=-.19-(forming?1-rim:0)*1.3
     for(const obj of g.children){
       if(obj!==node.disk&&obj!==parts&&obj!==title&&!(obj instanceof T.Line))obj.visible=!forming||structure>.58
     }
     g.visible=forming?(ftime>=begin&&(ftime<8.5||i<4||distance<95)):(i<2||i===4)&&reveal>.2||i===trip.current||distance<(85+trip.distance*29)*reveal
     if(show.mix>.55&&i!==show.id)g.visible=false
     if(!g.visible)return
     if(i===5)g.children[g.children.length-1].visible=!forming&&distance<16
     if(!assigned&&!node.done&&(i===trip.active||trip.path[0]===i&&trip.duration-trip.elapsed<3.5)&&sec>=6.6&&node.start<0)node.start=t
     const elapsed=node.start<0?-1:t-node.start
     const amount=node.done||still?1:smooth(elapsed,.42,3.15)
     if(amount===1&&node.start>=0){node.done=true}
     node.circle.visible=trip.current!==i||!trip.fracture
     title.visible=forming?i>2&&structure>.53&&ftime<8.28:distance<22&&distance>3&&trip.distance<4
     parts.visible=forming?structure>.85&&ftime<13.36:trip.distance<4&&distance<radii[i]+8
     parts.children.forEach((o,k)=>o.visible=forming?k<2:amount>=(k+1)/parts.children.length)
     if(i===8)g.rotation.y=(1-amount)*-.36
     if(i===4)g.rotation.y=0
     const tracing=!assigned&&elapsed>=0&&elapsed<3.85&&!still&&(trip.active===i||trip.path[0]===i)
     lines.forEach((line,k)=>{
       if(i===5&&k>3)line.visible=distance<31||trip.distance>2||forming
       if(i===3&&k>3)line.visible=forming?ftime<7.91:distance<40||trip.distance>2
       const attr=line.geometry.attributes.position
       const buildProgress=k<4?rim:smooth(structure,(k-4)/lines.length*.56,.51+(k-4)/lines.length*.49)
       const count=Math.floor(attr.count*(forming?buildProgress:tracing?amount:reveal))
       if(forming&&i>=2&&ftime<8.35&&k===(rim>.62&&lines.length>4?4:0)){
         const pen=trip.tips[i]
         pen.point.fromBufferAttribute(attr,Math.max(0,count-1))
         line.localToWorld(pen.point)
         pen.weight=smooth(ftime,begin-.28,begin)*(1-smooth(ftime,build+1.89,build+2.2))
       }
       line.geometry.setDrawRange(0,count)
       if(tracing&&k<12){
         const tip=trip.tips[k]
         tip.point.fromBufferAttribute(attr,Math.max(0,count-1))
         line.localToWorld(tip.point)
         tip.weight=smooth(elapsed,0,.42)*(1-smooth(elapsed,3.23,3.85))
       }
     })
     if(e.enabled){
       const near=still?0:1-smooth(distance,3,radii[i]+5)
       const arrival=e.arrival===i?e.response:0
       const force=near*(.18+e.intensity*.55)+arrival*.62
       const focus=trip.path[0]===i||trip.walkingTo===i||e.target===i
       node.circle.scale.setScalar(1+arrival*.22+(focus?.1:0))
       if(i===2)g.children[g.children.length-1].scale.setScalar(1+arrival*1.6)
       if(i===4)g.rotation.y=0
       if(i===8)g.rotation.y+=force*.17
       for(let k=4;k<lines.length;k++){
         const stroke=lines[k]
         const wave=force*(still?0:sin(t*1.82+k*.39))
         if(i===3){
           stroke.position.y=stroke.position.z=0;stroke.position.x=(k-9)*arrival*.36
           stroke.rotation.y=wave*.04
         }else if(i===10)stroke.scale.x=1-arrival*.26
         else if(i===4)stroke.rotation.y=wave*.08+.042*sin(t*.27+k)
         else if(i===8)stroke.position.z=(k-4)*(e.detail?1.02:arrival*.21)
         else if(i===7)stroke.rotation.y=wave*.076
         else if(i<2){stroke.scale.y=1+.12*wave;stroke.rotation.y=wave*.041}
         else if(i===6||i===9){
           const attr=stroke.geometry.attributes.position
           const d=Math.hypot(pos.x-g.position.x-attr.getX(0),pos.y-g.position.z-attr.getZ(0))
           stroke.position.y=arrival*.39*sin(e.age*3-k)+.32*(still?0:1-smooth(d,2,7))
           stroke.rotation.y=i===9?wave*.026:0
         }
       }
       if(i===3&&parts.children[0])parts.children[0].scale.y=1.62+arrival*.47
       if(i===5){
         for(let k=0;k<spans.length;k++){
           const {a,b}=spans[k]
           lines[k+4].material=e.next===a&&i===b||e.next===b&&i===a?materials.get(cyan)!:materials.get(gray)!
         }
       }
       if(i===7||i===6||i===9)parts.children.forEach((obj,j)=>{
         const d=Math.hypot(pos.x-g.position.x-obj.position.x,pos.y-g.position.z-obj.position.z)
         const k=still?0:1-smooth(d,1.4,6)
         obj.rotation.z=i===7?.06*k*sin(t+j):0
         if(i===9&&obj instanceof T.Mesh){
           obj.position.set((Math.floor(j/3)-2)*12.5,5.85,-3.9);obj.scale.setScalar(1)
         }
         if(obj instanceof T.Mesh)obj.rotation.y=k*Math.atan2(pos.x-g.position.x-obj.position.x,Math.abs(pos.y-g.position.z-obj.position.z)+1)
       })
     }
     if(show.id===i){
       const f=show.mix
       title.visible=false
       parts.visible=false
       node.circle.visible=false
       for(const obj of g.children)if(obj!==node.disk&&obj!==node.circle&&!(obj instanceof T.Line))obj.visible=false
       for(let k=4;k<lines.length;k++){
         const obj=lines[k]
         obj.geometry.setDrawRange(0,Math.floor((1-f)*obj.geometry.attributes.position.count))
         if(i===3){
           obj.position.x+=f*(k*.6+2)
           obj.position.y=-12*f
           obj.position.z=4*f
         }
       }
       if(i===9&&show.step===2){
         parts.visible=true
         parts.children.forEach(obj=>obj.visible=false)
         const art=parts.children[show.index*3]
         if(art instanceof T.Mesh){
           art.visible=show.time>1.5
           art.position.set(.82,2.58,.66)
           art.scale.setScalar(.52*(show.reduced?1:smooth(show.time,1.5,2.7))*f)
           art.rotation.y=0
         }
       }
     }
     if(tracing){
       const items=parts.children
       if(items.length){
         const tip=trip.tips[5],j=Math.min(items.length-1,Math.floor(amount*items.length))
         items[j].getWorldPosition(tip.point)
         tip.point.y+=.45
         tip.weight=smooth(elapsed,.15,.55)*(1-smooth(elapsed,3.22,3.85))
       }
       assigned=true
     }
   })
 }
 return {root,update,dispose(){textures.forEach(m=>m.dispose());root.traverse(o=>{if(o instanceof T.Sprite)o.material.dispose()});disposeTree(root)}}
}
export function Landscape({trip,low,reduced,opening}:{trip:Expedition,low:boolean,reduced:boolean,opening:number|null}){
 const [land]=useState(()=>create(trip,low))
 useEffect(()=>()=>land.dispose(),[land])
 useFrame(({clock})=>land.update(clock.elapsedTime,buildTime(opening,false),reduced))
 return <primitive object={land.root}/>
}

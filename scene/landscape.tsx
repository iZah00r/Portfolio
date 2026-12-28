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
    ctx.fillStyle=color;ctx.font='700 76px Arial';ctx.textBaseline='middle';ctx.textAlign='center'
    ctx.fillText(text,sheet.width/2,56,sheet.width)
    map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;fonts.set(key,map);textures.add(map)
   }
   const sprite=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,toneMapped:false}))
   sprite.scale.set(size*map.image.width/112,size,1);sprite.position.set(x,y,z);owner.add(sprite)
   return sprite
 }
 const unit=new T.BoxGeometry()
 const column=new T.BoxGeometry()
 const tones=[]
 for(let j=0;j<column.attributes.position.count;j++)tones.push(1,1,1,column.attributes.position.getY(j)>0?.92:0)
 column.setAttribute('color',new T.Float32BufferAttribute(tones,4))
 const mist=new T.MeshBasicMaterial({color:'#c7b4ad',transparent:true,vertexColors:true,depthWrite:false})
 const fade=document.createElement('canvas');fade.width=fade.height=96
 const ctx=fade.getContext('2d')!,gradient=ctx.createRadialGradient(48,48,0,48,48,48)
 gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.25,'#ffffff85');gradient.addColorStop(1,'#ffffff00')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96)
 const halo=new T.CanvasTexture(fade);textures.add(halo)
 const warm=new T.SpriteMaterial({map:halo,opacity:.42,color:'#ffbf77',transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const shade=new T.MeshBasicMaterial({map:halo,color:'#462f42',transparent:true,opacity:.39,depthWrite:false})
 const plane=new T.PlaneGeometry()
 const finishes=new Map<string,T.Material>()
 function surface(color:string){
   if(!finishes.has(color))finishes.set(color,color==='light'?new T.MeshBasicMaterial({color:'#fff4d5'}):new T.MeshStandardMaterial({color,roughness:.52,metalness:.09,side:T.DoubleSide}))
   return finishes.get(color)!
 }
 const ivory='#f0ded1',bronze='#ac9183'
 function box(g:T.Group,x:number,y:number,z:number,w:number,h:number,d:number,c=ivory){
   const o=new T.Mesh(unit,surface(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
 }
 function ribbon(g:T.Group,arch:boolean){
   const xyz=[],indices=[],colors=[]
   for(let j=0;j<=96;j++){
     const u=j/96,a=u*(arch?PI:turn),r=arch?2.6:1.16
     for(let k=0;k<=6;k++){
       const v=(k/3-1)*r,b=a*1.5+.46
       xyz.push(arch?-14*cos(a)+5*sin(a)+v*cos(b):9*cos(a),arch?14*sin(a)+v*sin(b):6.3+2.5*cos(a)+1.5*sin(a)+v*cos(b),arch?-1+4*sin(2*a)+v*sin(b):6*sin(a)-3+v*sin(b))
       const value=.48+.48*k/6
       colors.push(value,value*.75,value)
       const n=j*7+k
       if(j&&k)indices.push(n-8,n-7,n,n-8,n,n-1)
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals()
   const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#aa5bdd',side:T.DoubleSide,vertexColors:true,roughness:.32}));g.add(o);return o
 }
 const guide=stroke(root,sample(48,()=>new V()),'#e65c34')
 guide.frustumCulled=false
 const mini=(x:number,y:number,z:number)=>new V(x*.095,1.35+y*.066,-2+(z+54)*.041)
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
   const title=label(g,'P O I N T   Z E R O',0,.06,1.7,.43,ink)
   const parts=new T.Group();g.add(parts)
   const print=(s:string,x:number,y:number,z:number,size=.62,c=color)=>label(parts,s,x,y,z,size,c)
   const hall=new T.Group();g.add(hall)
   for(const side of [-1,1]){
     box(hall,side*(w-.24),-.27,0,.46,.58,d*2,bronze)
     const pillar=new T.Mesh(column,mist);pillar.scale.set(w*.16,18,d*.37);pillar.position.set(side*w*.7,-9.3,-d*.42);hall.add(pillar)
     for(const back of [-1,1]){
       const x=side*(w-.48),z=back*(d-.48)
       box(hall,x,.41,z,.4,.82,.4,bronze)
       box(hall,x,1,z,.34,.44,.34,'light')
       if(!low||back===1){
         const glow=new T.Sprite(warm);glow.position.set(x,1,z+.28);glow.scale.setScalar(i===2?1.25:2.4);hall.add(glow)
       }
       box(hall,x-side*w*.16,.6,z,w*.31,.055,.06,bronze)
     }
   }
   box(hall,0,-.29,d,2*w,.53,.16,'#c8b6ab')
   if(i!==2){
     const shadow=new T.Mesh(plane,shade);shadow.rotation.x=-PI/2;shadow.position.set(-.4,.045,-d*.26);shadow.scale.set(2*w,d*1.45,1);hall.add(shadow)
   }
   function sign(s:string,x:number,y:number,z:number,size:number){
     // Keep lettering coplanar with its wall even during oblique flybys.
     const sprite=label(hall,s,x,y,z,size)
     const lettering=new T.Mesh(plane,new T.MeshBasicMaterial({map:sprite.material.map,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide}))
     lettering.position.copy(sprite.position);lettering.scale.copy(sprite.scale)
     hall.remove(sprite);sprite.material.dispose();hall.add(lettering)
   }
   if(i!==2&&i!==4){
     const h=[10,10,0,5,0,5,7.8,7.8,3,11,3][i]
     const x=i===0?0:i===1?11:0,z=i===1?-.5:-d+.6
     box(hall,x,h/2,z,i===0?18:i===1?13:w*1.87,h,.52)
     sign(names[i].toUpperCase(),x,h*.84,z+.42,h*(i===1?.23:i===0?.28:.225))
     box(hall,x,h*.69,z+.32,w*.32,.065,.1,i===1||i===7||i===5?cyan:purple)
     if(i<2)sign(i?'DEVELOPMENT WORLD':'DESIGN WORLD',x,5.45,z+.5,i===1?.94:1.28)
   }
   if(i===0)ribbon(hall,true)
   if(i===1)for(let j=0;j<5;j++){
     const a=9-j*1.37,h=16-j*2,z=1-j*2.2
     for(const k of [-1,1]){
       box(hall,-8+k*a,h/2,z,.96,h,.94,'#47404b')
       box(hall,-8+k*(a-.43),h/2,z+.5,.13,h,.12,cyan)
     }
     box(hall,-8,h,z,a*2+1,1,.95,'#524957')
     box(hall,-8,h-.42,z+.5,a*2,.16,.13,cyan)
   }
   if(i===2){
     for(const k of [-1,1]){
       box(hall,k*5,.032,0,.032,.018,d*2,bronze)
       box(hall,k*2.4,.036,1.7,.65,.018,.045,k<0?purple:cyan)
     }
   }
   if(i===3){
     box(hall,1.8,.34,-2,5,.68,2.4)
     for(const k of [-1,1]){
       const ring=new T.Mesh(new T.TorusGeometry(.89,.068,8,48),surface(ink));ring.position.set(1.8+k*1.08,1.65,-2);hall.add(ring)
     }
     box(hall,1.8,1.65,-2,.46,.1,.09,ink)
     box(hall,-3.6,1.88,-1,2.6,3.76,.36,bronze)
     sign('Z',-3.6,2,-.75,2.6)
     print(profile.name,-3.6,.72,-.75,.33)
   }
   if(i===4){
     const jewel=new T.Mesh(new T.OctahedronGeometry(4.6),new T.MeshStandardMaterial({color:'#f7e3c8',flatShading:true}))
     jewel.position.set(0,6.3,-3);jewel.scale.y=1.04;hall.add(jewel)
     const band=ribbon(hall,false),cage=new T.Group();hall.add(cage)
     cage.position.set(0,6.3,-3);cage.rotation.set(.1,-.32,.14)
     for(const k of [-1,1]){
       box(cage,k*7,0,0,.48,9,.48,cyan)
       box(cage,0,k*4.5,0,14.45,.48,.48,cyan)
     }
     hall.userData.dual={band,cage}
     sign('ORIGIN NEXUS',0,.85,6,1.44)
   }
   if(i===5)box(hall,0,.61,-2,12,1.22,5.4)
   if(i===5){
     for(const {points} of spans)stroke(g,points.filter((_,j)=>j%4===0).map(p=>mini(p.x,p.y,p.z)),gray)
     sites.forEach((p,k)=>{
       const m=mini(p.x,levels[k],p.y),[x,z]=dimensions[k]
       const model=new T.Mesh(new T.BoxGeometry(.19*x,.14,.082*z),new T.MeshBasicMaterial({color:k===0?purple:k===1?cyan:bronze}))
       model.position.copy(m);parts.add(model)
       if(k!==2){
         for(const s of [-1,1])box(hall,m.x+.05*s*x,m.y-.5,m.z,.12,1,.14,bronze)
         if(k===4){
           const gem=new T.Mesh(new T.OctahedronGeometry(.37),surface(ivory));gem.position.copy(m);gem.position.y+=.48;hall.add(gem)
         }else if(k<2){
           const arch=new T.Mesh(k?new T.BoxGeometry(1,.12,.32):new T.TorusGeometry(.51,.09,6,20,PI),surface(k?cyan:purple))
           arch.position.copy(m);arch.position.y+=k?.65:.1;hall.add(arch)
           if(k)for(const s of [-1,1])box(hall,m.x+s*.46,m.y+.32,m.z,.1,.64,.32,cyan)
         }else box(hall,m.x,m.y+.18,m.z-.1,.13*x,.34,.18)
       }
       print(String(k).padStart(2,'0'),m.x,m.y+.35,m.z,.39)
     })
     parts.add(location)
     const face=new T.Mesh(new T.PlaneGeometry(800*.095/6,550*.041/3.82),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))
     face.rotation.x=-PI/2;face.position.set(0,1.9,-2.29);g.add(face);trip.board=face
   }
   if(i===6)historyItems.forEach((item,j)=>{
     const x=(j-(historyItems.length-1)/2)*3.84
     const h=2.7+j*.41
     box(hall,x,h/2,-3,3.15,h,.72,'#e2d1d4')
     box(hall,x,.62,-2.6,3.15,1.2,.08,'#9873b9')
     print(item.start||'—',x,h-.63,-2.48,.86,ink)
     print(item.organization,x,.65,-2.45,.28,'#ffffff')
     box(hall,x,.025,-1,3.84,.02,.07,purple)
   })
   if(i===7)['F','Ps','Ai','</>','⚛','JS'].forEach((s,j)=>{
     const x=(j-2.5)*3.5
     for(const side of [-1,1]){
       box(hall,x+side*1.72,2,-2,.12,4,.12,ink)
       box(hall,x,2+side*1.88,-2,3.5,.12,.12,ink)
     }
     box(hall,x,2,-2,2.6,2.6,.35)
     sign(s,x,2,-1.75,1.43)
   })
   if(i===8){
     box(hall,0,.2,-1,3.4,.4,1.5)
     box(hall,0,1.45,-1,1.75,2.12,.16,'#fff8ea')
     sign('CV',0,2,-.84,.48)
     for(let k=0;k<5;k++)box(hall,0,1.6-k*.18,-.9,1.2,.036,.03,bronze)
   }
   if(i===9)featured.forEach((d,j)=>{
     const x=(j-2)*7.2,z=-5
     frame(g,x,4,z,6.95,4.6,j<2?purple:cyan)
     const art=document.querySelectorAll('.canvas-prints svg')[j]
     if(art){
       const svg=art.cloneNode(true) as SVGElement
       svg.setAttribute('width','600');svg.setAttribute('height','300')
       const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg)))
       textures.add(map);map.colorSpace=T.SRGBColorSpace
       const image=new T.Mesh(new T.PlaneGeometry(6.8,3.9),new T.MeshBasicMaterial({map,toneMapped:false}))
       image.position.set(x,4,z+1.1);parts.add(image)
     }
     print(d.title,x,1.35,z,.57);print('DEMO',x,.72,z,.42)
   })
   if(i===10){
     box(hall,0,.23,-1,3.7,.46,1.8)
     frame(hall,0,1.34,-1,1.5,1)
     stroke(hall,[new V(-.75,1.84,-1),new V(0,1.23,-1),new V(.75,1.84,-1)])
     for(const k of [-1,1])stroke(hall,sample(44,u=>new V(4*u-2,1.3+k*.84*sin(PI*u),-.85)),k<0?purple:cyan)
   }
   const ghost=rim(.065,.12,i===1||i===7||i===5?cyan:purple)
   const guides=new T.LineSegments(new T.EdgesGeometry(unit),new T.LineBasicMaterial({color:i===1||i===7||i===5?cyan:purple,transparent:true,opacity:.56}))
   guides.scale.set(w*2,i===4?12:i<2?15:6,d*2);guides.position.y=guides.scale.y*.5;root.add(guides)
   ghost.visible=false
   const lines=g.children.filter((item):item is T.Line=>item instanceof T.Line&&item!==ghost)
   return {g,guides,hall,ghost,disk,title,parts,lines,circle,start:-1,done:trip.seen.has(i)}
 })
 const field=new T.Group();root.add(field)
 for(let j=0;j<(low?6:16);j++){
   const x=(j%2?-1:1)*(36+j*3),z=-49-j*6
   frame(field,x,0,z,12+j,22+j*2,'#e2d6d3')
   frame(field,x+5,0,z-6,12+j,22+j*2,'#e8dbd9')
 }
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
 function update(t:number,sec:number,still:boolean,vision:boolean){
   const e=trip.explore
   const show=trip.show
   decks.visible=show.mix<.55
   const pos=trip.position
   if(still||trip.postcard)t=0
   location.position.set(pos.x*.095,1.55+trip.altitude*.066,-2+(pos.y+54)*.041)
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
     const build=i<2?7.15:i===4?9.6:begin+.24
     const structure=smooth(ftime,build,build+2.18)
     if(forming&&structure>0&&structure<1){
       const objects=node.hall.children
       const index=Math.floor(structure*objects.length)
       const pen=trip.tips[i]
       objects[index].getWorldPosition(pen.point)
       pen.weight=1
       objects.forEach((o,j)=>o.visible=j<=index)
       node.hall.userData.building=true
     }else if(node.hall.userData.building){
       node.hall.children.forEach(o=>o.visible=true)
       node.hall.userData.building=false
     }
     ghost.visible=vision||forming&&rim<1
     node.disk.scale.set(forming?rim:1,1,forming?rim:1)
     node.disk.position.y=-.19-(forming?1-rim:0)*1.3
     for(const obj of g.children){
       if(obj!==node.disk&&obj!==parts&&obj!==title&&!(obj instanceof T.Line))obj.visible=!forming||structure>.58
     }
     node.hall.visible=!forming||structure>0
     node.hall.scale.y=forming?.84+.16*structure:1
     if(i===4){
       const {band,cage}=node.hall.userData.dual
       const split=show.id===4?show.mix*(still?0:sin(PI*smooth(show.time,1,7))):0
       band.position.x=-split*6;cage.position.x=split*6
       band.rotation.y=.08*sin(t*.48);cage.rotation.y=-.32+.12*sin(t*.42)
       if(show.id===4)node.hall.visible=true
     }
     g.visible=forming?(ftime>=begin):(i<2||i===4)&&reveal>.2||i===trip.current||distance<(145+trip.distance*29)*reveal
     if(show.mix>.55&&i!==show.id)g.visible=false
     node.guides.visible=g.visible&&(vision||forming&&structure<1)&&!show.active
     if(!g.visible)return
     if(i===5)g.children[g.children.length-1].visible=!forming&&distance<16
     if(!assigned&&!node.done&&(i===trip.active||trip.path[0]===i&&trip.duration-trip.elapsed<3.5)&&sec>=6.6&&node.start<0)node.start=t
     const elapsed=node.start<0?-1:t-node.start
     const amount=node.done||still?1:smooth(elapsed,.42,3.15)
     if(amount===1&&node.start>=0){node.done=true}
     node.circle.visible=trip.current!==i||!trip.fracture
     title.visible=i===2&&(!forming||ftime>14)
     parts.visible=forming?structure>.55:trip.distance<7
     parts.children.forEach((o,k)=>o.visible=!forming||k<structure*parts.children.length)
     if(i===8)g.rotation.y=0
     if(i===4)g.rotation.y=0
     const tracing=!assigned&&elapsed>=0&&elapsed<3.85&&!still&&(trip.active===i||trip.path[0]===i)
     lines.forEach((line,k)=>{
       if(i===5&&k>3)line.visible=true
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
       if(i===2)node.circle.scale.x+=arrival*.2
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
           obj.position.set((Math.floor(j/3)-2)*7.2,4,-3.9);obj.scale.setScalar(1)
         }
         if(obj instanceof T.Mesh)obj.rotation.y=k*Math.atan2(pos.x-g.position.x-obj.position.x,Math.abs(pos.y-g.position.z-obj.position.z)+1)
       })
     }
     if(show.id===i){
       if(i!==4)node.hall.visible=false
       const f=show.mix
       title.visible=false
       parts.visible=false
       node.circle.visible=false
       for(const obj of g.children)if(obj!==node.disk&&obj!==node.circle&&obj!==node.hall&&!(obj instanceof T.Line))obj.visible=false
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
export function Landscape({trip,low,reduced,opening,vision}:{vision:boolean,trip:Expedition,low:boolean,reduced:boolean,opening:number|null}){
 const [land]=useState(()=>create(trip,low))
 useEffect(()=>()=>land.dispose(),[land])
 useFrame(({clock})=>land.update(clock.elapsedTime,buildTime(opening,false),reduced,vision))
 return <primitive object={land.root}/>
}

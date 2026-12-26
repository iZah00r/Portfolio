import {useEffect,useState} from 'react'
import {useFrame} from '@react-three/fiber'
import * as T from 'three'
import {foundationTime,strike} from './forge'
import {crossings} from './crossings'
import {sites,radii,names,ground,type Expedition} from './geography'
import {profile,experience,groups} from '../foundation/profile'
import {plot,featured} from '../foundation/atlas'
import {buildTime} from '../foundation/construction'
import {disposeTree} from './geometry'

const V=T.Vector3,ink='#353438',gray='#aaa9a8',purple='#9166ce',cyan='#159ca5'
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
 const sheet=document.createElement('canvas');sheet.width=800;sheet.height=550
 const board=new T.CanvasTexture(sheet);board.colorSpace=T.SRGBColorSpace;textures.add(board)
 const nodes=sites.map((site,i)=>{
   const g=new T.Group(),h=ground(site.x,site.y)
   g.position.set(site.x,h,site.y);root.add(g)
   const color=i===0?purple:i===1?cyan:ink
   const r=radii[i]
   const disk=new T.Mesh(new T.CylinderGeometry(r,r-.85,1.35,96),new T.MeshStandardMaterial({color:'#faf9f5',roughness:1}))
   disk.position.y=-.69;g.add(disk)
   for(const y of [0,-.38,-1.4])stroke(g,sample(96,u=>new V((r+y*.55)*cos(turn*u),y,(r+y*.55)*sin(turn*u))),y===0?color:gray)
   const circle=stroke(g,sample(80,u=>new V(2.65*cos(u*turn),.06,2.65*sin(u*turn))),color)
   const title=label(g,names[i].toUpperCase(),0,3.45,-2,.72,color)
   const parts=new T.Group();g.add(parts)
   const print=(s:string,x:number,y:number,z:number,size=.62,c=color)=>label(parts,s,x,y,z,size,c)
   if(i===2){
     print('00 / 00',2, .24,1,.38)
     const seed=new T.Mesh(new T.SphereGeometry(.09),new T.MeshBasicMaterial({color:ink}));g.add(seed)
   }
   if(i===3){
     for(let n=0;n<12;n++)stroke(g,[new V(-13,19,-4-n*.18),new V(-2,19,-4-n*.18),new V(-13,1,-4-n*.18),new V(-2,1,-4-n*.18)],n?gray:ink)
     print(profile.name,-5,5,-2,1.25)
     ;['UI/UX','Software','Visual design','Game development','Creative engineering'].forEach((s,j)=>print(s,-9+j*1.8,7+j*1.6,-3,.6))
   }
   if(i===4){
     for(let j=0;j<15;j++)stroke(g,sample(150,u=>{
       const a=u*turn,k=j*PI/15
       return new V(13*cos(a)*cos(k)+5*sin(a)*sin(k),21+18*sin(a+k*.26),-7+10*cos(a)*sin(k))
     }),j===2?purple:j===10?cyan:j%4?gray:ink)
     const nucleus=new T.Mesh(new T.IcosahedronGeometry(1.35,1),new T.MeshStandardMaterial({color:ink}))
     nucleus.position.set(0,20,-7);g.add(nucleus)
     ;['∑','01','π','λ','{}','∞'].forEach((s,j)=>print(s,6*cos(j),8+4*sin(j),-4,2))
   }
   if(i===5){
     frame(g,0,6.55,-5,17.8,12.5)
     const face=new T.Mesh(new T.PlaneGeometry(17.4,12),new T.MeshBasicMaterial({map:board}))
     face.position.set(0,6.55,-5);g.add(face);trip.board=face
   }
   if(i===6){
     const milestones=[profile.education,...experience.map(e=>e.organization+' '+e.start)]
     milestones.forEach((s,j)=>{
       const a=turn*j/milestones.length,x=15*sin(a),y=3,z=-15*cos(a)
       frame(g,x,y,z,7,3);print(s.slice(0,23),x,y+.23,z,.37)
       print(j?experience[j-1].title:'BUITEMS · 2026',x,y-.48,z,.25)
     })
     stroke(g,sample(90,t=>new V(15*sin(turn*t),.05,-15*cos(turn*t))))
   }
   if(i===7)Object.values(groups).forEach((list,j)=>{
    const pts=list.map((s,k)=>{
     const a=turn*k/list.length,b=new V((j-1)*12+4.6*cos(a),7+5*sin(a),-9+3*sin(a*2)+Math.abs(j-1)*6)
     print(s,b.x,b.y,b.z,.44,j===0?purple:j===1?cyan:ink);return b
    })
    stroke(g,pts,j?cyan:purple)
   })
   if(i===8)for(let j=0;j<4;j++){
     frame(g,-j*.32,5+j*.18,-4-j*.4,6,9)
     if(!j){print('CV',0,7,-4,2);print(profile.resume?'Résumé':'Unavailable',0,3,-4)}
   }
   if(i===9)featured.forEach((d,j)=>{
     const x=15*sin(j*turn/5),z=-15*cos(j*turn/5)
     frame(g,x,5,z,3.8,5,j<2?purple:cyan)
     const art=document.querySelectorAll('.canvas-prints svg')[j]
     if(art){
       const svg=art.cloneNode(true) as SVGElement
       svg.setAttribute('width','600');svg.setAttribute('height','300')
       const map=new T.TextureLoader().load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg)))
       textures.add(map);map.colorSpace=T.SRGBColorSpace
       const image=new T.Mesh(new T.PlaneGeometry(3.5,1.75),new T.MeshBasicMaterial({map,toneMapped:false}))
       image.position.set(x,5.85,z+1.1);parts.add(image)
     }
     print(d.title,x,4,z,.62);print('DEMO',x,3.35,z,.4)
     stroke(g,sample(60,t=>new V(x+1.35*sin(turn*t*(j+1)),6+cos(t*turn),z+sin(turn*t))),j<2?purple:cyan)
   })
   if(i===10){
     label(g,'@',0,9,-5,15)
     print(profile.email,0,4.5,-2,.72)
     for(let j=-6;j<=6;j++)stroke(g,[new V(j*2,.3,-6),new V(0,8,-5)],gray)
   }
   if(i<2)for(let j=0;j<6;j++){
     const sign=j%2?1:-1,x=sign*(6+j)
     if(i)frame(g,x,7+j,-4+j,3,9,cyan)
     else stroke(g,sample(72,u=>new V(x+4*sin(turn*u),u*20,-5+6*cos(turn*u))),purple)
     if(j%3===0)print(i?'01 {} 10':'Bézier',x,3+j,-3,.84)
   }
   const lines=g.children.filter((item):item is T.Line=>item instanceof T.Line)
   return {g,disk,title,parts,lines,circle,start:-1,done:trip.seen.has(i)}
 })
 const field=new T.Group();root.add(field)
 const fragments=['π','∑','ƒ','∞','∫','→','01','{}','<>','λ','Z','∂','10','[ ]']
 const random=(n:number)=>Math.abs(sin(n*43.174)*834.41)%1
 for(let i=0;i<(low?45:96);i++){
   const x=random(i+7)*350-175,z=-random(i+43)*240+32,y=ground(x,z)+random(i+64)*40+1
   if(Math.abs(x)<4&&z>-17)continue
   const c=x>17?cyan:x<-24?purple:gray
   label(field,x>16?['0101','=>','101','{ }'][i%4]:fragments[i%14],x,y,z,.7+random(i+81)*2,c)
   if(i%4===0){
    const geo=new T.EdgesGeometry(new T.IcosahedronGeometry(1+random(i)*3))
    const mesh=new T.LineSegments(geo,new T.LineBasicMaterial({color:c}));mesh.position.set(x,y+4,z);field.add(mesh)
   }
 }
 for(let j=0;j<18;j++)stroke(field,sample(144,u=>{
   const k=turn*u
   return new V(-25+9*cos(k)+j*.19,7+6*sin(k+j*.1),-9+8*sin(2*k))
 }),j%4?gray:purple)
 for(let j=0;j<14;j++)stroke(field,sample(180,u=>new V(155*u-80,8+j*.33+7*sin(13*u+j*.14),-51+15*cos(u*turn))),gray)
 const code=label(field,'let reality = design + logic;',17,5,-24,.9,cyan)
 const stream=label(field,'01001101',0,0,0,.7,cyan)
 const decks=new T.Group();root.add(decks)
 const routes=crossings(decks,trip)
 let last=-1
 function update(t:number,sec:number,still:boolean){
   const e=trip.explore
   const show=trip.show
   decks.visible=show.mix<.55
   const pos=trip.position
   if(t-last>.18||last<0){plot(sheet.getContext('2d')!,trip);board.needsUpdate=true;last=t}
   if(still)t=0
   const f=still?0:t*.13%1
   stream.position.lerpVectors(nodes[9].g.position,nodes[1].g.position,f);stream.position.y+=1
   code.position.y=6+sin(t*.55)
   const phase=.5+.5*sin(t*.7)
   code.scale.y=.95*smooth(phase,.22,.84)
   stream.scale.y=.85*(1-smooth(phase,.6,1))
   const ftime=trip.forgeTime,forming=trip.forging
   const reveal=forming?smooth(ftime,strike,5.4):smooth(sec,3,6.55)
   field.visible=reveal>.1&&show.mix<.55
   for(const obj of field.children){
    if(obj.userData.rest)obj.position.copy(obj.userData.rest)
    const d=Math.hypot(obj.position.x-pos.x,obj.position.z-pos.y)
    obj.visible=d>29&&d<80*reveal&&obj.position.z<pos.y-15
    if(trip.distance>3)obj.visible=false
    if(obj instanceof T.LineSegments)obj.rotation.y=t*.05
    if(e.enabled&&obj!==stream&&obj!==code&&(obj instanceof T.Sprite||obj instanceof T.LineSegments)){
      const near=1-smooth(Math.hypot(d,obj.position.y-trip.altitude-2),3,20)
      if(!still&&near&&d>2&&trip.distance<3){
        if(!obj.userData.rest)obj.userData.rest=obj.position.clone()
        obj.visible=true
        obj.position.x+=near*e.direction.x*e.intensity*1.2
        obj.position.z+=near*e.direction.y*e.intensity*1.2
        obj.position.y+=near*(e.lift*.52+e.ripple*.5)
        if(obj instanceof T.Sprite)obj.material.rotation=near*.24*e.direction.x
        else obj.rotation.y+=near*.3
      }else if(obj instanceof T.Sprite)obj.material.rotation=0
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
   nodes.forEach(({g,parts,title,lines},i)=>{
     const node=nodes[i],distance=pos.distanceTo(sites[i])
     const begin=foundationTime(i)
     const rim=smooth(ftime,begin,begin+1.44)
     const structure=smooth(ftime,i<2?9:begin+.24,i<2?12:begin+2.62)
     node.disk.scale.set(forming?rim:1,1,forming?rim:1)
     for(const obj of g.children){
       if(obj!==node.disk&&obj!==parts&&obj!==title&&!(obj instanceof T.Line))obj.visible=!forming||structure>.58
     }
     g.visible=forming?(ftime>=begin&&(ftime<8.5||i<4||distance<95)):i<2&&reveal>.2||i===trip.current||distance<(85+trip.distance*29)*reveal
     if(show.mix>.55&&i!==show.id)g.visible=false
     if(!g.visible)return
     if(i===5)g.children[g.children.length-1].visible=forming?structure>.7:distance<25
     if(!assigned&&!node.done&&(i===trip.active||trip.path[0]===i&&trip.duration-trip.elapsed<3.5)&&sec>=6.6&&node.start<0)node.start=t
     const elapsed=node.start<0?-1:t-node.start
     const amount=node.done||still?1:smooth(elapsed,.42,3.15)
     if(amount===1&&node.start>=0){node.done=true}
     node.circle.visible=trip.current!==i||!trip.fracture
     title.visible=forming?i>2&&structure>.53&&ftime<8.28:distance<22&&distance>3&&trip.distance<4
     parts.visible=forming?structure>.49&&ftime<8.23&&i>2:trip.distance<4&&distance<radii[i]+8
     parts.children.forEach((o,k)=>o.visible=forming?k===0||i===7&&k%5===0:amount>=(k+1)/parts.children.length)
     if(i===8)g.rotation.y=(1-amount)*-.36
     if(i===4)g.rotation.y=sin(t*.16)*.13
     const tracing=!assigned&&elapsed>=0&&elapsed<3.85&&!still&&(trip.active===i||trip.path[0]===i)
     lines.forEach((line,k)=>{
       if(i===3&&k>3)line.visible=forming?ftime<7.91:distance<40||trip.distance>2
       const attr=line.geometry.attributes.position
       const count=Math.floor(attr.count*(forming?(k<4?rim:structure):tracing?amount:reveal))
       if(forming&&i>=2&&ftime<8.35&&k===(rim>.62&&lines.length>4?4:0)){
         const pen=trip.tips[i]
         pen.point.fromBufferAttribute(attr,Math.max(0,count-1))
         line.localToWorld(pen.point)
         pen.weight=smooth(ftime,begin-.28,begin)*(1-smooth(ftime,begin+3.5,begin+3.94))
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
       if(i===4)g.rotation.y+=force*.19
       if(i===8)g.rotation.y+=force*.17
       for(let k=4;k<lines.length;k++){
         const stroke=lines[k]
         const wave=force*(still?0:sin(t*1.82+k*.39))
         if(i===3){
           stroke.position.y=stroke.position.z=0;stroke.position.x=(k-9)*arrival*.36
           stroke.rotation.y=wave*.04
         }else if(i===10)stroke.scale.x=1-arrival*.26
         else if(i===4)stroke.rotation.z=wave*.1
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
       if(i===3&&parts.children[0])parts.children[0].scale.y=.72+arrival*.47
       if(i===5)lines[4].scale.x=1+arrival*.04
       if(i===7||i===6||i===9)parts.children.forEach((obj,j)=>{
         const d=Math.hypot(pos.x-g.position.x-obj.position.x,pos.y-g.position.z-obj.position.z)
         const k=still?0:1-smooth(d,1.4,6)
         obj.rotation.z=i===7?.06*k*sin(t+j):0
         if(i===9&&obj instanceof T.Mesh){
           const a=Math.floor(j/3)*turn/5
           obj.position.set(15*sin(a),5.85,-15*cos(a)+1.1);obj.scale.setScalar(1)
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
           art.scale.setScalar(1.44*(show.reduced?1:smooth(show.time,1.5,2.7))*f)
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

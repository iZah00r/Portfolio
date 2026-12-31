import * as T from 'three'
import {useMemo,useEffect} from 'react'

function artwork(id:number){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=512
 const p=canvas.getContext('2d')!
 const rect=(x:number,y:number,w:number,h:number,c:string)=>{p.fillStyle=c;p.fillRect(x,y,w,h)}
 const violet='#9761da'
 rect(0,0,512,512,'#f9f4ff')
 if(id===1){
   p.fillStyle='#20162d';p.font='bold 56px Arial';p.fillText('S T R O K E',78,280)
   p.fillStyle=violet;p.fillText('/',424,280)
 }else if(id===2){
   for(let i=0;i<20;i++){
     const g=p.createLinearGradient(0,i*38,512,130)
     g.addColorStop(0,['#3f244d','#9057d6','#fce1dd','#eed5eb'][Math.floor(i/5)])
     g.addColorStop(1,['#c793fc','#ffeae8','#f1b9b5','#8743b8'][Math.floor(i/5)])
     p.fillStyle=g;p.beginPath();p.moveTo(-10,i*32+25)
     p.bezierCurveTo(330,i*25+110,190,i*33-240,520,i*31-183);p.lineTo(520,520);p.lineTo(-10,520);p.fill()
   }
 }else if(id===6){
   const g=p.createLinearGradient(0,0,0,512);g.addColorStop(0,'#302842');g.addColorStop(1,'#dda7e0')
   p.fillStyle=g;p.fillRect(0,0,512,512);p.fillStyle='#ffd5f4';p.beginPath();p.arc(390,101,24,0,7);p.fill()
   for(let i=0;i<4;i++){
     const y=146+i*87,x=216+120*Math.sin(i*4)
     for(let j=0;j<55;j++){
       p.fillStyle=j<26?['#f0c5fc','#d19ae0','#ae85d4'][j%3]:['#30274c','#604779','#584170'][j%3]
       p.beginPath();p.moveTo(x,y);p.lineTo(10*j,y+245+40*Math.cos(j));p.lineTo(10*j+27,y+276);p.fill()
     }
     p.fillStyle='#45345f';p.fillRect(0,y+240,512,140)
   }
 }else if(id>=10){
   rect(0,0,512,512,'#e7daef')
   const f=(id-10)*.52+.14
   p.strokeStyle='#292038';p.lineWidth=12;p.lineCap='round'
   p.fillStyle='#292038';p.beginPath();p.arc(289,88,22,0,7);p.fill()
   for(const a of [-1,1]){
     p.beginPath();p.moveTo(275,123);p.lineTo(222,262);p.lineTo(219+a*f*103,330-a*f*53);p.lineTo(160+a*f*151,439-f*70);p.stroke()
     p.beginPath();p.moveTo(259,165);p.lineTo(252-a*86*f,219);p.lineTo(275-a*145*f,208-a*49);p.stroke()
   }
 }else{
   rect(0,0,512,63,'#eee6f6');rect(30,24,13,13,violet)
   for(let i=0;i<9;i++){rect(25,92+i*41,9,9,violet);rect(46,92+i*41,58+(i%3)*11,6,'#c1afcd')}
   if(id===8){p.strokeStyle=violet;p.lineWidth=15;p.beginPath();p.arc(317,250,121,0,5.8);p.stroke()}
   else{
     const g=p.createLinearGradient(0,200,0,480);g.addColorStop(0,violet);g.addColorStop(1,'#e8d9f7')
     p.fillStyle=g;p.beginPath();p.moveTo(160,361);p.bezierCurveTo(264,161,288,410,372,245);p.quadraticCurveTo(449,150,485,223);p.lineTo(485,470);p.lineTo(160,470);p.fill()
   }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map
}
function Panel({id,x,w,h,z=0}:{id:number;x:number;w:number;h:number;z?:number}){
 const map=useMemo(()=>artwork(id),[id])
 useEffect(()=>()=>map.dispose(),[map])
 return <group position={[x,h/2+(id>=10?1.4:.4),z]}>
 <mesh><boxGeometry args={[w+.09,h+.09,.1]}/><meshStandardMaterial color={id>=10?'#f9f4ff':'#83718f'}/></mesh>
 <mesh position-z={.056}><planeGeometry args={[w,h]}/><meshBasicMaterial toneMapped={false} map={map}/></mesh>
 {id<10&&[-1,1].map(k=><mesh key={k} position={[k*w*.45,-h/2-.2,0]}><boxGeometry args={[.08,.42,.12]}/><meshStandardMaterial color="#655273"/></mesh>)}
 </group>
}
export function Folio({i}:{i:number}){
 if(i===0)return <group>{[-5,-2,2.65,5.1].map((x,k)=><Panel key={x} x={x} id={k===2?8:0} w={k===1?6:2.2} h={[3.7,5,4,3][k]} z={k===1?1:0}/>)}</group>
 if(i===1)return <group><Panel id={1} x={2.4} w={3.6} h={2.25}/><mesh position={[-2,.38,0]}><boxGeometry args={[4.6,.76,2.4]}/><meshStandardMaterial color="#f5ecff"/></mesh></group>
 if(i===2)return <group><Panel id={2} x={-1.95} w={3} h={3.55}/><Panel id={6} x={1.95} w={3} h={3.55}/></group>
 if(i===3)return <group>{[-1,0,1].map(k=><Panel key={k} id={11+k} w={3.22} h={2.4} x={k*3.7}/>)}
 <mesh position-y={.87}><boxGeometry args={[10.8,.06,.06]}/><meshBasicMaterial color="#8240c0"/></mesh>
 {[-1,0,1].map(k=><mesh key={k} position={[k*3.7,.87,0]}><sphereGeometry args={[.19,12,8]}/><meshStandardMaterial color="#9c68db"/></mesh>)}</group>
 if(i===4)return <group>{[1,2,3,1,3].map((h,j)=><mesh key={j} position={[[ -5,-3.6,-2.2,1,5][j],h*.5,2.5]}><boxGeometry args={[1.39,h,1.8]}/><meshStandardMaterial color="#e5d5ef"/></mesh>)}
 <mesh position={[5,4.4,0]}><boxGeometry args={[.08,3,.08]}/><meshBasicMaterial color="#563477"/></mesh>
 <mesh rotation-z={-Math.PI/2} position={[5.65,5.6,0]}><coneGeometry args={[.42,1.4,3]}/><meshBasicMaterial color="#964ae0"/></mesh>
 <mesh><boxGeometry args={[.8,.8,.8]}/><meshStandardMaterial color="#9155d6"/></mesh></group>
 return <group/>
}

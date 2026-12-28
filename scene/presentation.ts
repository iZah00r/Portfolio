import {Color,MathUtils,Vector3,type PerspectiveCamera} from 'three'
import {sites,levels,spans,xy,itinerary,climbs} from './geography'
import type {Rig} from './rig'
import type {Motion} from './controller'
import {profile,experience} from '../foundation/profile'
import {demos} from '../foundation/demos'

export const work=demos.filter(p=>p.featured)
export const historyItems=[...experience.filter(e=>e.start).sort((a,b)=>a.start.localeCompare(b.start)),
 {id:'degree',organization:'BUITEMS',title:'BS Computer Science',start:'2026',end:'',description:profile.education},
 ...experience.filter(e=>!e.start)]
export const fields=['Full-stack','UI/UX','Games','Visual design','AI','Tools']
export const phases=['Point','Line','Geometry','Design','Code','Binary','Form']
const {smoothstep:s,lerp}=MathUtils
const {sin,cos,PI}=Math,tau=2*PI
const ink=new Color('#242329'),violet=new Color('#7043ce'),cyan=new Color('#00798d'),hot=new Color('#d54b20')
// Single-line pen paths on a four by six grid. Spaces lift the nib.
const alphabet:Record<string,string>={
 A:'062046 1545',B:'06003041422303 2344453606',C:'4130100105163645',D:'06002041452606',E:'40000646 0333',F:'400006 0333',G:'41301001051636454323',H:'0006 4046 0343',I:'0040 2026 0646',J:'4045361605',K:'0006 400346',L:'000646',M:'0600234046',N:'06004640',O:'100105163645413010',P:'06003041423303',Q:'100105163645413010 2446',R:'06003041423303 2346',S:'413010010213334445361605',T:'0040 2026',U:'000516364540',V:'002640',W:'0005234540',X:'0046 0640',Y:'002340 2326',Z:'00400646',
 0:'100105163645413010 0541',1:'112026 0646',2:'01103041420646',3:'0040233344453606',4:'300444 3036',5:'4000033344453606',6:'40300105163645433303',7:'004016',8:'100102133342413010 1304051636454433',9:'4333130102103041453606',
 '@':'34321303243444301001051636','/':'0640','.':'2526','+':'0343 2125','-':'0343','<':'400346','>':'004306','=':'0242 0444'
}
type Job={a:Vector3,b:Vector3,color:Color,start:number,end:number,pen:number}
type Draw=(a:Vector3,b:Vector3,color:Color)=>void
export class Presentation{
 id=-1
 index=0
 step=0
 time=0
 weight=0
 closing=false
 reduced=false
 duration=0
 jobs:Job[]=[]
 tips=Array.from({length:20},()=>new Vector3())
 inks=Array<Color>(20)
 weights=new Float32Array(20)
 private eye=new Vector3()
 private target=new Vector3()
 private temp=new Vector3()
 private end=new Vector3()
 private hand=new Vector3()
 private gesture=false
 private links:{source:Vector3,to:Vector3}[]=[]
 private edge=new Vector3()
 private point=new Vector3()
 private marker=new Vector3()
 private previous=new Vector3()
 private compass=false
 private targetSkill=''
 get active(){return this.id>=0}
 get count(){return [3,5,6,7,8,9].includes(this.id)?20:12}
 get progress(){return Math.min(1,this.time/this.duration)||0}
 get demand(){return !this.closing&&this.progress<1?this.count-12:0}
 private resonanceSeen=false
 private resonanceRate=1
 open(id:number,reduced:boolean){
   if(this.active||!sites[id])return
   this.resonanceRate=id===4&&this.resonanceSeen?2:1
   if(id===4)this.resonanceSeen=true
   this.id=id;this.reduced=reduced;this.weight=reduced?1:0
   this.closing=false;this.select(id===5?2:0)
 }
 select(index:number,step=0,skill='',fly=false){
   this.compass=fly
   this.links=[];this.targetSkill=skill
   this.time=0;this.index=index;this.step=step;this.gesture=false
   this.jobs=[];this.duration=0
   this.compose()
   if(this.reduced)this.skip()
 }
 skip(){this.time=this.duration;this.weight=1;this.gesture=true}
 close(){this.closing=true;if(this.reduced)this.finish()}
 finish(){this.id=-1;this.links=[];this.jobs=[];this.weight=0;this.weights.fill(0)}
 update(dt:number,m:Motion,reduced:boolean){
   if(!this.active)return
   if(reduced&&!this.reduced)this.skip()
   this.reduced=reduced
   if(this.closing){
     if(m.action)m.cancel()
     this.weight=Math.max(0,this.weight-dt*1.65)
     if(!this.weight||reduced)this.finish()
     return
   }
   this.weight=Math.min(1,this.weight+dt*1.18)
   dt*=this.resonanceRate
   this.time=Math.min(this.duration+.5,this.time+dt)
   if(!this.gesture&&this.time>.38){
     this.gesture=true;m.pose(this.id===10?'Reach':this.id===8?'Adjust':this.id===6||this.id===5?'Point':this.id===3||this.id===7?'Reach':'Trace')
   }
   if(!reduced&&this.time>=this.duration&&this.time-dt<this.duration)m.pose(this.id===10?'Wave':'Adjust')
 }
 get mix(){return s(this.weight,0,1)}
 pose(r:Rig){
   const p=sites[this.id],f=this.mix
   const stride=this.reduced?0:sin(this.weight*PI)
   const reach=f*s(this.time,.16,.76)*(1-s(this.progress,.68,1))
   r.root.position.x=lerp(r.root.position.x,p.x-3.68,f)
   r.root.position.z=lerp(r.root.position.z,p.y+.55,f)
   r.root.rotation.y=lerp(r.root.rotation.y,1.22+.74*reach,f)
   const pull=this.id===6||this.id===8
   const cast=this.id===0||this.id===4||this.id===9
   r.root.rotation.z+=reach*(cast?.14:pull?-.09:.045)*sin(this.progress*tau)
   r.head.rotation.x-=.24*reach
   r.head.rotation.y+=.32*reach
   if(this.id===5){
     const [x,y]=xy(sites[this.index].x,sites[this.index].y)
     r.head.rotation.y+=reach*(x-400)/960
     r.head.rotation.x+=reach*(y-270)/540
   }
   for(const l of r.limbs){
     const step=stride*sin(this.weight*tau*2)*l.side
     l.foot.z+=.35*step;l.foot.y+=.2*Math.max(0,step);l.knee.z+=.2*step
     const a=reach*(l.side>0||this.id===4||this.id===10?1:.28)
     const sweep=pull?1.1+1.25*s(this.time,.45,1.32):cast?2.24-.9*s(this.time,1,1.55):1.89+.32*sin(this.time*2+this.index+l.side)
     l.hand.y=lerp(l.hand.y,this.id===5?1.25-sites[this.index].y*.005:sweep,a)
     l.hand.z=lerp(l.hand.z,.42+.42*s(this.time,.52,1.28),a);l.elbow.z=lerp(l.elbow.z,.42,a)
     l.elbow.y=lerp(l.elbow.y,1.54,a)
   }
   r.update();r.root.updateWorldMatrix(true,false)
 }
 camera(lens:PerspectiveCamera,zoom:number){
   const f=this.mix,p=sites[this.id],mobile=lens.aspect<=1
   const width=mobile?Math.max(11.8,16*lens.aspect):Math.max(17,7.6*lens.aspect)
   const depth=width/(2*lens.aspect*Math.tan(lens.fov*PI/360))
   const x=p.x+(mobile?0:width*.18),y=levels[this.id]+(mobile?3-width/lens.aspect*.24:3)
   this.target.set(0,0,-1).applyQuaternion(lens.quaternion).multiplyScalar(depth).add(lens.position)
   const side=[-2,0,0,-2.4,1.8,3.1,(this.index-2.5)*.72,1.5,0,-1.5,0][this.id]
   const height=[1,1,1,1,-1,5,1,2,0,1,.7][this.id]
   lens.position.lerp(this.eye.set(x+side,Math.max(y+height,levels[this.id]+.65),p.y+depth),f)
   lens.lookAt(this.target.lerp(this.eye.set(x,y,p.y),f))
   lens.updateMatrixWorld()
   return lerp(zoom,1,f)
 }
 private compose(){
   const id=this.id,j=this.index,home=sites[id],base=levels[id]
   const v=(x:number,y:number,z=0)=>new Vector3(home.x+x,base+y,home.y+z)
   let n=0
   const path=(points:Vector3[],start:number,len:number,color=ink,pen=n++%this.count)=>{
     const dt=len/(points.length-1)
     for(let k=1;k<points.length;k++)this.jobs.push({a:points[k-1],b:points[k],color,start:start+(k-1)*dt,end:start+k*dt,pen})
     this.duration=Math.max(this.duration,start+len)
   }
   const text=(str:string,x:number,y:number,width:number,t:number,color=ink)=>{
     const size=width/(6*str.length)
     const pen=n++%this.count
     Array.from(str.toUpperCase()).forEach((ch,k)=>{
       const paths=alphabet[ch]?.split(' ')??[]
       const len=Math.min(.28,2.65/str.length)
       paths.forEach((seg,h)=>path(Array.from({length:seg.length/2},(_,i)=>v(x-width/2+(k*6+Number(seg[2*i])+1)*size,y+(3-Number(seg[2*i+1]))*size,.1)),t+len*(k+h/paths.length),len/paths.length,color,(pen+Math.floor(k/3)*4)%this.count))
     })
   }
   const curve=(fn:(a:number)=>Vector3,t:number,len:number,c=ink)=>path(Array.from({length:65},(_,i)=>fn(tau*i/64)),t,len,c)
   const oval=(x:number,y:number,w:number,h:number,t:number,c=ink)=>curve(a=>v(x+w*cos(a),y+h*sin(a),.28*sin(a)),t,1.25,c)
   const rect=(x:number,y:number,w:number,h:number,t:number,c=ink,z=0)=>path([v(x-w,y-h,z),v(x-w,y+h,z),v(x+w,y+h,z),v(x+w,y-h,z),v(x-w,y-h,z)],t,1.42,c)
   // Temporary split pens register the corners of the working area before merging.
   if(this.count===20&&id!==5){
     for(let k=0;k<8;k++){
       const dx=k%4<2?-1:1,dy=k<4?-1:1
       const x=.6+dx*3.96,y=3.1+dy*2.68
       path([v(x,y),v(x-(k%2?0:.36*dx),y-(k%2?.36*dy:0))],.81+k*.055,.6,k%2?cyan:violet,k+12)
     }
   }
   const demo=(kind:number)=>{
     if(kind===0){
       const nodes=['UI','API','APP','SQL']
       nodes.forEach((label,k)=>{
         const x=k*1.92-2.18
         rect(x,3,.72,.65,.78+k*.13,cyan);text(label,x,3,.96,1.44+k*.23)
         if(k)path([v(x-1.2,3),v(x-.72,3)],2+k*.26,.32,hot)
       })
       path([v(-2.18,2.21),v(3.58,2.21),v(3.58,1.7),v(-2.18,1.7)],3,2.2,cyan)
     }else if(kind===1){
       rect(.7,3,3.15,1.64,.65)
       rect(-1.64,3,.55,1.25,1.2,violet)
       for(let k=0;k<3;k++)rect(-.04+k*1.36,3.6,.56,.55,1.63+k*.2,k===1?cyan:ink)
       path([v(-.6,1.84),v(.45,2.4),v(1.5,2),v(3.2,2.7)],2.34,1.21,violet)
     }else if(kind===2){
       for(let k=0;k<4;k++)rect(-2+k*1.8,1.37+k*.44,.69,.14,.74+k*.22)
       path(Array.from({length:61},(_,k)=>v(-2+k*.09,1.8+k*.022+1.12*Math.abs(sin(k*PI/20)))),1.76,2.48,violet)
     }else if(kind===3){
       oval(.3,3,1.6,1.6,.72,violet);rect(1.55,2.7,1.4,1.4,1.16,cyan,.43)
       text('Aa',.84,3,2.6,2.1)
     }else if(kind===4){
       for(let k=-1;k<=1;k++)for(let h=-1;h<=1;h++)path([v(-2,3+k),v(.6,3+h*1.4,.55),v(3,3-k)],1.1+(k+h+2)*.3,1.48,k?violet:cyan)
     }else if(kind===5&&id===7){
       path([v(-2,3),v(3.35,3)],1,2,ink)
       path([v(-1.1,3),v(-.25,4),v(1,4),v(2,3)],1.46,1.22,violet)
       for(const x of [-2,-1.1,2,3.35])oval(x,3,.13,.13,1.34+x*.1,cyan)
       text('Git',.58,1.9,1.3,2)
     }else text(kind===6?'1 + 0 = 1':'< / >',.7,3.1,5,1,cyan)
   }
   if(id===3){
     text(profile.name,.6,4.6,7.55,1.06)
     for(let k=0;k<12;k++){
       const z=-4-k*.18
       this.links.push({source:v(-13,19,z),to:this.jobs[k+8].a},{source:v(-2,19,z),to:this.jobs[k+8].b})
     }
     text('Creative Developer',.6,3.25,5.65,1.92,violet)
     text('Software Engineer',.6,2.52,5.35,2.41,cyan)
     text(fields[j],.6,1.43,3.05,3,ink)
   }else if(id===6){
     path([v(-3.24,4.55),v(4.42,4.55)],.54,2.71,violet)
     historyItems.forEach((item,k)=>{
       const x=-2.56+k*1.26,y=5.27
       text(item.start||'--',x,y,1.04,1.1+k*.18,k===j?hot:ink)
       text(item.id==='club'?'Club':item.organization.split(' ')[0],x,y-.37,.91,1.52+k*.2,k===j?hot:ink)
     })
     if(this.step){
       const key=historyItems[j].id
       const mark=this.jobs.length
       const types:Record<string,number>={bloop:2,den:1,ultrasoft:0,degree:6,club:3,ispr:5}
       demo(types[key])
       const pivot=v(.6,3.1)
       const points=new Set<Vector3>()
       for(const job of this.jobs.slice(mark)){points.add(job.a);points.add(job.b)}
       for(const point of points)point.lerp(pivot,.48)
     }
   }else if(id===7){
     text(fields[j],.64,5.35,3.52,.91);demo(j)
     if(this.targetSkill)text(this.targetSkill,.6,.68,2.72,1.43,cyan)
     for(let k=0;k<6;k++){
       const a=k*tau/6
       const center=(j===1||j===3?-12:j===5?12:0)
       this.links.push({source:v(center+5.75*Math.sign(cos(a)),6+5.75*Math.sign(sin(a)),-4),to:this.jobs[k+8].a})
     }
   }
   else if(id===8){
     rect(.52,3,1.92,2.64,.72)
     for(let k=0;k<4;k++)this.links.push({source:v(k<2?-3:3,k===0||k===3?.5:9.5,-4),to:this.jobs[k+8].a})
     text(profile.name,.52,4.82,3,1.49)
     ;['Profile','Skills','Education'].forEach((title,k)=>{
       text(title,-.34,4-k*1.21,1.34,2+.25*k,violet)
       for(let h=0;h<3;h++)path([v(-1,3.66-k*1.21-h*.19),v(2-h*.36,3.66-k*1.21-h*.19)],2.45+k*.35+h*.13,.82)
     })
   }else if(id===9){
     const item=work[j]
     text(item.title,.65,5.5,3.28,.88)
     for(let k=0;k<4;k++){
       const dx=k<2?-1:1,dy=k===0||k===3?-1:1
       this.links.push({source:v((j-2)*12.5+dx*5.8,5+dy*4.9,-5),to:v(.38+dx*2.89,2.94+dy*1.5)})
     }
     for(let k=0;k<=this.step;k++)rect(.38+k*.23,2.94-k*.18,2.89,1.5,.91+k*.36,k?cyan:violet,k*.24)
     if(!this.step)path([v(-2.5,1.42),v(3.26,4.44),v(-2.5,4.44),v(3.26,1.42)],1.4,1.65)
     if(this.step===1)for(let k=0;k<3;k++)rect(-1.24+k*1.83,2.86,.74,.92,1.5+k*.18,ink,.45)
     text(['Concept','Process','Demo'][this.step],.6,.75,2.1,1.53)
   }else if(id===10){
     oval(.56,3.88,.64,.78,.84,cyan)
     curve(a=>v(.56+1.55*cos(a-.68),3.88+1.55*sin(a-.68)),.82,1.58,violet)
     path([v(1.22,4.69),v(1.22,3.18),v(1.92,3.18),v(2.09,3.88)],1.33,1.11)
     text(profile.email,.65,1.65,6.94,1.52)
     for(let k=0;k<12;k++)this.links.push({source:v((k<6?-6:6)+3.25*(k%2?1:-1),k%3?9.5:.5,-5),to:this.jobs[k*5].a})
   }else if(id===4){
     oval(.55,3,.09,.09,.48)
     path([v(.55,3),v(-2.64,3),v(3.74,3)],1,.9)
     rect(.55,3,1.56,1.56,1.85)
     oval(.55,3,2.12,2.12,2.92,violet)
     text('< / >',.55,3,2.86,4.04,cyan)
     text('01011001',.55,5.67,3.66,5.24,cyan)
     for(let k=0;k<8;k++)curve(a=>v(.55+2.58*cos(a)*cos(k*PI/8),3+2.1*sin(a+k*.13),2*cos(a)*sin(k*PI/8)),6.1+k*.08,1.5,k%2?cyan:violet)
   }else if(id===5){
     const map=(x:number,z:number)=>{const [a,b]=xy(x,z);return v((a-400)/91+.48,3+(275-b)/91)}
     rect(.48,3,4.34,2.92,.51)
     const route=this.compass?[]:itinerary(5,j)
     if(this.compass)path([map(sites[5].x,sites[5].y),map(sites[j].x,sites[j].y)],2,1.5,hot)
     for(const {points,a,b} of spans){
       const lit=route.some((i,k)=>i===a&&route[k+1]===b||i===b&&route[k+1]===a)
       path([map(sites[a].x,sites[a].y),...points.filter((_,k)=>k%4===0).map(p=>map(p.x,p.z)),map(sites[b].x,sites[b].y)],lit?2:1.08,1.5,lit?hot:ink)
     }
     for(const [a,b] of climbs)path([map(sites[a].x,sites[a].y),map(sites[b].x,sites[b].y)],1.42,1,violet)
     sites.forEach((p,i)=>{const q=map(p.x,p.y);oval(q.x-home.x,q.y-base,.124,.124,1.53,i===5||i===j?hot:cyan)})
   }else{
     for(let k=0;k<6;k++){
       if(id===1)rect(-2+k,3,.88,1+k*.24,.55+k*.19,cyan,k*.16)
       else curve(a=>v(.52+(1.28+k*.36)*cos(a),3+(id?1.28+k*.21:1.3+sin(a*3+k*.55))*sin(a),sin(a+k)),.52+k*.18,1.72,id?ink:violet)
     }
     text(['Stroke','01 / 10','00'][id],.55,3,2.35,1.32)
   }
 }
 draw(line:Draw,r:Rig){
   this.weights.fill(0)
   const t=Math.min(this.time,this.duration+.35)*(this.closing?this.mix:1)
   const f=this.mix
   for(const job of this.jobs){
     const {a,b,color,start,end,pen}=job
     if(t<start-.34)continue
     const u=MathUtils.clamp((t-start)/(end-start),0,1)
     this.temp.lerpVectors(a,b,u)
     if(u>0)line(a,this.temp,color)
     if(t>end+.3||this.reduced||!this.closing&&this.time>this.duration+.32)continue
     const w=s(t,start-.34,start)*(1-s(t,end,end+.3))*f
     if(w<=this.weights[pen])continue
     this.weights[pen]=w;this.tips[pen].copy(this.temp);this.inks[pen]=color
   }
   // Bring original landmark strokes into the type and diagram plane.
   if(this.links.length&&f>0&&f<1){
     for(let k=0;k<this.links.length;k++){
       const {source,to}=this.links[k]
       const u=s(f,(k%4)*.045,1)
       this.point.lerpVectors(source,to,u)
       this.point.y+=sin(u*PI)*.6
       if(this.id===8||this.id===7||this.id===10||this.id===9){
         const next=this.links[(k+1)%this.links.length]
         this.edge.lerpVectors(next.source,next.to,u);this.edge.y+=sin(u*PI)*.6
         line(this.point,this.edge,k%2?cyan:violet)
       }else if(k%2)line(this.previous,this.point,k%4?ink:violet)
       this.previous.copy(this.point)
       const pen=k%this.count
       this.tips[pen].copy(this.point);this.weights[pen]=s(f,0,.23)
       this.inks[pen]=k%2?cyan:violet
     }
   }
   if(!this.reduced&&this.id===7&&(this.index===0||this.index===2)){
     const game=this.index===2
     const u=game?s(t,1.76,4.24):s(t,3,5.2)
     if(u>0&&u<1){
       const home=sites[7]
       this.marker.set(home.x+(game?-2+5.4*u:-2.18+5.76*(1-Math.abs(2*u-1))),
         levels[7]+(game?1.8+1.32*u+1.12*Math.abs(sin(3*PI*u)):u<.5?2.21:1.7),home.y+.15)
       for(let k=0;k<=12;k++){
         this.point.set(.093*cos(tau*k/12),.093*sin(tau*k/12),0).add(this.marker)
         if(k)line(this.previous,this.point,hot)
         this.previous.copy(this.point)
       }
       this.tips[11].copy(this.marker);this.inks[11]=hot;this.weights[11]=1
     }
   }
   if(!this.reduced&&this.progress<.74){
     this.hand.copy(r.limbs[1].hand).applyMatrix4(r.root.matrixWorld)
     let beams=0
     for(let i=0;i<20&&beams<2;i++)if(this.weights[i]>.95){
       this.end.lerpVectors(this.hand,this.tips[i],.94)
       line(this.hand,this.end,this.inks[i]);beams++
     }
   }
 }
}

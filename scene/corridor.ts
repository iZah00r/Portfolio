import {Color,Vector3,MathUtils,type PerspectiveCamera} from 'three'
import type {Rig} from './rig'
import type {Form} from '../app/model'

const {smoothstep:s,lerp}=MathUtils
const {sin,cos,PI}=Math
const paper=new Color('#f3f2ef'),dark=new Color('#0e1116'),violet=new Color('#7658d2'),cyan=new Color('#168ca5'),bright=new Color('#63d9ee'),ink=new Color('#202124')
export type WorldId='origin'|'stroke'|'syntax'
export class Corridor{
 start=0
 duration=0
 from:WorldId='origin'
 to:WorldId='origin'
 pending=false
 progress=0
 bg=new Color()
 tint=new Color()
 base=new Vector3()
 private aim=new Vector3()
 private eye=new Vector3()
 private a=new Vector3()
 private b=new Vector3()
 private hand=new Vector3()
 private edge=new Vector3()
 private next=new Vector3()
 private axis=new Vector3()
 begin(from:WorldId,to:WorldId,repeat:boolean){
   this.pending=true;this.from=from;this.to=to;this.start=performance.now()
   this.duration=repeat?1650:to==='origin'?2350:from==='origin'?4300:3150
   this.progress=0
 }
 get form():Form{
   const id=this.progress<.6?this.from:this.to
   return id==='origin'?'Origin':id==='stroke'?'Creator':'Engineer'
 }
 update(r:Rig,c:PerspectiveCamera){
   const u=this.progress=Math.min(1,(performance.now()-this.start)/this.duration)
   const k=s(u,.04,.32),speed=s(u,.21,.66),flight=sin(PI*speed)
   this.bg.copy(this.from==='syntax'?dark:paper).lerp(this.to==='syntax'?dark:paper,s(u,.42,.77))
   this.tint.copy(this.from==='syntax'?bright:this.from==='origin'?ink:violet).lerp(this.to==='syntax'?u>.55?bright:cyan:this.to==='origin'?ink:violet,s(u,.11,.69))
   this.base.copy(r.root.position)
   const code=this.to==='syntax'
   r.root.rotation.y=lerp(r.root.rotation.y,PI+(code?0:.51),k)
   r.root.rotation.x+=flight*(code?1.16:.43)
   r.root.rotation.z+=flight*(code?.08:-.46)
   r.root.position.z-=speed*11
   r.root.position.y+=flight*1.72
   r.root.position.x+=flight*(code?0:1.5)
   for(const l of r.limbs){
     l.hand.y+=k*(l.side>0?1.02:.39);l.hand.z+=k*l.side*.66
     l.elbow.y+=k*.44;l.elbow.z+=k*l.side*.32
     l.knee.z+=flight*.34;l.foot.z+=flight*l.side*.65
   }
   r.update();r.root.updateWorldMatrix(true,false);r.setForm(this.form)
   this.hand.copy(r.limbs[1].hand).applyMatrix4(r.root.matrixWorld)
   const p=r.root.position
   this.aim.set(0,0,-1).applyQuaternion(c.quaternion).multiplyScalar(10).add(c.position)
   c.position.lerp(this.eye.set(p.x+flight*.92,p.y+2.62,p.z+8+flight*4),k)
   c.lookAt(this.aim.lerp(this.eye.set(p.x,p.y+1.47,p.z-1),k))
   c.zoom=lerp(c.zoom,Math.min(1,c.aspect*1.34),k);c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 private sample(out:Vector3,j:number,u:number){
   const theta=2*PI*u
   const x=cos(theta),y=sin(theta)
   const square=1/Math.max(Math.abs(x),Math.abs(y))
   const organic=.96+.22*sin(theta*3+j*.49)
   const shape=(world:WorldId)=>world==='syntax'?square:world==='stroke'?organic:1
   const radius=(3.2+.24*sin(j)) * lerp(shape(this.from),shape(this.to),s(this.progress,.08,.64))
   return out.copy(this.base).add(this.axis.set(radius*x,2+radius*y,-j*1.64))
 }
 draw(line:(a:Vector3,b:Vector3,c:Color)=>void,fill:{put:(p:Vector3,c:Color)=>void}){
   const u=this.progress
   for(let j=0;j<16;j++){
     const amount=s(u,j*.021,.27+j*.021)
     if(!amount)continue
     this.sample(this.a,j,0)
     for(let k=1;k<=40;k++){
       this.sample(this.b,j,Math.min(amount,k/40))
       line(this.a,this.b,this.tint)
       if((this.to==='stroke'||this.from==='stroke')&&j===2){
         const width=.055+.34*sin(PI*u)
         this.edge.copy(this.a);this.edge.y+=width;this.edge.z-=.57
         this.next.copy(this.b);this.next.y+=width;this.next.z-=.57
         fill.put(this.a,this.tint);fill.put(this.b,this.tint);fill.put(this.edge,this.tint)
         fill.put(this.edge,this.tint);fill.put(this.b,this.tint);fill.put(this.next,this.tint)
       }
       if(j===0||j===7){
         this.a.z+=.1;this.b.z+=.1;line(this.a,this.b,this.tint);this.b.z-=.1
       }
       this.a.copy(this.b)
       if(k>=amount*40)break
     }
     if(j===0&&u<.28)line(this.hand,this.a,this.tint)
     if((this.from==='syntax'||this.to==='syntax')&&j%2===0){
       for(let bit=0;bit<6;bit++){
         this.a.copy(this.base);this.a.z-=j*1.64
         this.a.x+=(j%4?1:-1)*(1.6+bit*.2);this.a.y+=3.8+.34*sin(j+bit)*(1-s(u,0,.46))
         this.b.copy(this.a);this.b.y+=.18;line(this.a,this.b,this.tint)
         if((j+bit)%3){
           this.edge.copy(this.a);this.next.copy(this.b)
           this.edge.x+=.11;this.next.x+=.11
           line(this.a,this.edge,this.tint);line(this.edge,this.next,this.tint);line(this.next,this.b,this.tint)
         }
       }
     }
   }
 }
 assign(i:number,out:Vector3,color:Color){
   const u=this.progress
   color.copy(this.tint)
   if(i<4){
     out.copy(this.base);out.z-=11*s(u,.21,.66)
     out.y+=1.72*sin(PI*s(u,.21,.66));out.x+=(this.to==='syntax'?0:1.5)*sin(PI*s(u,.21,.66))
     out.z+=(i-1.5)*.38
   }else this.sample(out,i-4,s(u,(i-4)*.021,.27+(i-4)*.021)+s(u,.61,.9)*(i-4)/16)
   return s(u,0,.1)*(1-s(u,.8,1))
 }
}


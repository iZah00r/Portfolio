import type {Core} from './sonic'
export const profiles={Balanced:[35,60,40],Cinematic:[55,75,50],Focus:[10,25,15]}
export const initial={master:65,music:35,effects:60,atmosphere:40,profile:'Balanced' as keyof typeof profiles,spatial:true,adaptive:true,answered:false}
export type Mix=typeof initial
export function readMix(raw:string|null){
 const mix={...initial}
 try{
  const data=JSON.parse(raw??'{}')
  for(const key of ['master','music','effects','atmosphere'] as const)
   if(Number.isFinite(data[key]))mix[key]=Math.min(100,Math.max(0,data[key]))
  for(const key of ['adaptive','spatial','answered'] as const)if(typeof data[key]==='boolean')mix[key]=data[key]
  if(typeof data.profile==='string'&&Object.hasOwn(profiles,data.profile))mix.profile=data.profile
 }catch{}
 return mix
}
export const sonic:{core?:Core}={}
let pending=false,enabled=false,mix=initial,dark=false
export function configure(on:boolean,value:Mix,night:boolean){
 enabled=on;mix=value;dark=night
 sonic.core?.configure(on,value,night)
}
export function unlock(){
 if(!enabled||document.hidden||pending||!window.AudioContext)return
 if(sonic.core){sonic.core.resume();return}
 pending=true
 let context:AudioContext
 try{context=new AudioContext()}catch{pending=false;return}
 void context.resume().catch(()=>{})
 void import('./sonic').then(({Core})=>{
  if(!enabled){void context.close();return}
  sonic.core=new Core(context)
  sonic.core.configure(true,mix,dark)
  sonic.core.visible()
 }).catch(()=>context.close()).finally(()=>{pending=false})
}
export function disposeSound(){
 enabled=false;sonic.core?.dispose();sonic.core=undefined
}

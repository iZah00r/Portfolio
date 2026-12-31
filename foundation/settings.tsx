'use client'
import {initial,readMix,profiles,configure,disposeSound,unlock,sonic,type Mix} from './sound'
import {createContext,useContext,useEffect,useRef,useState} from 'react'
export const choices={minimap:['Auto','Expanded','Collapsed','Hidden'],opening:['First visit','Always','Skip'],camera:['Standard','Steady'],visionShortcut:['On','Off'],vision:['Off','On'],interactions:['On','Off'],mode:['Guided','Explore','Quick Access'],quality:['Auto','Low','Medium','High'],motion:['System','Reduced','Standard'],theme:['System','Light','Dark'],sound:['Off','On'],hints:['On','Off'],lightweight:['Off','On']} as const
type Key=keyof typeof choices
type Preferences=Record<Key,string>
const defaults:Preferences={minimap:'Auto',opening:'First visit',camera:'Standard',visionShortcut:'On',vision:'Off',interactions:'On',mode:'Guided',quality:'Auto',motion:'System',theme:'System',sound:'Off',hints:'On',lightweight:'Off'}
export function parsePreferences(raw:string|null){
 const result={...defaults}
 try{const value=JSON.parse(raw??'{}'); for(const key of Object.keys(choices) as Key[])if((choices[key] as readonly string[]).includes(value?.[key]))result[key]=value[key]}catch{}
 return result
}
const Context=createContext({mix:initial,adjust:(_v:Partial<Mix>)=>{},dark:false,prefs:defaults,ready:false,update:(_key:Key,_value:string)=>{}})
export const useSettings=()=>useContext(Context)
export function PreferencesProvider({children}:{children:React.ReactNode}){
 const [mix,setMix]=useState(initial)
 const adjust=(v:Partial<Mix>)=>setMix(old=>({...old,...v}))
 const [prefs,set]=useState(defaults),[ready,setReady]=useState(false)
 useEffect(()=>{try{setMix(readMix(localStorage.getItem('stroke.audio.v1')));set(parsePreferences(localStorage.getItem('stroke.preferences.v1')))}catch{}setReady(true)},[])
 const [dark,resolve]=useState(false)
 useEffect(()=>{
   if(!ready)return
   const media=matchMedia('(prefers-color-scheme: dark)')
   const apply=()=>{
     const night=prefs.theme==='Dark'||prefs.theme==='System'&&media.matches
     document.documentElement.dataset.theme=prefs.theme
     document.documentElement.dataset.eclipse=night?'umbra':'lumen'
     resolve(night)
   }
   apply();media.addEventListener('change',apply)
   return ()=>media.removeEventListener('change',apply)
 },[prefs.theme,ready])
 useEffect(()=>{if(!ready)return
 document.documentElement.dataset.motion=prefs.motion
 if(ready)try{localStorage.setItem('stroke.preferences.v1',JSON.stringify(prefs))}catch{}},[prefs,ready])
 useEffect(()=>{
  if(!ready)return
  try{localStorage.setItem('stroke.audio.v1',JSON.stringify(mix))}catch{}
  configure(prefs.sound==='On',mix,dark)
 },[ready,prefs.sound,mix,dark])
 useEffect(()=>{
  const media=()=>sonic.core?.mediaChange()
  const events=['play','pause','ended','volumechange','emptied']
  events.forEach(name=>document.addEventListener(name,media,true))
  const visible=()=>sonic.core?.visible()
  const click=(e:MouseEvent)=>{
   const b=e.target instanceof Element?e.target.closest('button,summary'):null
   if(b&&!b.closest('article,video')&&!b.matches('.speaker'))sonic.core?.play(b.getAttribute('aria-expanded')==='true'?'edge':'key','ui',undefined,.22)
  }
  const invalid=()=>sonic.core?.play('key','ui',undefined,.34,.56)
  document.addEventListener('visibilitychange',visible)
  document.addEventListener('click',click,true)
  document.addEventListener('invalid',invalid,true)
  document.addEventListener('pointerdown',unlock,true)
  document.addEventListener('keydown',unlock,true)
  return ()=>{
   events.forEach(name=>document.removeEventListener(name,media,true))
   document.removeEventListener('visibilitychange',visible)
   document.removeEventListener('click',click,true)
   document.removeEventListener('invalid',invalid,true)
   document.removeEventListener('pointerdown',unlock,true)
   document.removeEventListener('keydown',unlock,true)
   disposeSound()
  }
 },[])
 return <Context.Provider value={{mix,adjust,prefs,ready,dark,update:(key,value)=>{
   if(key==='sound'){
     adjust({answered:true});configure(value==='On',mix,dark)
     if(value==='On')try{unlock()}catch{}
   }
   if(key==='theme'){
     const doc=document.documentElement
     doc.dataset.shift=String(performance.now())
     if(prefs.motion!=='Reduced'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
       const world=document.querySelector<HTMLElement>('.origin')
       if(world&&!world.hasAttribute('data-genesis')){
         const old=getComputedStyle(world).backgroundImage
         world.style.setProperty('--previous-sky',old)
         world.classList.remove('sky-shift')
         void world.offsetWidth
         world.classList.add('sky-shift')
       }
     }
   }
   set(old=>({...old,[key]:value}))
 }}}>{children}</Context.Provider>
}
export function Settings(){
 const {prefs,update,dark,mix,adjust}=useSettings()
 const hint=dark?'Switch to LUMEN':'Switch to UMBRA'
 const dialog=useRef<HTMLDialogElement>(null)
 const audible=prefs.sound==='On',label=audible?'Mute sound':'Enable sound'
 return <><button className="eclipse-toggle speaker" title={label} aria-label={label} onClick={()=>update('sound',audible?'Off':'On')}>
 <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d={audible?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6'}/></svg></button><button className="eclipse-toggle" onMouseDown={event=>{if(document.activeElement instanceof HTMLCanvasElement)event.preventDefault()}} aria-label={hint} title={hint} onClick={()=>update('theme',dark?'Light':'Dark')}>
 <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">{prefs.theme==='System'?<path d="M2 4h20v13H2zM12 17v4m-5 0h10"/>:dark?<path fill="currentColor" d="M21 14A10 10 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z"/>:<><circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/></>}</svg></button><button className="tools" aria-label="Settings" title="Settings" onClick={()=>dialog.current?.showModal()}>
   <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
     <path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>
   </svg>
 </button><dialog ref={dialog} aria-labelledby="prefs-title"><h2 id="prefs-title">Settings</h2>{(Object.keys(choices) as Key[]).map(key=><label key={key}>{key==='theme'?'Appearance':key==='minimap'?'Minimap':key==='visionShortcut'?'V shortcut':key==='mode'?'Navigation':key==='vision'?'Vision Mode':key==='interactions'?'Character interactions':key}<select value={prefs[key]} onChange={e=>update(key,e.target.value)}>{choices[key].map(s=><option key={s} value={s}>{key==='theme'?s+' — '+(s==='Dark'?'UMBRA':s==='Light'?'LUMEN':'Follow device'):s}</option>)}</select></label>)}<details className="mix"><summary>RESONANCE · Audio</summary>
 <label>Listening profile<select value={mix.profile} onChange={e=>{const profile=e.target.value as Mix['profile'],[music,effects,atmosphere]=profiles[profile];adjust({profile,music,effects,atmosphere})}}>{Object.keys(profiles).map(p=><option key={p}>{p}</option>)}</select></label>
 {(['master','music','effects','atmosphere'] as const).map(k=><label key={k}>{k} {mix[k]}%<input aria-label={k+' volume'} type="range" value={mix[k]} onChange={e=>adjust({[k]:e.target.valueAsNumber})}/></label>)}
 {(['spatial','adaptive'] as const).map(k=><label key={k}>{k==='spatial'?'Spatial audio':'Adaptive soundtrack'}<input type="checkbox" checked={mix[k]} onChange={e=>adjust({[k]:e.target.checked})}/></label>)}
 <button onClick={()=>adjust({...initial,answered:true})}>Restore audio defaults</button></details><form method="dialog"><button className="action">Done</button></form></dialog></>
}

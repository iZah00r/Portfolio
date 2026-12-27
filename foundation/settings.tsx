'use client'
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
const Context=createContext({prefs:defaults,ready:false,update:(_key:Key,_value:string)=>{}})
export const useSettings=()=>useContext(Context)
export function PreferencesProvider({children}:{children:React.ReactNode}){
 const [prefs,set]=useState(defaults),[ready,setReady]=useState(false)
 useEffect(()=>{try{set(parsePreferences(localStorage.getItem('stroke.preferences.v1')))}catch{}setReady(true)},[])
 useEffect(()=>{document.documentElement.dataset.theme=prefs.theme;document.documentElement.dataset.motion=prefs.motion
 if(ready)try{localStorage.setItem('stroke.preferences.v1',JSON.stringify(prefs))}catch{}},[prefs,ready])
 return <Context.Provider value={{prefs,ready,update:(key,value)=>set(old=>({...old,[key]:value}))}}>{children}</Context.Provider>
}
export function Settings(){
 const {prefs,update}=useSettings()
 const dialog=useRef<HTMLDialogElement>(null)
 return <><button className="tools" aria-label="Settings" title="Settings" onClick={()=>dialog.current?.showModal()}>
   <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
     <path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>
   </svg>
 </button><dialog ref={dialog} aria-labelledby="prefs-title"><h2 id="prefs-title">Settings</h2>{(Object.keys(choices) as Key[]).map(key=><label key={key}>{key==='minimap'?'Minimap':key==='visionShortcut'?'V shortcut':key==='mode'?'Navigation':key==='vision'?'Vision Mode':key==='interactions'?'Character interactions':key}<select value={prefs[key]} onChange={e=>update(key,e.target.value)}>{choices[key].map(s=><option key={s}>{s}</option>)}</select></label>)}<form method="dialog"><button className="action">Done</button></form></dialog></>
}

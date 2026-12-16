'use client'
import {useSettings} from './settings'
export function Lite(){const {prefs,update}=useSettings();return <button aria-pressed={prefs.lightweight==='On'} className="action" onClick={()=>update('lightweight',prefs.lightweight==='On'?'Off':'On')}>{prefs.lightweight==='On'?'Lightweight preference enabled':'Use lightweight mode throughout'}</button>}

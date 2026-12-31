import {profile} from '../foundation/profile'
import {Construction} from '../foundation/construction'
import Link from 'next/link'
import './foundation.css'
import './eclipse.css'
import {Mark} from '../foundation/ui'
import {PreferencesProvider,Settings} from '../foundation/settings'
import {metadataFor} from '../foundation/seo'
export const metadata=metadataFor('/','Origin',profile.name+'’s design and engineering portfolio.')
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`(()=>{let theme='System';try{const v=JSON.parse(localStorage.getItem('stroke.preferences.v1'))?.theme;if(v==='Dark'||v==='Light')theme=v}catch{}const d=document.documentElement.dataset;d.theme=theme;d.eclipse=theme==='Dark'||theme==='System'&&matchMedia('(prefers-color-scheme: dark)').matches?'umbra':'lumen'})()`}}/></head><body><PreferencesProvider><Construction/><a className="skip" href="#content">Skip to content</a><header className="mast"><Link className="brand" href="/" aria-label="STROKE / SYNTAX home"><Mark/>STROKE / SYNTAX</Link><nav aria-label="Main"><Link href="/work">Selected work</Link><Link href="/about">About</Link><Link href="/lite">Index ↗</Link></nav><Settings/></header><main tabIndex={-1} id="content">{children}</main><footer><span>{profile.name}</span><Link href="/contact">Contact ↗</Link></footer></PreferencesProvider></body></html>
}

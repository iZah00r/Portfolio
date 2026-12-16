import Link from 'next/link'
import {sections,type Section} from './catalog'
export function Mark(){return <svg aria-hidden="true" viewBox="0 0 54 24" width="49" height="24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="13" cy="12" r="9.5"/><circle cx="40" cy="12" r="9.5"/><path d="M22.5 11q4-4 8 0"/></svg>}
export function IndexLinks({items}:{items:Section[]}){return <div className="rows">{items.map(key=><Link key={key} href={'/'+key}>{sections[key][0]}<span aria-hidden="true">↗</span></Link>)}</div>}
export function Crumb({title}:{title:string}){return <nav className="crumb" aria-label="Breadcrumb"><Link href="/">Origin</Link> / {title}</nav>}
export function Notice({children}:{children:React.ReactNode}){return <aside className="notice"><strong>Development preview</strong><p>{children}</p></aside>}
export function WorldArt({world}:{world:'stroke'|'syntax'}){
return <svg className="worldart" viewBox="0 0 240 140" fill="none" aria-hidden="true">{world==='stroke'?Array.from({length:12},(_,i)=><ellipse key={i} cx={116+i*2} cy={70-i*.8} rx="71" ry="34" stroke="currentColor" transform={'rotate('+(-40+i*8)+' 120 70)'}/>):Array.from({length:9},(_,i)=><path key={i} d={'M55 '+(80-i*5)+'l63 -30 65 30 -65 31Z'} stroke="currentColor"/>)}</svg>
}

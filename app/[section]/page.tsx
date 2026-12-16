import Link from 'next/link'
import {notFound} from 'next/navigation'
import {sections,isSection,zones,published} from '../../foundation/catalog'
import {Crumb,IndexLinks,Notice,WorldArt} from '../../foundation/ui'
import {metadataFor} from '../../foundation/seo'
import {Lite} from '../../foundation/lite'
type Props={params:Promise<{section:string}>}
export function generateStaticParams(){return Object.keys(sections).map(section=>({section}))}
export async function generateMetadata({params}:Props){const {section}=await params;if(!isSection(section))return {};const [title,,description]=sections[section];return metadataFor('/'+section,title,description)}
export default async function SectionPage({params}:Props){
 const {section}=await params
 if(!isSection(section))notFound()
 const [title,label,description]=sections[section]
 const world=section==='stroke'||section==='syntax'?section:null
 return <><Crumb title={title}/><section className={'pagehead '+(world??'')}><div className="eyebrow">{label}</div><h1>{title}</h1><p>{description}</p>{world&&<WorldArt world={world}/>}</section>
 {world?<><h2>Zones</h2><ol className="zones">{zones[world].map(z=><li key={z}>{z}</li>)}</ol><Notice>The spatial environment is in development.</Notice><Link className="action" href="/work">Browse work ↗</Link></>:section==='lite'?<><Lite/><IndexLinks items={['work','about','skills','experience','services','resume','archive','lab','stroke','syntax','contact']}/></>:section==='work'?<>{published.length?published.map(p=><Link key={p.id} className="rowcard" href={"/work/"+p.slug}>{p.title}</Link>):<Notice>Published projects will appear here after review.</Notice>}<Link className="rowcard" href="/work/layout-study"><small>Development fixture</small><h2>Case study preview ↗</h2></Link></>:<><Notice>{section==='about'?'Verified biography and supporting material are in preparation.':'This section awaits approved content.'}</Notice><Link className="textlink" href="/lite">Professional index ↗</Link></>}</>
}
export const dynamicParams=false

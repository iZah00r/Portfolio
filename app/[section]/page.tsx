import Link from 'next/link'
import {notFound} from 'next/navigation'
import {sections,isSection,zones,portfolio,zoneProjects} from '../../foundation/catalog'
import {Crumb,IndexLinks,WorldArt} from '../../foundation/ui'
import {metadataFor} from '../../foundation/seo'
import {Preview} from '../../foundation/preview'
import {sample,studios} from '../../foundation/design'
import {systems} from '../../foundation/systems'
import {ApiSample} from '../../foundation/api-sample'
import {ProfileSection} from '../../foundation/profile-section'
import {Lab} from '../../foundation/lab'
import {Lite} from '../../foundation/lite'
import {WorkIndex,SkillIndex,ProjectLinks,type Query} from '../../foundation/projects'
type Props={searchParams:Promise<Query>,params:Promise<{section:string}>}
export const dynamic='force-dynamic'
export async function generateMetadata({params}:Props){const {section}=await params;if(!isSection(section))return {};const [title,,description]=sections[section];return metadataFor('/'+section,title,description)}
export default async function SectionPage({params,searchParams}:Props){
 const {section}=await params
 if(!isSection(section))notFound()
 const [title,label,description]=sections[section]
 const world=section==='stroke'||section==='syntax'?section:null
 const query:Query=world||section==='lab'||section==='work'||section==='skills'?await searchParams:{}
 const sampleMode=query.demo==='1'?'demo':query.sample==='1'
 const content=<><Crumb title={title}/><section className={'pagehead '+(world??'')}><div className="eyebrow">{label}</div><h1>{sampleMode==='demo'&&section==='work'?'Demonstration projects':title}</h1><p>{description}</p>{world&&<WorldArt world={world}/>}</section>
 {section==='lab'?<Lab key={String(query.mode)} engineering={query.mode==='syntax'}/>:world?<><h2>Zones</h2><ol className="zones">{zones[world].map((z,i)=><li key={z}><div><strong>{z}</strong>{(z==='Experiment'||z==='Lab')&&<Link className="textlink" href={world==='syntax'?'/lab?mode=syntax':'/lab'}>Open experiment ↗</Link>}<p>{(world==='stroke'?studios:systems)[i].text}</p><ProjectLinks projects={zoneProjects(portfolio(sampleMode).projects,world,i)}/></div></li>)}</ol>{world==='stroke'?<aside className="notice"><small>Sample exhibition · Composition</small><h2>{sample.title}</h2><p>{sample.description}</p></aside>:<ApiSample/>}<Link className="action" href={sampleMode==='demo'?'/work?demo=1':'/work'}>Browse work ↗</Link></>:section==='lite'?<><Lite/><IndexLinks items={['work','about','skills','experience','services','resume','archive','lab','stroke','syntax','contact']}/></>:section==='work'?<WorkIndex query={query}/>:section==='skills'?<SkillIndex sample={sampleMode}/>:<><ProfileSection section={section}/><Link className="textlink" href="/lite">Professional index ↗</Link></>}</>
 return world?<Preview key={world+sampleMode} world={world} sampleMode={sampleMode}>{content}</Preview>:content
}

import {notFound} from 'next/navigation'
import {demos} from '../../../foundation/demos'
import {findProject,published} from '../../../foundation/catalog'
import Link from 'next/link'
import {ProjectDetails} from '../../../foundation/projects'
import {Crumb} from '../../../foundation/ui'
import {metadataFor} from '../../../foundation/seo'
type Props={params:Promise<{slug:string}>}
export function generateStaticParams(){return ['layout-study',...demos.map(p=>p.slug),...published.filter(p=>p.permission==='approved').map(p=>p.slug)].map(slug=>({slug}))}
export async function generateMetadata({params}:Props){const {slug}=await params;const p=findProject(slug);return p?metadataFor('/work/'+slug,p.seo.title,p.seo.description,p.permission!=='approved'):{}}
export default async function Case({params}:Props){const p=findProject((await params).slug);if(!p)notFound();return <article><Crumb title="Case study"/><h1>{p.title}</h1><ProjectDetails project={p}/>{p.study.map(s=><section key={s.heading}><h2>{s.heading}</h2><p>{s.text}</p></section>)}<Link className="textlink" href={p.permission==='demo'?'/work?demo=1':p.permission==='fixture'?'/work?sample=1':'/work'}>Browse projects</Link></article>}
export const dynamicParams=false

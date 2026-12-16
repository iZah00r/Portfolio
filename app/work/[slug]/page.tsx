import {notFound} from 'next/navigation'
import {findProject,published} from '../../../foundation/catalog'
import {Crumb,Notice} from '../../../foundation/ui'
import {metadataFor} from '../../../foundation/seo'
type Props={params:Promise<{slug:string}>}
export function generateStaticParams(){return ['layout-study',...published.filter(p=>p.permission==='approved').map(p=>p.slug)].map(slug=>({slug}))}
export async function generateMetadata({params}:Props){const {slug}=await params;const p=findProject(slug);return p?metadataFor('/work/'+slug,p.seo.title,p.seo.description,p.permission!=='approved'):{}}
export default async function Case({params}:Props){const p=findProject((await params).slug);if(!p)notFound();return <article><Crumb title="Case study"/><h1>{p.title}</h1>{p.permission==='fixture'&&<Notice>{p.description}</Notice>}{p.study.map(s=><section key={s.heading}><h2>{s.heading}</h2><p>{s.text}</p></section>)}</article>}
export const dynamicParams=false

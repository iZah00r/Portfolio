import Link from 'next/link'
import {portfolio,type Project} from './catalog'

export type Query=Record<string,string|string[]|undefined>

export function ProjectDetails({project}:{project:Project}){
  const data=portfolio(project.permission==='fixture')
  const evidence=data.skills.filter(skill=>skill.projects.includes(project.id))
  return <div className="project-details">
    {project.permission==='fixture'&&<strong>Sample · Verification only</strong>}
    <p>{project.description}</p>
    {project.media.map(asset=>asset.kind==='video'?
      <figure key={asset.src}>
        <video controls playsInline preload="metadata" poster={asset.poster} src={asset.src} aria-label={asset.alt}>
          {asset.captions&&<track kind="captions" src={asset.captions} srcLang="en" label="English" default/>}
        </video>
        <figcaption>{asset.alt} · <a href={asset.src}>Open video</a></figcaption>
      </figure>:<img style={{width:'100%',objectFit:'contain'}} key={asset.src} loading="lazy" src={asset.src} alt={asset.alt}/>)}
    <dl>
      <dt>Role</dt><dd>{project.role}</dd>
      {!!project.technologies.length&&<><dt>Technologies</dt><dd>{project.technologies.join(', ')}</dd></>}
      {!!evidence.length&&<><dt>Skills</dt><dd>{evidence.map(skill=>
        <Link key={skill.id} href={'/skills'+(project.permission==='fixture'?'?sample=1':'')+'#'+skill.id}>{skill.title}</Link>)}</dd></>}
    </dl>
    {project.outcomes?.map(outcome=><p key={outcome}><strong>Outcome</strong> · {outcome}</p>)}
    {project.links?.map(link=><a key={link.href} href={link.href}>{link.label} ↗</a>)}
  </div>
}

export function ProjectLinks({projects}:{projects:Project[]}){
  return projects.map(p=><Link className="rowcard" key={p.id} href={'/work/'+p.slug}>
    <small>{p.permission==='fixture'?'Sample · Verification only':p.category}</small>
    <h2>{p.title} ↗</h2>
  </Link>)
}

export function SkillIndex({sample}:{sample:boolean}){
  const {skills,projects}=portfolio(sample)
  const groups=skills.map(skill=>({skill,work:projects.filter(p=>skill.projects.includes(p.id))})).filter(g=>g.work.length)
  if(!groups.length)return <p>Skills will appear alongside published project evidence.</p>
  return groups.map(({skill,work})=><section id={skill.id} key={skill.id}>
    <h2>{skill.title}</h2><p>{skill.description}</p><ProjectLinks projects={work}/>
  </section>)
}

export function WorkIndex({query}:{query:Query}){
  const sample=query.sample==='1'
  const {projects,skills}=portfolio(sample)
  const value=(key:string)=>typeof query[key]==='string'?query[key]:''
  const terms=value('q').trim().toLowerCase().split(/\s+/)
  const matches=projects.filter(p=>{
    if(value('world')&&!p.worlds.some(w=>w===value('world')))return false
    if(value('category')&&p.category!==value('category'))return false
    if(value('technology')&&!p.technologies.includes(value('technology')))return false
    if(value('featured')&&!p.featured)return false
    const text=[p.title,p.description,p.category,p.role,...p.worlds,...p.zones,...p.technologies,
      ...skills.filter(s=>s.projects.includes(p.id)).map(s=>s.title)].join(' ').toLowerCase()
    return terms.every(term=>text.includes(term))
  })
  function filter(name:string,label:string,options:string[]){
    return <label>{label}<select name={name} defaultValue={value(name)}>
      <option value="">All</option>
      {[...new Set(options)].sort().map(item=><option key={item} value={item}>{name==='world'?item.toUpperCase():item}</option>)}
    </select></label>
  }
  return <>
    {sample&&<p>Sample records for verification only. <Link className="textlink" href="/work">Exit sample view</Link></p>}
    <form className="work-search" role="search" action="/work" method="get" key={JSON.stringify(query)}>
      {sample&&<input type="hidden" name="sample" value="1"/>}
      <label>Search projects<input type="search" name="q" defaultValue={value('q')}/></label>
      {filter('world','World',['stroke','syntax'])}
      {filter('category','Category',projects.map(p=>p.category))}
      {filter('technology','Technology',projects.flatMap(p=>p.technologies))}
      <label><input type="checkbox" name="featured" defaultChecked={!!value('featured')}/> Featured only</label>
      <button>Search</button><Link className="textlink" href={sample?'/work?sample=1':'/work'}>Reset</Link>
    </form>
    {!matches.length&&<p role="status">{projects.length?'No matching projects. Try fewer filters.':'Projects will appear here after publication.'}</p>}
    {matches.some(p=>p.featured)&&<><h2>Featured</h2><ProjectLinks projects={matches.filter(p=>p.featured)}/></>}
    <ProjectLinks projects={matches.filter(p=>!p.featured)}/>
  </>
}

import Link from 'next/link'
import {DemoArt} from './demo-art'
import {groups} from './profile'
import {portfolio,modeQuery,type Mode,type Project} from './catalog'

export type Query=Record<string,string|string[]|undefined>

export function ProjectMedia({project}:{project:Project}){
  return <>
    {project.media.map(asset=>asset.kind==='video'?
      <figure key={asset.src}>
        <video controls playsInline preload="metadata" poster={asset.poster} src={asset.src} aria-label={asset.alt}>
          {asset.captions&&<track kind="captions" src={asset.captions} srcLang="en" label="English" default/>}
        </video>
        <figcaption>{asset.alt} · <a href={asset.src}>Open video</a></figcaption>
      </figure>:<a key={asset.src} href={asset.src} aria-label={'Open image · '+asset.alt}><img style={{width:'100%',objectFit:'contain'}} loading="lazy" src={asset.src} alt={asset.alt}/></a>)}
  </>
}

export function ProjectDetails({project}:{project:Project}){
  const demo=project.permission==='demo'
  const mode=demo?'demo':project.permission==='fixture'
  const data=portfolio(mode)
  const evidence=data.skills.filter(skill=>skill.projects.includes(project.id))
  return <div className="project-details">
    {project.permission==='fixture'&&<strong>Sample · Verification only</strong>}
    {demo&&<><strong>Demonstration · {project.category}</strong><DemoArt project={project}/></>}
    <p>{project.description}</p>
    <ProjectMedia project={project}/>
    <dl>
      {project.role&&<><dt>Role</dt><dd>{project.role}</dd></>}
      {!demo&&!!project.technologies.length&&<><dt>Technologies</dt><dd>{project.technologies.join(', ')}</dd></>}
      {!!evidence.length&&<><dt>Skills</dt><dd>{evidence.map(skill=>
        <Link key={skill.id} href={'/skills'+modeQuery(mode)+'#'+skill.id}>{skill.title}</Link>)}</dd></>}
    </dl>
    {project.outcomes?.map(outcome=><p key={outcome}><strong>Outcome</strong> · {outcome}</p>)}
    {project.links?.map(link=><a key={link.href} href={link.href}>{link.label} ↗</a>)}
  </div>
}

export function ProjectLinks({projects}:{projects:Project[]}){
  return projects.map(p=><Link className="rowcard" key={p.id} href={'/work/'+p.slug}>
    <small>{p.permission==='demo'?'Demonstration · '+p.category:p.permission==='fixture'?'Sample · Verification only':p.category}</small>
    <h2>{p.title} ↗</h2>
  </Link>)
}

export function SkillIndex({sample}:{sample:Mode}){
  const {skills,projects}=portfolio(sample)
  if(sample!==true)return <>
    {sample==='demo'&&<p>Demonstration projects illustrate each linked skill.</p>}
    {Object.keys(groups).map(group=><section key={group}>
      <h2>{group}</h2>
      <ul className="skill-list">{skills.filter(s=>s.description===group).map(s=>
        <li key={s.id} id={s.id}>{s.title}
          {projects.filter(p=>s.projects.includes(p.id)).map(p=>
            <Link key={p.id} href={'/work/'+p.slug}>{sample==='demo'?'Demo · ':''}{p.title} ↗</Link>)}
        </li>)}</ul>
    </section>)}
  </>
  const rows=skills.map(skill=>({skill,work:projects.filter(p=>skill.projects.includes(p.id))})).filter(g=>g.work.length)
  if(!rows.length)return <p>Skills will appear alongside published project evidence.</p>
  return rows.map(({skill,work})=><section id={skill.id} key={skill.id}>
    <h2>{skill.title}</h2><p>{skill.description}</p><ProjectLinks projects={work}/>
  </section>)
}

export function WorkIndex({query}:{query:Query}){
  const sample=query.demo==='1'?'demo':query.sample==='1'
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
    {sample==='demo'&&<nav className="demo-links">
      <strong>Demonstration mode</strong>
      <Link href="/stroke?demo=1">STROKE ↗</Link>
      <Link href="/syntax?demo=1">SYNTAX ↗</Link>
      <Link href="/skills?demo=1">Skills ↗</Link>
      <Link href="/work">Exit demonstration</Link>
    </nav>}
    {sample===true&&<p>Sample records for verification only. <Link className="textlink" href="/work">Exit sample view</Link></p>}
    <form className="work-search" role="search" action="/work" method="get" key={JSON.stringify(query)}>
      {sample&&<input type="hidden" name={sample==='demo'?'demo':'sample'} value="1"/>}
      <label>Search projects<input type="search" name="q" defaultValue={value('q')}/></label>
      {filter('world','World',['stroke','syntax'])}
      {filter('category','Category',projects.map(p=>p.category))}
      {filter('technology','Technology',projects.flatMap(p=>p.technologies))}
      <label><input type="checkbox" name="featured" defaultChecked={!!value('featured')}/> Featured only</label>
      <button>Search</button><Link className="textlink" href={'/work'+modeQuery(sample)}>Reset</Link>
    </form>
    {!matches.length&&<p role="status">{projects.length?'No matching projects. Try fewer filters.':'Projects will appear here after publication.'}</p>}
    {matches.some(p=>p.featured)&&<><h2>Featured</h2><ProjectLinks projects={matches.filter(p=>p.featured)}/></>}
    <ProjectLinks projects={matches.filter(p=>!p.featured)}/>
  </>
}

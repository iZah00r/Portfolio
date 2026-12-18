import Link from 'next/link'
import {experience,profile,services} from './profile'
import type {Section} from './catalog'

export function ProfileSection({section}:{section:Section}){
  const resume=section==='resume'
  return <div className="profile-copy">
    {(section==='about'||resume)&&<>
      {resume&&<h2>{profile.name} · {profile.title}</h2>}
      <small>{profile.location}</small>
      <p>{profile.biography}</p>
      <h2>Education</h2><p>{profile.education}</p>
      {!resume&&<blockquote>{profile.philosophy}</blockquote>}
    </>}
    {(section==='experience'||resume)&&experience.map(job=>
      <section key={job.id} className="rowcard">
        <small>{job.start||'Dates pending'}{job.end&&'–'+job.end}</small>
        <h2>{job.organization}</h2><strong>{job.title}</strong>
        {job.description&&<p>{job.description}</p>}
      </section>)}
    {section==='services'&&services.map(service=>
      <section key={service.id} className="rowcard">
        <h2>{service.title}</h2><p>{service.description}</p>
      </section>)}
    {resume&&profile.resume&&<a className="action" href={profile.resume}>Download resume (PDF)</a>}
    {['about','resume','experience'].includes(section)&&<Link className="textlink" href="/skills">Explore skills ↗</Link>}
    {['contact','resume','services'].includes(section)&&<p><a className="textlink" href={'mailto:'+profile.email}>{profile.email}</a></p>}
  </div>
}

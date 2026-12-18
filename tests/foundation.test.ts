import {Unfold} from '../foundation/unfold'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {ProjectDetails} from '../foundation/projects'
import {groups,experience,profile} from '../foundation/profile'
import {portfolio,zoneProjects} from '../foundation/catalog'
import {expect,test} from 'vitest'
import {approvedProjects,findProject,zones,type Project} from '../foundation/catalog'
import {parsePreferences} from '../foundation/settings'
test('preferences retain supported values and recover from corrupt storage',()=>{
 expect(parsePreferences('{').sound).toBe('Off')
 expect(parsePreferences('{"motion":"Reduced","quality":false}')).toMatchObject({motion:'Reduced',quality:'Auto'})
})
test('one canonical cross-world record and 13 zones',()=>{
 const project=findProject('layout-study')!
 expect(project.worlds).toHaveLength(2)
 expect(zones.stroke.length+zones.syntax.length).toBe(13)
 expect(findProject('missing')).toBeUndefined()
 expect(approvedProjects([project])).toEqual([])
})
test('approved records require rights, media alternatives and unique identity',()=>{
 const sample:Project={...findProject('layout-study')!,permission:'approved',slug:'test-only',media:[]}
 expect(()=>approvedProjects([sample])).toThrow()
 sample.media=[{src:'/test',alt:'Test image',rights:'Test permission'}]
 expect(approvedProjects([sample])).toHaveLength(1)
 expect(()=>approvedProjects([sample,sample])).toThrow()
 expect(()=>approvedProjects([{...sample,related:['missing']}])).toThrow()
})

test('all zone associations resolve the same ID and exclude unrelated records',()=>{
 const record=findProject('layout-study')!
 for(const world of ['stroke','syntax'] as const){
   zones[world].forEach((zone,index)=>{
     const project:Project={...record,worlds:[world],zones:[zone]}
     expect(zoneProjects([project],world,index)).toEqual([project])
     expect(zoneProjects([project],world,(index+1)%zones[world].length)).toEqual([])
   })
 }
})

test('exhibition renders authorized video, captions, outcome and project link',()=>{
 const project:Project={...findProject('layout-study')!,permission:'approved',slug:'test-video',
   media:[{kind:'video',src:'/sample.mp4',alt:'Sample clip',rights:'Test only',captions:'/sample.vtt'}],
   links:[{label:'Demo',href:'https://example.org/'}],outcomes:['Verification only']}
 const markup=renderToStaticMarkup(createElement(ProjectDetails,{project}))
 for(const token of ['<video','controls','/sample.vtt','Verification only','https://example.org/'])expect(markup).toContain(token)
 expect(()=>approvedProjects([{...project,links:[{label:'Demo',href:'javascript:void(0)'}]}])).toThrow()
})

test('provisional profile and skill inventory',()=>{
  const {skills}=portfolio()
  expect(skills).toHaveLength(Object.values(groups).flat().length)
  expect(new Set(skills.map(s=>s.id)).size).toBe(33)
  expect(experience).toHaveLength(5)
  expect(profile.resume).toBeNull()
})

test('isolated demonstrations across zones, with skill evidence and artwork',()=>{
  const {projects,skills}=portfolio('demo')
  expect(projects).toHaveLength(13)
  expect(approvedProjects(projects)).toEqual([])
  expect(projects.filter(p=>p.featured).map(p=>p.title)).toEqual(['Forma','Monogram','Atlas','Neural','Velocity'])
  for(const world of ['stroke','syntax'] as const){
    zones[world].forEach((zone,i)=>{
      const records=zoneProjects(projects,world,i)
      expect(records).toHaveLength(zone==='Play'?2:1)
      if(zone==='Play'||zone==='Simulation')expect(records).toContain(findProject('demo-velocity'))
      const project=records[0]
      expect(findProject(project.slug)).toBe(project)
      expect(portfolio().projects).not.toContain(project)
      expect(project.permission).toBe('demo')
      expect(project.links).toBeUndefined()
      expect(project.outcomes).toBeUndefined()
      expect(project.study[0].text).toBeTruthy()
      expect(skills.some(s=>s.projects.includes(project.id))).toBe(true)
      const markup=renderToStaticMarkup(createElement(ProjectDetails,{project}))
      expect(markup).toContain('Demonstration')
      expect(markup).toContain('<svg')
    })
  }
})

test('all demonstrations expose three process stages and the correct world presentation',()=>{
  for(const project of portfolio('demo').projects){
    const markup=renderToStaticMarkup(createElement(Unfold,{
      project,step:0,closing:false,reduced:true,change:()=>{},close:()=>{},browse:()=>{}
    }))
    expect(markup.match(/aria-pressed=/g)).toHaveLength(3)
    expect(markup).toContain(project.worlds.includes('syntax')?'Component data flow':'Color palette')
    expect(markup).toContain('/work/'+project.slug)
    expect(markup).toContain('Demonstration')
  }
})

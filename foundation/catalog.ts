import {groups,profile} from './profile'
import {demos} from './demos'
export const sections = {
  stroke:['STROKE','Design World','Imagination gives form to the undefined.'],
  syntax:['SYNTAX','Development World','Logic transforms possibilities into reality.'],
  work:['Selected work','Project index','Design and engineering case studies.'],
  skills:['Skill constellation','Capabilities','Creative, engineering and production tools.'],
  about:['Behind the line','About',profile.name+' · '+profile.title],
  experience:['Journey line','Experience','Design and development roles.'],
  services:['Services','Professional index','Areas of practice based on my current skills.'],
  resume:['Resume','Professional index','Profile, education and experience.'],
  archive:['Archive','Work index','The archive will collect additional published work.'],
  lab:['Lab','Experiments','Explore rotational curves and connected sorting networks.'],
  contact:['Contact','Professional index',profile.location],
  lite:['Quick access','Lightweight index','Browse professional information directly.']
} as const
export type Section = keyof typeof sections
export function isSection(key:string):key is Section { return Object.hasOwn(sections,key) }
export const zones={stroke:['Interface','Identity','Composition','Motion','Play','Experiment'],syntax:['Render','Engine','System','Intelligence','Simulation','Architecture','Lab']} as const
export type Zone = typeof zones[keyof typeof zones][number]
type Entry = {id:string;title:string;description:string}
export interface Skill extends Entry {projects:string[]}
export interface Technology extends Entry {homepage?:string}
export interface Experience extends Entry {organization:string;start:string;end?:string}
export interface Service extends Entry {evidence:string[]}
export interface Project extends Entry {
  slug:string; worlds:('stroke'|'syntax')[]; zones:Zone[]; category:string
  status:'completed'|'ongoing'|'experimental'; role:string; related:string[]; technologies:string[]
  featured?:boolean
  outcomes?:string[]
  links?:{label:string;href:string}[]
  media:{src:string;alt:string;rights:string;kind?:'image'|'video';captions?:string;poster?:string}[]
  permission:'draft'|'approved'|'fixture'|'demo'
  seo:{title:string;description:string}
  study:{heading:string;text:string}[]
}
const fixture:Project={id:'fixture',title:'Case study preview',description:'Development fixture for checking case study layout and direct navigation.',slug:'layout-study',worlds:['stroke','syntax'],zones:['Interface','Render'],category:'Layout fixture',status:'experimental',role:'Test record',related:[],technologies:['HTML'],media:[],permission:'fixture',seo:{title:'Case study preview',description:'Local layout fixture.'},study:[{heading:'Reading layout',text:'Both world indexes resolve to this single case study URL.'}]}
export function approvedProjects(records:Project[]):Project[] {
 const approved=records.filter(project=>project.permission==='approved')
 const ids=new Set<string>(),slugs=new Set<string>()
 for(const project of approved){
   if(!project.id||ids.has(project.id)||slugs.has(project.slug)||project.slug.startsWith('demo-')||project.slug===fixture.slug||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(project.slug)) throw Error('Invalid or duplicate project identity')
   if(!project.title||!project.role||!project.seo.title||!project.seo.description||!project.study.length) throw Error('Incomplete case study')
   if(!project.media.length||project.media.some(asset=>!asset.alt||!asset.rights||!asset.src)) throw Error('Verified cover media required')
   if(!project.zones.length||project.zones.some(zone=>!project.worlds.some(world=>(zones[world] as readonly string[]).includes(zone)))) throw Error('Invalid world and zone mapping')
   if(project.links?.some(link=>!link.label.trim()||!/^https:\/\//i.test(link.href)||!URL.canParse(link.href))) throw Error('Invalid project link')
   ids.add(project.id);slugs.add(project.slug)
 }
 for(const project of approved) if(project.related.some(id=>!ids.has(id)||id===project.id)) throw Error('Invalid related project')
 return approved
}
export const published=approvedProjects([])
export function findProject(slug:string){return published.find(p=>p.permission==='approved'&&p.slug===slug)??demos.find(p=>p.slug===slug)??(slug===fixture.slug?portfolio(true).projects[0]:undefined)}
export const skills:Skill[]=Object.entries(groups).flatMap(([group,names])=>
  names.map(title=>({
    id:title.toLowerCase().replaceAll('+','plus').replace('#','sharp').replaceAll(/[^a-z0-9]+/g,'-'),
    title,description:group,
    projects:published.filter(p=>p.technologies.includes(title)).map(p=>p.id)
  }))
)
export type Mode=boolean|'demo'
export function modeQuery(mode:Mode){
  if(mode==='demo')return '?demo=1'
  return mode?'?sample=1':''
}
const sampleSkill:Skill={id:'sample',title:'Sample skill · Layout',description:'Verification only',projects:[fixture.id]}
export function portfolio(sample:Mode=false){
  if(sample==='demo')return {
    projects:demos,
    skills:skills.map(s=>({...s,projects:demos.filter(p=>p.technologies.includes(s.title)).map(p=>p.id)}))
  }
  if(!sample)return {projects:published,skills}
  return {
    projects:[{...fixture,featured:true,media:[{src:'/glasses.svg',alt:'Sample circular glasses mark',rights:'Project mark'}]}],
    skills:[sampleSkill]
  }
}
export function zoneProjects(projects:Project[],world:keyof typeof zones,index:number){
  const zone:Zone=zones[world][index]
  return projects.filter(p=>p.worlds.includes(world)&&p.zones.includes(zone))
}

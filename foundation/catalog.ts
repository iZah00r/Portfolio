export const sections = {
  stroke:['STROKE','Design World','Imagination gives form to the undefined.'],
  syntax:['SYNTAX','Development World','Logic transforms possibilities into reality.'],
  work:['Selected work','Project index','Design and engineering case studies.'],
  skills:['Skill constellation','Capabilities','Evidence and related work will accompany each published skill.'],
  about:['Behind the line','About','Zahoor Ullah. Creative Developer & Software Engineer.'],
  experience:['Journey line','Experience','The chronological record awaits verified roles and dates.'],
  services:['Services','Professional index','Service descriptions await owner review.'],
  resume:['Resume','Professional index','The web resume and approved PDF will appear together.'],
  archive:['Archive','Work index','The archive will collect additional published work.'],
  lab:['Lab','Experiments','Experimental studies await selection.'],
  contact:['Contact','Professional index','Contact details await verification.'],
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
  media:{src:string;alt:string;rights:string}[]
  permission:'draft'|'approved'|'fixture'
  seo:{title:string;description:string}
  study:{heading:string;text:string}[]
}
const fixture:Project={id:'fixture',title:'Case study preview',description:'Development fixture for checking case study layout and direct navigation.',slug:'layout-study',worlds:['stroke','syntax'],zones:['Interface','Render'],category:'Layout fixture',status:'experimental',role:'Test record',related:[],technologies:[],media:[],permission:'fixture',seo:{title:'Case study preview',description:'Local layout fixture.'},study:[{heading:'Reading layout',text:'Both world indexes resolve to this single case study URL.'}]}
export const published:Project[]=[]
export function findProject(slug:string){return published.find(p=>p.permission==='approved'&&p.slug===slug)??(slug===fixture.slug?fixture:undefined)}

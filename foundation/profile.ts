import type {Experience,Service} from './catalog'

// Provisional owner copy. Set resume only after a replacement PDF is approved.
export const profile={
  name:'Zahoor Ullah',
  title:'Creative Developer & Software Engineer',
  location:'Quetta, Pakistan',
  tagline:'Where imagination meets engineering.',
  philosophy:'Everything begins with a line.',
  biography:'Computer Science graduate combining software engineering, full-stack development, AI, game development, UI/UX and visual design to create functional, intuitive and interactive digital experiences.',
  education:'BS Computer Science, BUITEMS, graduated 2026.',
  email:'izahri495@gmail.com',
  resume:null as string|null
}

export const experience:Experience[]=[
  {id:'bloop',organization:'Bloop Games',title:'Game Designer, Developer & Visual Designer',start:'2025',end:'Present',description:'Design gameplay, develop features and create game visuals.'},
  {id:'den',organization:'DEN Islamabad',title:'UI/UX Designer & Developer',start:'2024',end:'2025',description:'Designed user flows and implemented interfaces.'},
  {id:'ultrasoft',organization:'Ultrasoft Systems',title:'Backend Developer',start:'2024',end:'2025',description:'Developed server-side application logic.'},
  {id:'ispr',organization:'ISPR',title:'Intern',start:'2025',description:''},
  {id:'club',organization:'BUITEMS Developer Club',title:'Former Visual Designer & Developer',start:'',description:'Contributed visual design and development to club projects.'}
]

export const groups={
  Creative:['UI/UX','Graphic design','Branding','Motion graphics','Game design','Level design','Prototyping','2D/3D assets'],
  Engineering:['C','C++','C#','Java','JavaScript','Python','Go','PHP','React','Django','SQL','REST APIs','AI','Machine learning','Unity','Unreal Engine'],
  Tools:['Figma','Adobe Creative Suite','Git','GitHub','Docker','MySQL','Linux','Postman','Jira']
} as const
export type SkillName=typeof groups[keyof typeof groups][number]

export const services:Service[]=[
  {id:'design',title:'Interface and visual design',description:'User flows, interactive prototypes, brand identities and motion graphics.',evidence:[]},
  {id:'web',title:'Full-stack development',description:'Web interfaces, backend logic, databases and REST APIs.',evidence:[]},
  {id:'games',title:'Game design and development',description:'Gameplay prototypes, level design and 2D or 3D assets.',evidence:[]},
  {id:'ai',title:'AI prototyping',description:'Explore machine learning concepts through interactive prototypes.',evidence:[]}
]

import {zones} from './catalog'

const logic=[
 ['Responsive components','Props → Component → View'],
 ['Backend services and APIs','Request → Handler → Response'],
 ['Full-stack applications','View → Service → Store'],
 ['Machine learning · illustrative','Input → Model → Prediction'],
 ['Physics and rendering','State → Step → Frame'],
 ['Modular system design','Client → Router → Services'],
 ['Procedural algorithms','Seed → Rule → Pattern']
]
export const systems=zones.syntax.map((name,i)=>({name,text:logic[i][0],flow:logic[i][1]}))

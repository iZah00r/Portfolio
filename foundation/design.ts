import {zones} from './catalog'

const studies=[
  'Wireframes, components and product flows',
  'Letterforms, marks and color systems',
  'Posters, illustration and visual hierarchy',
  'Keyframes, timing and animation paths',
  'Level design and player journeys',
  'Generative forms and creative coding'
]
export const studios=zones.stroke.map((name,i)=>({name,text:studies[i]}))
export const sample={
 title:'Offset / 01',
 description:'A poster study in balance. A red disc interrupts a field of violet stripes, while a small yellow circle draws the eye back to the edge.'
}

export const marks = [
  {id:'A', name:'Cube', text:'A wireframe cube marks the left side of the grid.'},
  {id:'B', name:'Sphere', text:'A sphere of intersecting circles marks the far side.'},
  {id:'C', name:'Pyramid', text:'Four triangular faces meet at the nearest point of the course.'}
]
export const forms = ['Origin','Creator','Engineer'] as const
export type Form = typeof forms[number]
export type Gesture = 'Wave' | 'Adjust' | 'Sit' | 'Point' | 'Reach' | 'Trace'
export type Controls = {
  jump():void
  go(index:number):void
  cancel():void
  reset():void
  gesture(name:Gesture):void
}
export type Options = {form?:Form, run:boolean, reduced:boolean, paused:boolean, quality?:string, manual?:boolean}
export type SceneProps = {
  controls: React.RefObject<Controls|null>
  options: Options
  fail: (message:string)=>void
  status: (state:string)=>void
}

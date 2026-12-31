export const marks = [
  {id:'stroke', name:'STROKE', text:'Design'},
  {id:'syntax', name:'SYNTAX', text:'Engineering'}
]
export const forms = ['Origin','Creator','Engineer'] as const
export type Presentation={lab?:boolean;step:number;closing:boolean;fusion:boolean;technical:boolean;projectIndex:number}
export type Form = typeof forms[number]
export type Gesture = 'Wave' | 'Adjust' | 'Sit' | 'Point' | 'Reach' | 'Trace'
export type Controls = {
  power?(name:import('../scene/powers').Power):string
  jump():void
  go(index:number):void
  cancel():void
  reset():void
  gesture(name:Gesture):void
}
export type Options = {steady?:boolean,vision?:boolean, interactions?:boolean, form?:Form, run:boolean, reduced:boolean, paused:boolean, quality?:string, manual?:boolean}
export type SceneProps = {
  corridor?:import('../scene/corridor').Corridor
  expedition?:import('../scene/geography').Expedition
  controls: React.RefObject<Controls|null>
  zone?:{openProjects?:()=>void,active:number,finished:boolean[]}
  display?:Presentation
  opening:number | null
  enter:(index:number)=>void
  options: Options
  fail: (message:string)=>void
  status: (state:string)=>void
}

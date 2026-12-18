const routes=new Map([
  ['projects','/work'],['skills','/skills'],['design','/stroke'],['develop','/syntax'],
  ['origin','/'],['resume','/resume'],['contact','/contact'],['lab','/lab']
])
export function lookup(input:string){
  const name=input.trim().toLowerCase()
  if(name==='help')return {text:'help · '+Array.from(routes.keys()).join(' · ')+' · vision'}
  if(name==='vision')return {text:'Vision reveals construction guides. Use V in a spatial exhibition.'}
  const href=routes.get(name)
  return href?{text:'Open '+name,href}:{text:'Unknown command. Try help.'}
}

// One comparison per tick. A disconnected edge partitions the sequence.
export function network(values:number[],links:boolean[],tick:number){
  const next=values.slice()
  const edge=tick%links.length
  const swap=links[edge]&&next[edge]>next[edge+1]
  if(swap)[next[edge],next[edge+1]]=[next[edge+1],next[edge]]
  return {values:next,edge,action:!links[edge]?'Skipped':swap?'Swapped':'Kept'}
}

export function curve(bend:number){
  return 'M0 0 C'+bend+' -28 '+(-bend)+' -84 0 -98 Q'+bend+' -52 0 0'
}

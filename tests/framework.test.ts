import {expect,test} from 'vitest'
import {Expedition,frameworkMap,staircase} from '../scene/geography'

test('Framework supports both directions across every elevation',()=>{
 const t=new Expedition(true,true)
 expect(t.active).toBe(8)
 for(const {a,b} of frameworkMap.spans)for(const [from,to] of [[a,b],[b,a]]){
   t.launch(from);t.advance(20,false)
   t.walk(to)
   for(const target of t.walking){
     const start=t.position.clone()
     const n=Math.ceil(start.distanceTo(target)*8)
     for(let j=1;j<=n;j++){
       t.position.lerpVectors(start,target,j/n)
       if(!t.support(t.position))throw Error(from+' to '+to+' at '+t.position.toArray())
     }
   }
   expect(t.active).toBe(to)
   expect(t.altitude).toBe(frameworkMap.levels[to])
 }
})
test('All studios connect to arrival, ascent and overview',()=>{
 for(const [i,site] of frameworkMap.sites.entries()){
   expect(frameworkMap.itinerary(8,i).at(-1)).toBe(i)
   expect(staircase(i,frameworkMap).length).toBeGreaterThan(1)
   const [x,y]=frameworkMap.xy(site.x,site.y)
   expect(x>0&&x<800&&y>0&&y<550).toBe(true)
 }
})

test('Stack ascent lands on a reachable deck from each departure',()=>{
 for(const [i] of frameworkMap.sites.entries()){
   const t=new Expedition(true,true)
   t.launch(i);t.advance(20,false)
   t.steps=staircase(i,t.map)
   t.step=t.steps[0].y===t.altitude?0:t.steps.length-1
   t.stepDir=t.step?-1:1
   for(let j=0;j<600&&t.steps.length;j++)t.climbTick(.1)
   expect(t.active).not.toBe(i)
   expect(t.map.clearance(t.active,t.position)).toBeGreaterThan(0)
   expect(t.altitude).toBe(t.map.levels[t.active])
 }
})

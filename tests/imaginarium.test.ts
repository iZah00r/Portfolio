import {expect,test} from 'vitest'
import {Expedition,creativeMap,staircase} from '../scene/geography'

test('Continuous Stroke supports both directions across every elevation',()=>{
 const t=new Expedition(true)
 expect(t.active).toBe(7)
 for(const {a,b} of creativeMap.spans)for(const [from,to] of [[a,b],[b,a]]){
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
   expect(t.altitude).toBe(creativeMap.levels[to])
 }
})
test('All studios connect to arrival, ascent and overview',()=>{
 for(const [i,site] of creativeMap.sites.entries()){
   expect(creativeMap.itinerary(7,i).at(-1)).toBe(i)
   expect(staircase(i,creativeMap).length).toBeGreaterThan(1)
   const [x,y]=creativeMap.xy(site.x,site.y)
   expect(x>0&&x<800&&y>0&&y<550).toBe(true)
 }
})

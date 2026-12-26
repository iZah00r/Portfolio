import {test,expect} from 'vitest'
import {Expedition,names,sites} from '../scene/geography'
import {Motion} from '../scene/controller'
import {makeRig} from '../scene/rig'
import {Swarm} from '../scene/powers'
import {animate} from '../scene/animation'
import {PerspectiveCamera} from 'three'
import {fields,historyItems,work} from '../scene/presentation'

for(const [id,name] of names.entries())test(name+' presentation, handoff and cancellation',()=>{
 const t=new Expedition(),m=new Motion(),r=makeRig(),pool=new Swarm(),s=t.show
 t.current=t.active=id;t.position.copy(sites[id]);m.position.copy(t.position)
 t.zoom=1.8;t.visit(id)
 expect(s.active).toBe(false)
 s.open(id,false);s.open((id+1)%11,false)
 expect(s.id).toBe(id)
 let marks=0,pens=0
 const lens=new PerspectiveCamera(31,1.6,.1,1000)
 for(let i=0;i<110;i++){
   s.update(.08,m,false);pool.update(.08,s.demand,false)
   animate(r,m,false);s.pose(r)
   s.draw((a,b)=>{if(!Number.isFinite(a.length()+b.length()))throw Error(name);marks++},r)
   pens=Math.max(pens,s.weights.filter(Boolean).length)
   if(pool.count>20)throw Error('Cursor limit')
 }
 expect(marks).toBeGreaterThan(10);expect(pens).toBeGreaterThan(0)
 expect(s.camera(lens,1.8)).toBe(1)
 expect(Number.isFinite(lens.position.length())).toBe(true)
 s.select(0);s.update(.24,m,false);s.close()
 for(let i=0;i<24;i++){s.update(.08,m,false);pool.update(.08,s.active?s.demand:0,false)}
 expect(s.active).toBe(false);expect(pool.count).toBe(12);expect(s.jobs).toHaveLength(0)
 expect(t.zoom).toBe(1.8);expect(t.position.equals(sites[id])).toBe(true)
 s.open(id,true);expect(s.progress).toBe(1);s.close();expect(s.active).toBe(false)
})
test('changing subject replaces the trace and stays within the line batch',()=>{
 const {show:s}=new Expedition()
 for(const [id,count] of [[6,historyItems.length],[7,fields.length],[9,work.length],[5,sites.length]]){
   s.open(id,true)
   for(let i=0;i<count;i++){
     s.select(i,1)
     const n=s.jobs.length
     s.select(i,1)
     expect(s.jobs.length).toBe(n);expect(n).toBeLessThan(1300)
     expect(s.jobs.every(j=>j.pen>=0&&j.pen<20&&j.end>j.start)).toBe(true)
   }
   s.close()
 }
})

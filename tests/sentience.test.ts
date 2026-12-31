import {expect,test} from 'vitest'
import {Vector2,Vector3} from 'three'
import {Expedition} from '../scene/geography'
import {Motion} from '../scene/controller'
import {Awareness} from '../scene/awareness'
import {Network,formation} from '../scene/sentience'
import {Swarm} from '../scene/powers'

test('each permanent preference occurs twice and assistants share concurrent work',()=>{
 const net=new Network(),members=net.members.slice(0,12)
 const types=new Set(members.map(m=>m.trait))
 expect(types.size).toBe(6)
 for(const trait of types)expect(members.filter(x=>x.trait===trait)).toHaveLength(2)
 const jobs=[0,2,6].map(x=>({point:new Vector3(x,0,0),weight:1}))
 const picks=[12,13,14].map(id=>net.assist({id,pos:new Vector3(),last:new Vector3(),work:0,ready:true},jobs))
 expect(new Set(picks).size).toBe(3)
})
test('movement takes priority over assistance and flight settles',()=>{
 const m=new Motion(),t=new Expedition()
 expect(formation(m,t)).toBe('halo')
 m.speed=4;expect(formation(m,t)).toBe('velocity')
 t.free=true;expect(formation(m,t)).toBe('wings')
 t.steps=[new Vector3()];expect(formation(m,t)).toBe('ladder')
 t.clearModes();m.jumpTime=.73;expect(formation(m,t)).toBe('guardian')
})
test('idle experiments are bounded, interruptible and leave navigation alone',()=>{
 const m=new Motion(),a=new Awareness(),t=new Expedition()
 const events=new Set<string>()
 for(let i=0;i<700;i++){
   a.update(m,.1,true,false,undefined,undefined,t);m.advance(.1,false,false,false)
   events.add(a.event)
 }
 expect(events.has('experiment')).toBe(true)
 expect(t.active).toBe(2);expect(m.position.length()).toBe(0)
 m.move(new Vector2(1,2));a.update(m,.1,true,false)
 expect(m.destination).toEqual(new Vector2(1,2));expect(a.event).toBe('')
})
test('echo recall reuses all eight children across interrupted work',()=>{
 const swarm=new Swarm(),refs=[...swarm.children]
 for(let j=0;j<20;j++){
   for(let i=0;i<80;i++){swarm.update(.04,i<21?8:0,false);expect(swarm.count).toBeLessThanOrEqual(20)}
   expect(swarm.count).toBe(12)
   refs.forEach((p,i)=>expect(swarm.children[i]).toBe(p))
 }
})

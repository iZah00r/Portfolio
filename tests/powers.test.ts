import {expect,test} from 'vitest'
import {Motion} from '../scene/controller'
import {Expedition,sites,staircase} from '../scene/geography'
import {Swarm,powers} from '../scene/powers'
import {animate} from '../scene/animation'
import {makeRig} from '../scene/rig'

test('twelve identities, staggered workload and reversible parent splits',()=>{
 const s=new Swarm()
 expect(s.count).toBe(12)
 s.update(.2,4,false)
 expect(s.count).toBe(16)
 s.update(1,18,false)
 expect(s.count).toBe(20)
 expect(new Set(s.children.map(c=>c.parent)).size).toBe(8)
 s.update(.3,0,false)
 expect(s.count).toBe(20)
 s.update(.35,0,false)
 expect(s.children.every(c=>c.split>0&&c.split<1)).toBe(true)
 s.update(1,0,false)
 expect(s.count).toBe(12)
})
for(const name of powers)test(name+' active, interruption and cooldown',()=>{
 const t=new Expedition(),m=new Motion(),p=m.power
 t.fly=()=>t.startFree()
 t.climb=()=>{t.steps=staircase(2);t.stepDir=1}
 if(name==='Air Dash')t.startFree()
 expect(p.use(name,m,t)).toBe(name)
 const rig=makeRig()
 for(let i=0;i<16;i++){
  p.tick(1/60,m,t)
  m.advance(1/60)
  animate(rig,m,false)
 }
 expect(p.active).toBe(name)
 if(name==='Cursor Surf'){
  expect(t.free).toBe(true)
  expect(p.surf).toBeGreaterThan(.9)
  expect(rig.limbs[0].foot.y).toBe(rig.limbs[1].foot.y)
 }
 if(name==='Acrobatic Ascent'){
  t.acrobatic=true;t.climbTick(.1)
  expect(t.stepPhase).toBeGreaterThan(.5)
 }
 if(name.endsWith('Dash'))expect(p.speed).toBeGreaterThan(5)
 if(name==='Power Leap'||name==='Line Swing')expect(m.height).toBeGreaterThan(0)
 p.stop()
 expect(p.active).toBeNull()
 expect(p.cooldown[powers.indexOf(name)]).toBeGreaterThan(0)
 p.tick(1,m,t)
 expect(p.cooldown[powers.indexOf(name)]).toBe(0)
})
test('safe contexts and reduced motion',()=>{
 const t=new Expedition(),m=new Motion(),p=m.power
 expect(p.use('Air Dash',m,t)).toBe('Jump or fly first')
 m.position.set(7,0)
 expect(p.use('Line Swing',m,t)).toMatch(/centre/)
 expect(p.use('Reality Break',m,t)).toMatch(/centre/)
 p.use('Power Leap',m,t);p.reduced=true;p.tick(.5,m,t)
 expect(m.height).toBe(0)
 expect(sites[0].x).toBeLessThan(0)
 expect(sites[1].x).toBeGreaterThan(0)
})

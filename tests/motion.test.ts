import {expect,test} from 'vitest'
import {Vector2} from 'three'
import {Motion} from '../scene/controller'
import {animate} from '../scene/animation'
import {makeRig} from '../scene/rig'
for(const hz of [30,60,120]) for(const run of [false,true]){
 test('arrival and speed '+hz+' run='+run,()=>{
  const m=new Motion(),end=new Vector2(-4,-2)
  m.move(end)
  let peak=0
  for(let i=0;i<5*hz;i++){
   m.advance(1/hz,run)
   peak=Math.max(peak,m.speed)
   expect(m.position.length()).toBeLessThanOrEqual(end.length()+1e-6)
  }
  expect(peak).toBeCloseTo(run?5.2:2.03)
  expect(m.position.distanceTo(end)/end.length()).toBe(0)
  expect(m.destination).toBeNull()
  expect(m.state).toBe('Idle')
 })
}
test('deterministic across frame schedules and interruption',()=>{
 const views=[30,60].map(hz=>{
  const m=new Motion(),rig=makeRig()
  m.pose('Adjust')
  for(let i=0;i<hz;i++){m.advance(1/hz);animate(rig,m,false)}
  expect(rig.limbs[1].hand.y).toBeGreaterThan(2)
  m.move(new Vector2(4,1))
  expect(m.action).toBeNull()
  for(let i=0;i<hz;i++)m.advance(1/hz)
  const x=m.position.x
  m.manual.set(-1,0)
  m.advance(.1)
  expect(m.destination).toBeNull()
  m.cancel()
  for(let i=0;i<hz;i++)m.advance(1/hz)
  expect(m.speed).toBe(0)
  return x
 })
 expect(views[0]).toBeCloseTo(views[1],8)
})
test('stationary reselection and immediate travel',()=>{
 const m=new Motion()
 m.move(m.position)
 m.advance(.1)
 expect(m.speed).toBe(0)
 expect(m.position.length()).toBe(0)
 const to=new Vector2(.5,6)
 m.move(to,true)
 m.advance(.1,false,true)
 expect(m.position.equals(to)).toBe(true)
 expect(m.destination).toBeNull()
})

test('planted foot is stable during steady forward walking and running',()=>{
 for(const run of [false,true]){
   const m=new Motion(),rig=makeRig()
   m.manual.set(0,1)
   let prev:number|undefined, samples=0
   for(let i=0;i<180;i++){
     m.advance(1/60,run)
     animate(rig,m,false)
     if(i<60 || m.phase>=.5){prev=undefined;continue}
     const z=rig.root.localToWorld(rig.limbs[0].foot.clone()).z
     if(prev!==undefined){
       expect(Math.abs(z-prev)).toBeLessThan(.0001)
       samples++
     }
     prev=z
   }
   expect(samples).toBeGreaterThan(30)
 }
})
test('jump follows a continuous arc through landing',()=>{
 const m=new Motion(), states=new Set<string>()
 m.jump()
 let peak=0
 for(let i=0;i<120;i++){m.advance(1/120);states.add(m.state);peak=Math.max(peak,m.height)}
 expect(peak).toBeCloseTo(.8125,2)
 expect([...states]).toEqual(['Jumping','Landing','Idle'])
 expect(m.height).toBe(0)
})
test('seated pose holds until input and a line retracts on interruption',()=>{
 const m=new Motion(),rig=makeRig()
 m.pose('Sit')
 for(let i=0;i<120;i++)m.advance(1/60)
 expect(m.state).toBe('Sitting')
 expect(m.seated).toBeGreaterThan(.99)
 m.pose('Sit')
 expect(m.state).toBe('Idle')
 for(const form of ['Origin','Creator','Engineer'] as const){
   rig.setForm(form)
   m.pose('Trace')
   for(let i=0;i<60;i++)m.advance(1/60)
   animate(rig,m,false,form)
   expect(rig.line.visible).toBe(true)
   m.move(new Vector2(2,1))
   for(let i=0;i<20;i++)m.advance(1/60)
   animate(rig,m,false,form)
   expect(rig.line.visible).toBe(false)
 }
})

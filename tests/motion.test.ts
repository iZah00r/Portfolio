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
  expect(peak).toBeCloseTo(run?3.55:1.8)
  expect(m.position.distanceTo(end)/end.length()).toBeLessThanOrEqual(.01)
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

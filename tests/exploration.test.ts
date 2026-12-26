import {test,expect} from 'vitest'
import {Color,Vector3} from 'three'
import {Expedition,sites} from '../scene/geography'
import {Motion} from '../scene/controller'
import {operations} from '../scene/exploration'
import {field} from '../scene/field'
import {makeRig} from '../scene/rig'

function setup(){
 const t=new Expedition(),m=new Motion(),e=t.explore
 const tick=(dt=.1)=>e.update(t,m,dt,false,true)
 tick()
 return {t,m,e,tick}
}
test('scouts yield to hand pins, movement restores the piece and field settles',()=>{
 const {t,m,e,tick}=setup(),r=makeRig(),pool=field()
 tick(.9)
 expect(e.scouts.filter(a=>a.weight)).toHaveLength(3)
 for(const op of operations){
  e.perform(op);tick(.5)
  expect(e.scan).toBe(0)
  e.pose(r,m)
  pool.draw(t,r,m,()=>{},false)
  const pin=new Vector3()
  expect(pool.assign(t,8,pin,new Color(),r)).toBe(1)
  expect(pin.distanceTo(e.center)).toBeLessThan(3)
  tick(.9)
  expect(e.shape.some(Boolean)).toBe(op!=='Reconstruct')
 }
 e.perform('Pull');tick(1);t.position.x+=.5;m.manual.x=1;tick()
 expect(e.action).toBeNull()
 expect(e.center.equals(e.rest)).toBe(true)
 expect(e.intensity).toBeGreaterThan(.1)
 m.manual.x=0;tick(2)
 expect(e.intensity).toBeLessThan(.001)
})
test('guide follows the graph without steering and visits soften',()=>{
 const {t,e,tick}=setup()
 for(let i=0;i<sites.length;i++){
  if(t.current===i)continue
  const p=t.position.clone()
  e.guideTo(t,i);tick()
  expect(e.route.at(-1)?.x).toBe(sites[i].x)
  expect(t.position.equals(p)).toBe(true)
  t.active=t.current=i;t.visit(i);tick(.4)
  expect(e.target).toBe(-1)
  expect(e.response).toBe(i===2?.45:1)
 }
 t.visit(0);tick(.4);expect(e.response).toBe(.45)
})
test('idle yields to input and document folds on movement',()=>{
 const {t,m,e,tick}=setup()
 t.active=t.current=8;t.position.copy(sites[8])
 for(let i=0;i<85;i++)tick()
 expect(e.trick).toBeTruthy()
 e.detail=true;m.manual.x=1;tick()
 expect(e.trick).toBe(0);expect(e.detail).toBe(false)
})
test('swing release retains height and air dash can flow into surf',()=>{
 const {t,m}=setup()
 m.power.use('Line Swing',m,t)
 m.power.tick(.48,m,t)
 const h=m.height
 expect(h).toBeGreaterThan(0)
 m.jump();expect(m.height).toBeCloseTo(h)
 t.startFree()
 expect(m.power.use('Air Dash',m,t)).toBe('Air Dash')
 expect(m.power.use('Cursor Surf',m,t)).toBe('Cursor Surf')
})

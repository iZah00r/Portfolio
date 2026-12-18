import {expect,test} from 'vitest'
import {Vector2} from 'three'
import {Motion} from '../scene/controller'
import {Awareness} from '../scene/awareness'
import {makeRig} from '../scene/rig'
import {parsePreferences} from '../foundation/settings'

test('preferences default off for Vision and allow disabling interactions',()=>{
  expect(parsePreferences(null).vision).toBe('Off')
  expect(parsePreferences('{"interactions":"Off"}').interactions).toBe('Off')
})
test('movement, jump and exhibition take priority over visitor gestures',()=>{
  const m=new Motion(),a=new Awareness()
  m.move(new Vector2(1,1))
  a.update(m,.1,true,true)
  expect(m.destination).toEqual(new Vector2(1,1))
  m.cancel()
  m.jump()
  a.update(m,.1,true,false)
  expect(m.action).toBeNull()
  const presenting=new Motion()
  presenting.pose('Trace')
  a.update(presenting,.1,false,true)
  expect(presenting.action).toBe('Trace')
})
test('cursor tracking, wave cooldown and interruption',()=>{
  const m=new Motion(),a=new Awareness()
  a.x=.6
  for(let i=0;i<72;i++){
    a.update(m,.1,true,false)
    m.advance(.1)
  }
  expect(m.action).toBe('Wave')
  m.move(new Vector2(2,0))
  expect(m.action).toBeNull()
  m.cancel()
  a.update(m,.1,true,true)
  expect(a.gazeX).toBeGreaterThan(0)
  expect(m.action).toBeNull()
  a.update(m,.1,false,false)
  expect(a.gazeX).toBe(0)
  for(let i=0;i<500;i++)m.advance(.1,false,false,false)
  expect(m.action).toBeNull()
})
test('lenses stay transparent and circular frames retain their geometry',()=>{
  const rig=makeRig()
  const frames=rig.head.children.filter(o=>o.name==='Circular frame')
  expect(frames).toHaveLength(2)
  const lens=frames[0].children[0]
  if(!('material' in lens))throw Error('No lens')
  const material=lens.material as {opacity:number}
  const initial=material.opacity
  rig.vision(1)
  expect(material.opacity).toBeGreaterThan(initial)
  expect(material.opacity).toBeLessThan(1)
  rig.vision(0)
  expect(material.opacity).toBe(initial)
})

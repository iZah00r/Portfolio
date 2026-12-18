import {test,expect} from 'vitest'
import {Vector2} from 'three'
import {Universe,binaryTarget,matter} from '../scene/living'
import {Motion} from '../scene/controller'
import {structure} from '../scene/circuit'

test('pulse propagates, fades and stops during reading or reduced motion',()=>{
  const m=new Motion(),world=new Universe()
  const far=new Vector2(4,0)
  world.update(m,0,'core',false,false)
  world.update(m,.2,'core',false,false)
  expect(world.response(m.position)).toBeGreaterThan(0)
  expect(world.response(far)).toBe(0)
  world.update(m,.4,'core',false,false)
  expect(world.response(far)).toBeGreaterThan(0)
  world.update(m,1,'core',false,false)
  expect(world.strength).toBe(0)
  world.update(m,.1,'vision',true,false)
  expect(world.response(far)).toBe(0)
  expect(world.along(0)).toBe(.5)
})
test('movement and arrival restart the pulse with lower intensity at low quality',()=>{
  const m=new Motion(),world=new Universe()
  world.update(m,0,'core',false,false)
  world.update(m,2,'core',false,false)
  m.speed=1
  world.update(m,.1,'core',false,true)
  expect(world.strength).toBe(1)
  world.update(m,.31,'core',false,true)
  expect(world.response(m.position)).toBeCloseTo(.45)
  m.speed=0
  world.update(m,.1,'core',false,true)
  expect(world.strength).toBe(1)
})
test('binary morph preserves every zone position buffer and returns to the original shape',()=>{
  for(let index=0;index<7;index++){
    const shape=structure(index)
    const source=shape.getAttribute('position')
    const saved=source.array.slice()
    binaryTarget(shape,index)
    expect(shape.morphAttributes.position?.[0].count).toBe(source.count)
    expect(source.array).toEqual(saved)
    shape.dispose()
  }
  expect(matter(.5)).toBe(1)
  expect(matter(0)).toBe(0)
  expect(matter(1)).toBeCloseTo(0)
})

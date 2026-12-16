import {test,expect} from 'vitest'
import {Material,Mesh,TorusGeometry} from 'three'
import {makeRig} from '../scene/rig'
import {disposeTree,frameRadius} from '../scene/geometry'
test('two unscaled transparent circular frames and character budget',()=>{
  const {root}=makeRig()
  let faces=0,count=0
  root.traverse(o=>{
    if(!(o instanceof Mesh)) return
    faces+=o.geometry.index.count/3
    if(o.geometry instanceof TorusGeometry){
      count++
      expect(o.geometry.parameters.radius).toBe(frameRadius)
      expect(o.scale.toArray()).toEqual([1,1,1])
      expect(((o.children[0] as Mesh).material as Material).transparent).toBe(true)
    }
  })
  expect(count).toBe(2)
  console.log('Z triangles',faces)
  expect(faces).toBeLessThan(20000)
  disposeTree(root)
})

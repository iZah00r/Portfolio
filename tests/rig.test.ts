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
test('dispose each shared geometry once',()=>{
 const {root}=makeRig()
 const disposed=new Map<string,number>()
 root.traverse(o=>{
   if(!(o instanceof Mesh)||disposed.has(o.geometry.uuid))return
   const id=o.geometry.uuid
   disposed.set(id,0)
   o.geometry.addEventListener('dispose',()=>disposed.set(id,disposed.get(id)!+1))
 })
 disposeTree(root)
 expect(disposed.size).toBe(5)
 expect([...disposed.values()].every(n=>n===1)).toBe(true)
})

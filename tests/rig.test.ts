import {test,expect} from 'vitest'
import {InstancedMesh,Material,Mesh,TorusGeometry} from 'three'
import {makeRig} from '../scene/rig'
import {disposeTree,frameRadius} from '../scene/geometry'
test('two unscaled transparent circular frames and character budget',()=>{
  const {root}=makeRig()
  let faces=0,count=0
  root.traverse(o=>{
    if(!(o instanceof Mesh)) return
    faces+=o.geometry.index.count/3*(o instanceof InstancedMesh?o.count:1)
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
test('batched strokes follow the pose and release their instance buffers',()=>{
  const rig=makeRig()
  const batches:InstancedMesh[]=[]
  rig.root.traverse(o=>{if(o instanceof InstancedMesh)batches.push(o)})
  expect(batches.map(b=>b.count)).toEqual([3,6,9,18,4,8])
  const ends=batches[3]
  rig.limbs[0].hand.set(.25,1,.5)
  rig.update()
  expect(Array.from(ends.instanceMatrix.array.slice(5*16+12,5*16+15))).toEqual([.25,1,.5])
  let released=0
  for(const b of batches)b.addEventListener('dispose',()=>released++)
  disposeTree(rig.root)
  expect(released).toBe(6)
})

import {expect,test} from 'vitest'
import {Vector3,Mesh,Line} from 'three'
import {makeRig} from '../scene/rig'
import {reflection,routePoint} from '../scene/fusion'
import {disposeTree} from '../scene/geometry'

test('echo mirrors the pose, shares geometry and releases only owned resources',()=>{
  const rig=makeRig()
  const original=rig.head.children[0] as Mesh
  let disposed=false
  original.geometry.addEventListener('dispose',()=>{disposed=true})
  for(const dark of [true,false]){
    const echo=reflection(rig,dark)
    const face=echo.root.children[0].children[0] as Mesh
    expect(face.geometry).toBe(original.geometry)
    expect(face.material).not.toBe(original.material)
    rig.trace(rig.limbs[1].hand,rig.tip,1,dark?0:.32)
    echo.sync(1)
    expect(echo.root.scale.x).toBe(-1)
    const trace=echo.root.children.at(-1) as Line
    const midpoint=trace.geometry.attributes.position.getY(2)
    expect(midpoint).toBeCloseTo(rig.limbs[1].hand.y/2+(dark?.32:0))
    echo.sync(0)
    expect(echo.root.visible).toBe(false)
    echo.dispose()
    expect(disposed).toBe(false)
  }
  disposeTree(rig.root)
  expect(disposed).toBe(true)
})

test('Form to Function preserves endpoints and interpolates each track lane',()=>{
  for(const lane of [-1,0,1]){
    for(const u of [0,.3,.7,1]){
      const at=(k:number)=>routePoint(new Vector3(),u,lane,k)
      if(u===0||u===1)expect(at(0).distanceTo(at(1))).toBeLessThan(.0001)
      else expect(at(0).distanceTo(at(1))).toBeGreaterThan(.3)
      expect(at(.5).distanceTo(at(0).lerp(at(1),.5))).toBeLessThan(.0001)
    }
  }
})

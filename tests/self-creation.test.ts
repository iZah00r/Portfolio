import {expect,test} from 'vitest'
import {InstancedMesh,Matrix4,PerspectiveCamera,Vector3} from 'three'
import {awaken,divide,openingCamera} from '../scene/awakening'
import {makeRig} from '../scene/rig'
import {animate} from '../scene/animation'
import {Motion} from '../scene/controller'

test('Z wakes with an unfinished forearm, catches the stroke and restores the normal rig',()=>{
 const rig=makeRig(),m=new Motion()
 const shafts=rig.root.children.find(o=>o instanceof InstancedMesh) as InstancedMesh
 const midpoint=()=>{
   const matrix=new Matrix4()
   shafts.getMatrixAt(6,matrix)
   return new Vector3().setFromMatrixPosition(matrix)
 }
 animate(rig,m,false);awaken(rig,3.81)
 expect(midpoint().y).toBeLessThan(-100)
 expect(rig.head.rotation.y).toBeGreaterThan(.4)
 expect(rig.line.visible).toBe(true)
 animate(rig,m,false);awaken(rig,4.41)
 expect(rig.tip.distanceTo(rig.limbs[1].hand)).toBeLessThan(.04)
 expect(midpoint().y).toBeGreaterThan(1)
 animate(rig,m,false);awaken(rig,5.65)
 expect(rig.line.visible).toBe(false)
 expect(rig.limbs.every(l=>l.hand.y>2)).toBe(true)
 animate(rig,m,false)
 expect(midpoint().y).toBeGreaterThan(1)
})
test('opening lens stays finite and returns to the controller on the Forge boundary',()=>{
 for(const aspect of [.46,1.96]){
   const camera=new PerspectiveCamera(31,aspect)
   for(let k=0;k<=480;k++){
     camera.position.set(0,6,10)
     const zoom=openingCamera(camera,k*divide/480,aspect,1)
     expect(zoom).toBeGreaterThan(0)
     expect(camera.position.toArray().every(Number.isFinite)).toBe(true)
   }
   expect(camera.position.distanceTo(new Vector3(0,6,10))).toBeLessThan(.001)
 }
})

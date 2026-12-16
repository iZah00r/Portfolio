import {test,expect} from 'vitest'
import {PerspectiveCamera,Vector3,Vector2} from 'three'
import {Follow} from '../scene/camera'
import {Motion} from '../scene/controller'
for(const [w,h] of [[320,640],[1280,800],[860,390]]){
 test('framing '+w+'x'+h,()=>{
  const cam=new PerspectiveCamera(31,w/h,.1,140),m=new Motion(),follow=new Follow()
  for(const direction of [1,-1]){
   m.move(new Vector2(direction*4,3))
   for(let i=0;i<200;i++){
    m.advance(1/30,true)
    follow.update(cam,m,w,h,1/30,false)
    for(const y of [0,2.55]){
      const v=new Vector3(m.position.x,y,m.position.y).project(cam)
      expect(Math.abs(v.y)).toBeLessThan(.7)
      expect(Math.abs(v.x)).toBeLessThan(.85)
    }
   }
  }
 })
}

import {test,expect} from 'vitest'
import {forge,foundationTime,pulseRadius,strike,landing} from '../scene/forge'
import {sites,levels} from '../scene/geography'
import {Motion} from '../scene/controller'
import {animate} from '../scene/animation'
import {makeRig} from '../scene/rig'
import {PerspectiveCamera} from 'three'

test('pulse reaches every foundation at its world-space radius',()=>{
  sites.forEach((site,i)=>{
    expect(pulseRadius(foundationTime(i))).toBeCloseTo(Math.hypot(site.length(),levels[i]),6)
  })
  expect(foundationTime(2)).toBe(strike)
})
test('power cues, physical contact and final handoff',()=>{
 const director=forge(),rig=makeRig(),m=new Motion()
 const cues=new Set()
 const camera=new PerspectiveCamera(31,1.5)
 for(let frame=0;frame<=930;frame++){
   const t=frame/60
   m.power.active=null
   director.cue(m,t)
   if(m.power.active)cues.add(m.power.active)
   animate(rig,m,false)
   director.pose(rig,t)
   if(t===strike||Math.abs(t-landing)<.005){
     expect(rig.root.position.y).toBeCloseTo(0,2)
     expect(rig.limbs[1].hand.y).toBeLessThan(.05)
   }
   for(const aspect of [.46,1.5]){
     camera.position.set(0,5,17)
     const zoom=director.camera(camera,rig,t,aspect,.78)
     expect(zoom).toBeGreaterThan(0)
     expect(camera.position.toArray().every(Number.isFinite)).toBe(true)
   }
 }
 expect([...cues]).toEqual(['Power Leap','Reality Pulse','Cursor Boost','Air Dash'])
 expect(rig.root.position.length()).toBe(0)
 expect(m.position.length()).toBe(0)
 expect(m.power.active).toBeNull()
 expect(camera.position.toArray()).toEqual([0,5,17])
})

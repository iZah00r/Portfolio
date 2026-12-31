import {expect,test} from 'vitest'
import {sites,Expedition,levels,radii,xy} from '../scene/geography'
test('Island bounds never intersect and Atlas markers are distinct',()=>{
 expect(sites).toHaveLength(11)
 expect(levels[0]).toBe(levels[1])
 expect(levels[2]).toBeLessThan(levels[4])
 expect(levels[4]).toBeLessThan(levels[0])
 sites.forEach((p,i)=>sites.slice(i+1).forEach((q,k)=>{
   expect(p.distanceTo(q)).toBeGreaterThan(radii[i]+radii[i+k+1])
   const [x,y]=xy(p.x,p.y),[u,v]=xy(q.x,q.y)
   expect(Math.hypot(x-u,y-v)).toBeGreaterThan(76)
 }))
})
test('Every flight arrives on the exact platform and height',()=>{
 const t=new Expedition()
 for(let i=0;i<11;i++){
   t.launch(i)
   expect(t.advance(1,false)).toBe(false)
   expect(t.lift).toBeGreaterThan(0)
   t.advance(12,false)
   expect(t.position.distanceTo(sites[i])).toBeLessThan(.0001)
   expect(t.altitude).toBeCloseTo(levels[i])
   expect(t.lift).toBe(0)
 }
})
test('Diversion and cancellation keep the current pose and land safely',()=>{
 const t=new Expedition()
 t.launch(1);t.advance(3,false)
 const pos=t.position.clone(),y=t.altitude
 t.launch(8);t.advance(0,false)
 expect(t.position.equals(pos)).toBe(true)
 expect(t.altitude).toBe(y)
 t.launch(t.current);t.advance(12,false)
 expect(t.active).toBe(2)
 t.launch(7);expect(t.advance(0,true)).toBe(true)
 expect(t.current).toBe(7)
})

import {spans,itinerary,staircase,climbs} from '../scene/geography'
import {Vector2} from 'three'
test('every pair has a pedestrian itinerary with continuous deck support',()=>{
 const trip=new Expedition()
 trip.bridge.forEach(b=>b.built=64)
 for(let i=0;i<11;i++)for(let j=0;j<11;j++){
  expect(itinerary(i,j).at(-1)).toBe(j)
 }
 for(const {a,b,points} of spans){
  trip.altitude=levels[a]
  for(const p of points)expect(trip.support(new Vector2(p.x,p.z))).toBe(true)
  expect(trip.current).toBe(b)
 }
})
test('hover brakes and no input never causes descent',()=>{
 const trip=new Expedition()
 trip.startFree()
 trip.input.set(1,1,0)
 for(let j=0;j<200;j++)trip.steer(1/60)
 trip.input.setScalar(0)
 for(let j=0;j<200;j++)trip.steer(1/60)
 const y=trip.altitude
 trip.steer(.1)
 expect(trip.altitude).toBeCloseTo(y,4)
 expect(trip.free).toBe(true)
})
test('ascent supports pause, reversal and arrival in both directions',()=>{
 for(const pair of climbs)for(const from of pair){
  const t=new Expedition()
  t.current=from;t.steps=staircase(from)
  t.step=from===pair[0]?0:t.steps.length-1
  t.stepDir=t.step?-1:1
  const dir=t.stepDir
  for(let i=0;i<10;i++)t.climbTick(.1)
  t.stepDir=0;t.climbTick(.5)
  const y=t.altitude;t.climbTick(1);expect(t.altitude).toBe(y)
  t.stepDir=-dir;t.climbTick(.5)
  t.stepDir=dir
  for(let i=0;i<300&&t.steps.length;i++)t.climbTick(.4)
  expect(t.current).toBe(pair[0]===from?pair[1]:pair[0])
 }
})

import {clearance,decks} from '../scene/geography'
test('rectangular corners support Z while space beyond a short side stays open',()=>{
 sites.forEach((site,i)=>{
   const [x,z]=decks[i],t=new Expedition()
   t.altitude=levels[i]
   const corner=site.clone().add(new Vector2(x-.3,z-.3))
   expect(clearance(i,corner)).toBeCloseTo(.3)
   expect(t.support(corner)).toBe(true)
   expect(t.active).toBe(i)
   expect(t.support(site.clone().add(new Vector2(0,z+.5)))).toBe(false)
 })
})

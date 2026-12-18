import {chromium} from '@playwright/test'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const url=process.env.URL||'http://127.0.0.1:3034'
const dir='docs/evidence/10.3'
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',hasTouch:true})
 p.setDefaultTimeout(10000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const btn=name=>p.getByRole('button',{name,exact:true})
 const shot=async name=>{
   await p.waitForTimeout(450)
   await p.screenshot({path:dir+'/'+name+'.png'})
 }
 for(const world of ['','stroke','syntax']){
   await p.goto(url+'/'+world+(world?'?demo=1':''))
   await p.waitForFunction(()=>!!document.querySelector('.origin:not([data-state="Loading"])'))
   for(const [width,height] of [[1440,900],[768,1024],[390,844]]){
     await p.setViewportSize({width,height})
     await shot((world||'origin')+'-'+width)
     const bounds=await p.locator('.gate:visible span').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect()))
     assert.equal(bounds.length,world==='syntax'?7:world?6:2)
     for(const [i,a] of bounds.entries()){
       assert.ok(a.left>=0&&a.right<=width&&a.top>0&&a.bottom<=height)
       for(const r of bounds.slice(i+1))assert.ok(r.right<=a.left||r.left>=a.right||r.top>=a.bottom||r.bottom<=a.top)
     }
   }
   await btn(world?'Zones':'Worlds').tap()
   await p.getByRole('dialog').waitFor()
   if(world==='syntax')await shot('zones')
   await p.keyboard.press('Escape')
   await p.setViewportSize({width:1440,height:900})
 }
 await btn('Visit Simulation').tap()
 await btn('Velocity · Fusion (Demo)').tap()
 await p.getByRole('dialog').waitFor()
 await shot('velocity')
 await p.keyboard.press('Escape')
 await p.goto(url+'/work?demo=1')
 await p.setViewportSize({width:390,height:844})
 await shot('work')
 assert.deepEqual(errors,[])
 console.log('Portal and zone label bounds, menus, Fusion and project index captured')
}finally{await b.close()}

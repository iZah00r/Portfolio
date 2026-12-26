import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const dir='docs/evidence/atelier/presenter/'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true})
 p.setDefaultTimeout(12000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.addInitScript(()=>localStorage.setItem('origin.seen','1'))
 await p.goto(process.env.URL||'http://127.0.0.1:3085')
 const btn=name=>p.getByRole('button',{name,exact:true})
 const wait=ms=>p.waitForTimeout(ms)
 const dialog=p.locator('dialog.presenter')
 const snap=async name=>{await wait(300);await p.screenshot({path:dir+name+'.jpg',quality:91})}
 const travel=async name=>{
   await p.emulateMedia({reducedMotion:'reduce'})
   await wait(320)
   await btn('Atlas ↗').click()
   await p.locator('.atlas-panel nav button').filter({hasText:name}).click()
   await btn(name==='STROKE'||name==='SYNTAX'?'Preview '+name:name+' ↗').waitFor()
   assert.equal(await dialog.count(),0)
 }
 await btn('Point Zero').waitFor();await wait(1500)
 for(const name of ['Point Zero','Identity','Journey','Capabilities','Credentials','Featured Work','Connect','Origin Core','Origin Atlas','STROKE','SYNTAX']){
   if(name!=='Point Zero')await travel(name)
   if(['Identity','Journey','Capabilities'].includes(name)){await p.emulateMedia({reducedMotion:'no-preference'});await wait(380)}
   const entry=btn(name==='Point Zero'?name:['STROKE','SYNTAX'].includes(name)?'Preview '+name:name+' ↗')
   await entry.click();await dialog.waitFor()
   if(name==='Identity'){await wait(2450);await snap('drawing')}
   if(name==='Journey')await btn('Bloop Games').click()
   if(name==='Capabilities')await btn('UI/UX').click()
   if(name==='Featured Work'){await btn('Atlas').click();await btn('Final result').click()}
   if(name==='Credentials')assert.equal(await dialog.locator('a').count(),0)
   if(name==='Connect')assert.equal(await dialog.locator('a').getAttribute('href'),'mailto:izahri495@gmail.com')
   await btn('Replay').waitFor()
   await snap(name)
   await btn('Replay').click();await wait(300)
   await p.keyboard.press('Escape')
   await dialog.waitFor({state:'detached'})
   await entry.waitFor()
   console.log(name,'closed')
 }
 await p.setViewportSize({width:390,height:844})
 await travel('Identity');await btn('Identity ↗').tap();await dialog.waitFor()
 await btn('Games').tap();await snap('mobile')
 await btn('← Back').tap()
 await dialog.waitFor({state:'detached'})
 await btn('Atlas ↗').waitFor()
 for(const world of ['STROKE','SYNTAX']){
   await travel(world)
   await btn('Enter '+world+' ↗').click()
   await p.waitForURL('**/'+world.toLowerCase())
   await p.goto(process.env.URL||'http://127.0.0.1:3085')
   await btn('Atlas ↗').waitFor()
 }
 await p.locator('.dock a[href="/lite"]').click()
 await p.waitForURL('**/lite')
 console.log('Both portal destinations and Quick Access passed')
 assert.deepEqual(errors,[])
}finally{await browser.close()}

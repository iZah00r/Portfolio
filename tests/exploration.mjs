import {chromium} from '@playwright/test'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='docs/evidence/exploration/'
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1200,height:780},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,320))})
 await p.addInitScript(()=>localStorage.setItem('origin.seen','1'))
 const url=process.env.URL||'http://127.0.0.1:3073'
 const btn=name=>p.getByRole('button',{name,exact:true})
 const wait=t=>p.waitForTimeout(t)
 const snap=n=>p.screenshot({path:dir+n+'.jpg',quality:93})
 p.setDefaultTimeout(18000)
 await p.goto(url)
 const panel=p.locator('.mind summary')
 await panel.waitFor()
 await wait(3200);await snap('orbit')
 await panel.click()
 for(const op of ['Pull','Push','Rotate','Unfold','Fragment','Reconstruct']){
   await btn(op).click();await wait(1250)
   if(op!=='Reconstruct')assert.equal(await btn(op).getAttribute('aria-pressed'),'true')
   if(['Pull','Fragment','Unfold'].includes(op))await snap(op)
 }
 await panel.click()
 await btn('Atlas ↗').click()
 const atlas=p.locator('.atlas-panel')
 await atlas.locator('select').selectOption('Guide')
 await atlas.locator('nav button').filter({hasText:'Identity'}).click()
 await wait(500);await snap('atlas')
 await btn('Follow guide to Identity →').click();await wait(1200)
 await p.locator('.guide-stop').waitFor()
 await p.keyboard.down('w');await wait(1250);await p.keyboard.up('w')
 await snap('guide')
 await p.locator('.guide-stop').click()
 await p.setViewportSize({width:390,height:844});await p.reload()
 await panel.tap();await btn('Unfold').tap();await wait(1500);await snap('mobile')
 await panel.tap()
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.reload()
 await panel.tap();await btn('Fragment').tap();await btn('Reconstruct').tap();await panel.tap()
 await btn('Atlas ↗').tap()
 await atlas.locator('nav button').filter({hasText:'Capabilities'}).tap()
 await btn('Capabilities ↗').waitFor()
 assert.deepEqual(errors,[])
 console.log('All operations, guide, keyboard, touch and reduced arrival passed')
}finally{await b.close()}

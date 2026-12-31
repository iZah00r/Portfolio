import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const url=process.env.URL||'http://127.0.0.1:3085'
const dir='docs/evidence/atelier/forge/'
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1100,height:730}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,230))})
 const wait=t=>p.waitForTimeout(t)
 const shot=name=>p.screenshot({path:dir+name+'.jpg',quality:92})
 await p.goto(url+'/?intro=full')
 await p.locator('.opening').waitFor()
 const start=Date.now()
 for(const [ms,name] of [[660,'command'],[1560,'leap'],[2390,'pulse'],[3190,'launch'],[4680,'flight'],[6310,'network'],[7900,'approach'],[9970,'gates'],[11780,'realities'],[13280,'return'],[14390,'landing']]){
   await wait(Math.max(1,start+9500+ms*18/15.5-Date.now()));await shot(name)
 }
 await p.locator('.opening').waitFor({state:'detached'})
 await wait(1100);await shot('reveal')
 assert.equal(await p.locator('.world-title:visible').count(),2)
 await p.setViewportSize({width:390,height:844})
 await p.reload()
 await p.locator('.opening').waitFor()
 await wait(19700);await shot('mobile')
 await p.getByRole('button',{name:/Skip intro/}).click()
 await p.locator('.world-title').first().waitFor()
 await p.getByRole('button',{name:'Atlas ↗'}).click()
 await p.locator('dialog.atlas-panel[open]').waitFor()
 await p.goto(url)
 await p.locator('.world-title').first().waitFor()
 assert.equal(await p.locator('.opening').count(),0)
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.goto(url+'/?intro=full')
 await p.locator('.world-title').first().waitFor()
 assert.equal(await p.locator('.opening').count(),0)
 assert.deepEqual(errors,[])
 console.log('Playback, both titles, mobile replay, mid-forge skip, Atlas, return and reduced motion passed')
}finally{await b.close()}

import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const url=process.env.URL||'http://127.0.0.1:3065'
const dir='docs/evidence/zero/'
mkdirSync(dir,{recursive:true})
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1080,height:700}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack?.slice(0,250))})
 const shot=name=>p.screenshot({path:dir+name+'.jpg',quality:92})
 await p.goto(url,{waitUntil:'domcontentloaded'})
 await p.locator('.zero-loader').first().waitFor()
 await shot('loader')
 await p.locator('.opening').waitFor()
 const start=Date.now()
 for(const [ms,name] of [[680,'matter'],[3180,'drawing'],[4380,'frames'],[5580,'awake'],[7470,'twelve'],[8550,'twenty'],[11500,'world']]){
   await p.waitForTimeout(Math.max(1,start+ms-Date.now()));await shot(name)
 }
 await p.locator('.opening').waitFor({state:'detached'})
 await p.locator('.world-title').first().waitFor()
 await shot('complete')
 await p.reload()
 await p.locator('.world-title').first().waitFor()
 assert.equal(await p.locator('.opening').count(),0)
 await p.setViewportSize({width:390,height:844})
 await p.goto(url+'/?intro=full')
 await p.locator('.opening').waitFor()
 await p.waitForTimeout(4600)
 await shot('mobile')
 await p.getByRole('button',{name:/Skip intro/}).click()
 await p.locator('.world-title').first().waitFor()
 await p.getByRole('button',{name:'Atlas ↗'}).click()
 await p.locator('dialog.atlas-panel[open]').waitFor()
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.goto(url+'/?intro=full&reduce=1')
 await p.locator('.world-title').first().waitFor()
 assert.equal(await p.locator('.opening').count(),0)
 const fallback=await b.newPage()
 await fallback.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(kind,...args){return kind==='webgl2'?null:original.call(this,kind,...args)}
 })
 await fallback.goto(url)
 await fallback.getByText(/WebGL unavailable/).waitFor()
 assert.equal(await fallback.locator('.zero-loader').count(),0)
 assert.deepEqual(errors,[])
 console.log('Opening, return, replay, mobile skip to Atlas and reduced motion passed')
}finally{await b.close()}

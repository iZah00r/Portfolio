import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('node_modules/.cache',{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
const url=process.env.URL||'http://127.0.0.1:3044'
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:940,height:640}})
 page.setDefaultTimeout(16000)
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const shot=async name=>page.screenshot({path:'node_modules/.cache/construct-'+name+'.jpg'})
 const delay=ms=>page.waitForTimeout(ms)
 await page.addInitScript(()=>{window.inkPasses=0;new MutationObserver(rs=>{for(const r of rs)if(r.target.style?.mask)window.inkPasses++}).observe(document,{subtree:true,attributes:true,attributeFilter:['style']})})
 await page.goto(url)
 await page.locator('.opening').waitFor()
 const start=Date.now()
 for(const t of [1200,6700,7200,8750]){
   await delay(Math.max(0,start+t-Date.now()))
   await shot(t)
 }
 const clean=async()=>page.waitForFunction(()=>![...document.querySelectorAll('.mast a,.dock button,.gate:not([hidden]),.identity h1,dialog[open] button')].some(e=>e.style.mask||e.style.opacity==='0'))
 await clean()
 assert.ok(await page.evaluate(()=>window.inkPasses)>0)
 await page.getByRole('button',{name:'Settings',exact:true}).click()
 await delay(200);await shot('settings')
 await page.keyboard.press('Escape')
 for(const world of ['stroke','syntax']){
   await page.goto(url+'/'+world+'?demo=1')
   await page.locator('.expanding').waitFor()
   await delay(980);await shot(world)
   await page.locator('.gate:visible').first().waitFor()
   await delay(1700);await clean()
   assert.ok(await page.locator('.gate:visible').count()>2)
   assert.ok(await page.evaluate(()=>window.inkPasses)>0)
   await shot(world+'-done')
   await page.setViewportSize({width:390,height:844})
 }
 await page.goto(url+'/work')
 await delay(280);await shot('work')
 await page.mouse.wheel(0,500)
 await delay(200)
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.locator('[data-ink-layer]').waitFor({state:'detached'})
 await clean()
 assert.deepEqual(errors,[])
 console.log('Construction checks passed')
}finally{await browser.close()}

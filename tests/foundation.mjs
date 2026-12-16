import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const base=process.env.URL||'http://127.0.0.1:3014'
const dir='docs/evidence/03'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 const button=name=>page.getByRole('button',{name})
 const results={}
 for(const path of ['/','/work','/work/layout-study','/contact','/experience','/lab','/skills','/services','/resume','/lite','/stroke','/syntax','/archive','/about']){
  const response=await page.request.get(base+path)
  assert.equal(response.status(),200,path)
  assert.match(await response.text(),/<h1[ >]/)
 }
 for(const path of ['/unknown','/work/unknown','/showcase']){
  const response=await page.request.get(base+path)
  assert.ok(response.status()===404||(await response.text()).includes('Page unavailable'))
 }
 await page.addInitScript(()=>{
   window.metrics={cls:0,lcp:0,events:[]}
   for(const type of ['largest-contentful-paint','layout-shift','event']){
    new PerformanceObserver(list=>{for(const e of list.getEntries()){
     if(type==='layout-shift'&&!e.hadRecentInput)window.metrics.cls+=e.value
     if(type==='largest-contentful-paint')window.metrics.lcp=e.startTime
     if(type==='event'&&e.interactionId)window.metrics.events.push(e.duration)
    }}).observe({type,buffered:true,durationThreshold:16})
   }
 })
 await page.goto(base)
 await page.evaluate(()=>document.fonts.ready)
 await page.waitForTimeout(700)
 await page.keyboard.press('Tab')
 assert.equal(await page.locator(':focus').textContent(),'Skip to content')
 await page.keyboard.press('Enter')
 await page.locator('#content').evaluate(el=>el.blur())
 await page.evaluate(()=>scrollTo(0,0))
 await page.screenshot({path:dir+'/origin.png',fullPage:true})
 const js=()=>page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js')).reduce((a,r)=>a+r.encodedBodySize,0))
 const before=await js()
 assert.equal(await page.locator('canvas').count(),0)
 await button('Settings').click()
 await page.getByLabel('Navigation').selectOption('Explore')
 await page.keyboard.press('Escape')
 assert.equal(await page.locator(':focus').getAttribute('aria-label'),'Settings')
 await button(/Launch Spatial/).click()
 await page.getByRole('status').filter({hasText:'Idle'}).waitFor()
 results.criticalJS=before
 results.afterLaunchExtraJS=await js()-before
 await page.locator('canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
 await page.getByText('Graphics connection lost').waitFor()
 await button('Retry scene').click()
 await page.getByRole('status').filter({hasText:'Idle'}).waitFor()
 await button('Close study').click()
 results.lab=await page.evaluate(()=>window.metrics)
 await page.goto(base+'/lite')
 await button(/Use lightweight/).click()
 await page.goto(base)
 await button('Settings').click()
 assert.equal(await page.getByLabel('Navigation').inputValue(),'Explore')
 assert.equal(await page.getByLabel('lightweight').inputValue(),'On')
 await page.keyboard.press('Escape')
 assert.equal(await button(/Launch Spatial/).count(),0)
 for(const width of [320,768,1440,1920]){
  await page.setViewportSize({width,height:900})
  for(const path of ['/','/syntax','/lite','/work/layout-study']){
   await page.goto(base+path)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+path)
   if(width===320&&path==='/')await page.screenshot({path:dir+'/mobile.png',fullPage:true})
   if(width===768&&path==='/syntax')await page.screenshot({path:dir+'/tablet.png',fullPage:true})
  }
 }
 const n=await browser.newPage({javaScriptEnabled:false})
 await n.goto(base+'/work/layout-study')
 assert.ok(await n.getByRole('heading',{name:'Reading layout'}).isVisible())
 writeFileSync(dir+'/measurements.json',JSON.stringify(results,null,2))
 console.log(results)
}finally{await browser.close()}

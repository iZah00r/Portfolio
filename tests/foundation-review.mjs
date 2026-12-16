import {chromium} from '@playwright/test'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=process.env.URL||'http://127.0.0.1:3014'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'})
 await page.goto('http://127.0.0.1:3013/showcase')
 await page.getByRole('heading',{name:'Component review'}).waitFor()
 await page.goto(base)
 await page.getByRole('link',{name:'Selected work ↗',exact:true}).click()
 await page.getByRole('link',{name:/Case study preview/}).click()
 await page.waitForURL('**/work/layout-study')
 await page.goBack()
 await page.waitForURL('**/work')
 assert.equal(new URL(page.url()).pathname,'/work')
 await page.goto(base)
 await page.getByRole('button',{name:/Launch Spatial/}).click()
 await page.getByRole('button',{name:'Visit Cube'}).click()
 await page.waitForTimeout(400)
 assert.equal((await page.getByRole('status').innerText()).toLowerCase(),'idle')
 const frame=await page.evaluate(()=>new Promise(resolve=>{
  const data=[],bins=Array(10).fill(0)
  let last,start
  function step(now){start??=now;const sec=Math.floor((now-start)/1000)
   if(sec>=10){data.sort((a,b)=>a-b);const ordered=[...bins].sort((a,b)=>a-b);resolve({bins,medianFPS:(ordered[4]+ordered[5])/2,p95ms:data[Math.ceil(data.length*.95)-1]});return}
   if(last){data.push(now-last);bins[sec]++}last=now;requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
 }))
 writeFileSync('docs/evidence/03/scene-frame-sample.json',JSON.stringify(frame,null,2))
 const blocked=await browser.newPage()
 await blocked.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:get.call(this,type,...args)}})
 await blocked.goto(base)
 await blocked.getByRole('button',{name:/Launch Spatial/}).click()
 await blocked.getByRole('button',{name:'Retry scene'}).waitFor({timeout:22000})
 await blocked.getByRole('link',{name:'Selected work ↗',exact:true}).click()
 await blocked.getByRole('heading',{name:'Selected work'}).waitFor()
 console.log(frame,'history, reduced motion, showcase and WebGL bypass passed')
}finally{await browser.close()}

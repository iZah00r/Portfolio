import {chromium} from '@playwright/test'
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base=process.env.URL||'http://127.0.0.1:3031'
for(const zoom of [2,4]){
 const dir=mkdtempSync('node_modules/.cache/zoom')
 mkdirSync(dir+'/Default')
 writeFileSync(dir+'/Default/Preferences',JSON.stringify({partition:{default_zoom_level:{x:Math.log(zoom)/Math.log(1.2)}}}))
 const ctx=await chromium.launchPersistentContext(dir,{channel:'chrome',viewport:null,args:['--window-size=1302,1000'],reducedMotion:'reduce'})
 try{
  const p=ctx.pages()[0]
  for(const route of ['/','/lite','/stroke?demo=1','/work?demo=1','/syntax?demo=1']){
   await p.goto(base+route)
   const spatial=route==='/'||route.includes('stroke')||route.includes('syntax')
   if(spatial)await p.waitForFunction(()=>!!document.querySelector('.origin:not([data-state="Loading"])'))
   await p.waitForTimeout(500)
   const r=await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,document.documentElement.scrollWidth])
   console.log(route,r)
   assert.equal(r[2],zoom)
   assert.ok(r[3]<=r[0]+1)
   if(spatial){
    await p.locator('.dock button').first().click({timeout:3000})
    await p.keyboard.press('Escape')
    await p.locator('.dock a').click({timeout:3000})
    await p.waitForURL('**/lite')
   }
  }
 }finally{await ctx.close()}
}

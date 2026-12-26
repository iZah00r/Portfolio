import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
const url=process.env.URL||'http://127.0.0.1:3050'
const errors=[]
mkdirSync('node_modules/.cache/islands',{recursive:true})
try{
const p=await b.newPage({viewport:{width:1120,height:720},reducedMotion:'reduce'})
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
p.setDefaultTimeout(10000)
const btn=name=>p.getByRole('button',{name,exact:true})
const shot=async name=>{await p.waitForTimeout(650);await p.screenshot({path:'node_modules/.cache/islands/'+name+'.jpg',quality:91})}
for(const world of ['STROKE','SYNTAX']){
 await p.goto(url)
 await p.locator('.origin:not([data-state=Loading])').waitFor()
 await shot('origin')
 await btn('Atlas ↗').click()
 await shot('atlas')
 await p.locator('.atlas-panel nav button').filter({hasText:world}).click()
 await btn('Enter '+world+' ↗').waitFor()
 await shot(world)
 await btn('Enter '+world+' ↗').click()
 await p.waitForURL('**/'+world.toLowerCase())
}
await p.setViewportSize({width:390,height:844})
await p.goto(url)
await p.locator('.origin:not([data-state=Loading])').waitFor()
await shot('mobile')
await p.setViewportSize({width:1040,height:680})
for(let j=2;j<11;j++){
 await btn('Atlas ↗').click()
 const target=p.locator('.atlas-panel nav button').nth(j)
 const name=(await target.innerText()).slice(2)
 await target.click()
 await p.waitForTimeout(410)
 if(j>2)await p.locator('.compass button').filter({hasText:name+' ↗'}).waitFor()
 await shot(j)
}
assert.deepEqual(errors,[])
console.log('Atlas, portal entry and mobile checks passed')
}finally{await b.close()}

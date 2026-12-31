import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('node_modules/.cache',{recursive:true})
const url=process.env.URL||'http://127.0.0.1:3047'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1040,height:680}})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 await p.addInitScript(()=>localStorage.setItem('origin.seen','1'))
 const shot=name=>p.screenshot({path:'node_modules/.cache/pointer-'+name+'.jpg'})
 await p.goto(url)
 const vision=p.getByRole('button',{name:'Vision Mode'})
 await p.locator('.gate:visible').first().waitFor()
 await p.waitForFunction(()=>![...document.querySelectorAll('.dock button,.gate,.identity h1')].some(e=>e.style.mask||e.style.opacity==='0'))
 await p.waitForTimeout(400)
 await p.mouse.move(340,440,{steps:8})
 await p.waitForTimeout(370)
 await shot('follow')
 await p.waitForTimeout(1650)
 await shot('home')
 await vision.hover()
 await p.waitForTimeout(800)
 await shot('hover')
 assert.equal(await vision.getAttribute('aria-pressed'),'false')
 await vision.click()
 assert.equal(await vision.getAttribute('aria-pressed'),'true')
 await p.waitForTimeout(3200)
 await p.locator('.gate').first().hover()
 await p.waitForTimeout(1050);await shot('portal')
 assert.equal(new URL(p.url()).pathname,'/')
 await p.mouse.move(420,420)
 await p.waitForTimeout(420)
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.locator('[data-ink-layer]').waitFor({state:'detached'})
 assert.deepEqual(errors,[])
 console.log('Hover, click, no hover navigation and reduced motion passed')
}finally{await browser.close()}

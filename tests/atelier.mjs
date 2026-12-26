import {chromium} from '@playwright/test'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='docs/evidence/atelier/'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1366,height:810},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,200));console.log(errors.at(-1))}})
 await p.addInitScript(()=>localStorage.setItem('origin.seen','1'))
 await p.goto(process.env.URL||'http://127.0.0.1:3085')
 const btn=name=>p.getByRole('button',{name,exact:true})
 const wait=ms=>p.waitForTimeout(ms)
 const snap=async n=>p.screenshot({path:dir+n+'.jpg',quality:92})
 await wait(9400);await snap('arrival')
 await p.setViewportSize({width:390,height:844})
 await wait(1450);await snap('mobile')
 await p.setViewportSize({width:1366,height:810})
 await p.getByLabel('Camera',{exact:true}).click()
 await btn('Overview').click();await wait(1600);await snap('overview')
 await btn('Reset camera').click()
 await btn('Postcard').click();await wait(1550)
 await p.mouse.move(540,360);await p.mouse.down();await p.mouse.move(733,392,{steps:10});await p.mouse.up()
 await wait(300);await snap('postcard')
 await btn('Exit postcard ×').click()
 const go=async (from,to)=>{
   if(from==='origin'){
     await btn('Atlas ↗').click()
     await p.locator('.atlas-panel nav button').filter({hasText:to.toUpperCase()}).click()
     await btn('Enter '+to.toUpperCase()+' ↗').click()
   }else{
     await btn('Zones').click()
     await btn(to==='origin'?'← Origin':to.toUpperCase()+' →').click()
   }
   {
     await btn('Skip transition →').waitFor()
     await wait(1150);await snap(from+'-'+to)
     if(await btn('Skip transition →').isVisible())await btn('Skip transition →').click()
   }
   await p.waitForURL(u=>u.pathname===(to==='origin'?'/':'/'+to))
   await wait(2700)
   if(to==='origin')await btn('Enter '+from.toUpperCase()+' ↗').waitFor({timeout:7000})
   console.log(from,to,'arrived')
 }
 for(const [from,to] of [['origin','stroke'],['stroke','syntax'],['syntax','origin'],['origin','syntax'],['syntax','stroke'],['stroke','origin']])await go(from,to)
 assert.deepEqual(errors,[])
}finally{await browser.close()}

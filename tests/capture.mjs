import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:process.env.BROWSER||'chrome'})
try{
 const url=process.env.URL||'http://127.0.0.1:3000'
 const p=await b.newPage({viewport:{width:1280,height:800}})
 p.setDefaultTimeout(8000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url)
 const btn=name=>p.getByRole('button',{name,exact:true})
 await p.getByRole('status').filter({hasText:'Idle'}).waitFor()
 await p.waitForTimeout(520)
 const save=name=>p.screenshot({path:'docs/evidence/'+name+'.png'})
 await save('desktop')
 await btn('Wave').click()
 await p.waitForTimeout(650)
 await save('wave')
 await btn('Adjust').click()
 await p.waitForTimeout(770)
 await save('adjust')
 await p.mouse.click(1050,520)
 await p.waitForTimeout(630)
 await save('walk')
 await p.getByRole('status').filter({hasText:'Idle'}).waitFor()
 await btn('Reset view').click()
 await p.waitForTimeout(1600)
 for(const [width,height] of [[320,568],[390,844],[412,892],[768,1024],[844,390],[1024,768],[1440,900],[1920,1080]]){
   await p.setViewportSize({width,height})
   await p.waitForTimeout(440)
   const layout=await p.evaluate(()=>{
     const dock=document.querySelector('.dock').getBoundingClientRect()
     return {scroll:document.documentElement.scrollWidth,visible:document.querySelectorAll('.pin:not([hidden])').length,dock:[dock.left,dock.right]}
   })
   console.log(width,layout)
   assert.equal(layout.scroll,width)
   assert.ok(layout.dock[0]>=0&&layout.dock[1]<=width)
   if(width===412){await btn('Reset view').click();await p.waitForTimeout(500);await save('phone-viewport')}
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}

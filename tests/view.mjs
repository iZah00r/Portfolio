import {chromium} from '@playwright/test'
const b=await chromium.launch({channel:process.env.BROWSER||'chrome'})
try{
 const page=await b.newPage({viewport:{width:1200,height:780}})
 page.on('pageerror',e=>console.log(e.message.slice(0,240)))
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,180))})
 await page.goto(process.env.URL||'http://127.0.0.1:3000')
 await page.waitForTimeout(2200)
 console.log(await page.locator('body').innerText().then(t=>t.slice(0,250)))
 await page.screenshot({path:'test-results/view.png'})
 for (const [width,height] of [[390,844],[320,568],[844,390],[768,1024]]){
   await page.setViewportSize({width,height})
   await page.waitForTimeout(550)
   await page.screenshot({path:'test-results/'+width+'.png'})
 }
}finally{await b.close()}

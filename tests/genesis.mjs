import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const url=process.env.URL||'http://127.0.0.1:3044'
const errors=[]
import {mkdirSync} from 'node:fs'
mkdirSync('node_modules/.cache',{recursive:true})
try{
 for(const width of [1080,390]){
  const p=await browser.newPage({viewport:{width,height:width===390?844:680},hasTouch:width===390})
  p.setDefaultTimeout(20000)
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  const shot=async name=>p.screenshot({path:'node_modules/.cache/genesis-'+width+name+'.jpg',quality:85})
  await p.goto(url)
  await p.locator('.opening').waitFor()
  if(width===390){
    await p.waitForTimeout(3400)
    await p.getByText('Skip intro',{exact:false}).tap()
    await p.locator('.opening').waitFor({state:'detached'})
  }else{
    const start=Date.now()
    for(const t of [1670,3700,5010]){await p.waitForTimeout(Math.max(0,t+start-Date.now()));await shot(t)}
  }
  await p.locator('.gate').first().waitFor()
  await p.waitForTimeout(950);await shot('orbit')
  await p.locator('.gate').first().click()
  await p.locator('[data-state=Walking],[data-state=Turning]').waitFor()
  await p.waitForURL('**/stroke*')
  await p.locator('.gate:visible').first().waitFor()
  await p.waitForTimeout(950);await shot('stroke')
  await p.goto(url+'/syntax?demo=1')
  await p.getByLabel('Visit Engine',{exact:true}).click()
  await p.getByRole('button',{name:'Demo (1)'}).click()
  await p.waitForTimeout(720);await shot('show')
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.evaluate(()=>localStorage.removeItem('origin.seen'))
  await p.goto(url)
  await p.locator('.gate').first().waitFor()
  assert.equal(await p.locator('.opening').count(),0)
  await p.close()
  console.log(width,'complete')
 }
 assert.deepEqual(errors,[])
} finally{await browser.close()}

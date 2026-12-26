import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1100,height:700}})
const errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
const btn=name=>p.getByRole('button',{name,exact:true})
try{
 await p.goto(process.env.URL||'http://127.0.0.1:3050')
 await p.locator('.opening').waitFor()
 await p.waitForTimeout(3500)
 await btn('Skip intro →').click()
 await p.locator('.opening').waitFor({state:'detached'})
 const grid=p.locator('.origin canvas').first()
 await grid.focus()
 await p.keyboard.down('w')
 await p.locator('[data-state=Walking]').waitFor()
 await p.keyboard.up('w')
 await btn('Run').click()
 const fly=async name=>{
   await btn('Atlas ↗').click()
   await p.locator('.atlas-panel nav button').filter({hasText:name}).click()
   await btn('Cancel flight to '+name+' ×').waitFor()
 }
 await fly('Journey')
 await p.waitForTimeout(2400)
 await p.screenshot({path:'node_modules/.cache/islands/flight.jpg'})
 await fly('Credentials')
 await p.waitForTimeout(600)
 await btn('Cancel flight to Credentials ×').click()
 await btn('Jump').waitFor()
 await p.waitForFunction(()=>!document.querySelector('.compass button[disabled]'))
 
 for(const name of ['Identity','Origin Atlas','Identity']){
  await btn('Atlas ↗').click()
  await p.locator('.atlas-panel nav button').filter({hasText:name}).click()
  if(name==='Origin Atlas')await p.waitForTimeout(2200)
  if(name==='Origin Atlas')await p.locator('.compass button').filter({hasText:'Origin Atlas ↗'}).waitFor()
  else await btn(name+' ↗').waitFor()
  await p.waitForTimeout(600)
 }
 assert.deepEqual(errors,[])
 console.log('Opening skip, keyboard, flight diversion, cancellation, landing and revisit passed')
}finally{await b.close()}

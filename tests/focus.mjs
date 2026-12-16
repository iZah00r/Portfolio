import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:process.env.BROWSER||'chrome'})
try{
 const p=await b.newPage({viewport:{width:1280,height:800}})
 p.setDefaultTimeout(9000)
 await p.goto(process.env.URL||'http://127.0.0.1:3000')
 const state=term=>p.getByRole('status').filter({hasText:term}).waitFor()
 await state('Idle')
 const tree=await p.locator('body').ariaSnapshot()
 for(const name of ['Destinations','Controls','Settings','Wave','Adjust','Visit Cube','Visit Pyramid','Visit Sphere','Reset view']){
   assert.ok(tree.includes(name),name)
 }
 for(let i=0;i<12;i++){
   if(await p.evaluate(()=>document.activeElement.tagName==='CANVAS'))break
   await p.keyboard.press('Tab')
 }
 assert.ok(await p.locator('canvas').evaluate(c=>c===document.activeElement))
 await p.keyboard.down('d')
 await state('Walking')
 await p.keyboard.press('Tab')
 await state('Idle')
 await p.keyboard.up('d')
 await p.keyboard.press('ArrowLeft')
 await p.waitForTimeout(200)
 await state('Idle')
 await p.getByRole('button',{name:'Reset view'}).click()
 await p.waitForTimeout(1000)
 await p.getByRole('button',{name:'Run',exact:true}).click()
 await p.mouse.click(300,410)
 await state('Running')
 await p.setViewportSize({width:412,height:892})
 await state('Idle')
 await p.setViewportSize({width:1280,height:800})
 await p.waitForTimeout(1000)
 await p.getByRole('button',{name:'Reset view'}).click()
 await p.waitForTimeout(1000)
 await p.mouse.click(1090,360)
 await state('Running')
 await p.screenshot({path:'docs/evidence/run.png'})
 await p.mouse.click(430,530)
 await p.keyboard.press('Escape')
 await state('Idle')
 console.log('Accessible names, Tab, focus loss, resize and retarget passed')
}finally{await b.close()}

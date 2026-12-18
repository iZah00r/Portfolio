import assert from 'node:assert/strict'
import {chromium} from '@playwright/test'
const browser=await chromium.launch({channel:'chrome'})
const url=process.env.URL||'http://127.0.0.1:3027'
try{
 const p=await browser.newPage({viewport:{width:960,height:640}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(/WebGLProgram|shader error|INVALID_OPERATION/i.test(m.text()))errors.push(m.text())})
 p.setDefaultTimeout(14000)
 const button=name=>p.getByRole('button',{name,exact:true})
 await p.addInitScript(()=>{
   localStorage.setItem('origin.seen','1')
   new MutationObserver(()=>{
     if(document.getElementById('infinite-line'))window.sawLine=true
   }).observe(document,{childList:true,subtree:true})
 })
 await p.goto(url)
 await button('Visit STROKE').click()
 await p.waitForURL(url+'/stroke')
 assert.ok(await p.evaluate(()=>window.sawLine))
 await button('Visit Interface').waitFor()
 await p.locator('#infinite-line').waitFor({state:'detached'})
 console.log('Portal handoff and cleanup')
 for(const [world,zone,action,undo] of [['stroke','Interface','Creator’s Touch','Undo touch'],['syntax','Engine','Engineer’s Command','Disconnect']]){
   await p.goto(url+'/'+world+'?demo=1')
   await button('Visit '+zone).click()
   await button(action).click()
   await p.waitForTimeout(470)
   await button(undo).click()
   await button('Vision Mode').click()
   await button('Demo (1)').click()
   await p.getByRole('dialog').waitFor()
   await p.keyboard.press('Escape')
   await button('← Core').click()
   await p.locator('[data-state=Idle]').waitFor()
   console.log(world,'activation, reversal, Vision and exhibition return')
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.goto(url+'/syntax')
 await button('Visit Engine').click()
 await button('Engineer’s Command').click()
 await p.waitForTimeout(350)
 const canvas=p.locator('canvas')
 assert.deepEqual(await canvas.screenshot(),await canvas.screenshot())
 assert.deepEqual(errors,[])
 console.log('Static reduced motion')
}finally{await browser.close()}

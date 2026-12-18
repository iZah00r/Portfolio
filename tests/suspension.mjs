import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:800,height:600},deviceScaleFactor:2})
 await p.addInitScript(()=>{
  window.draws=0
  const proto=WebGL2RenderingContext.prototype
  const fn=proto.drawElements
  proto.drawElements=function(...args){window.draws++;return fn.apply(this,args)}
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=callback=>raf(t=>{
   if(window.slow)setTimeout(()=>callback(t),40)
   else callback(t)
  })
 })
 await p.goto((process.env.URL||'http://127.0.0.1:3030')+'/stroke')
 await p.waitForFunction(()=>draws>100)
 const dpr=()=>p.evaluate(()=>document.querySelector('canvas').width/innerWidth)
 const start=await dpr()
 await p.evaluate(()=>window.slow=true)
 await p.waitForTimeout(4000)
 const low=await dpr()
 assert.ok(low<start&&low>=.75)
 await p.evaluate(()=>{
  window.slow=false
  Object.defineProperty(document,'hidden',{value:true,configurable:true})
  document.dispatchEvent(new Event('visibilitychange'))
 })
 await p.waitForTimeout(350)
 const suspended=await p.evaluate(()=>draws)
 await p.waitForTimeout(700)
 assert.equal(await p.evaluate(()=>draws),suspended)
 await p.evaluate(()=>{
  delete document.hidden
  document.dispatchEvent(new Event('visibilitychange'))
 })
 await p.waitForFunction(n=>draws>n+100,suspended,{timeout:3000})
 console.log({start,low,suspension:'simulated hidden, stable and resumed'})
}finally{await browser.close()}

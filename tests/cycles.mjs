import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:process.env.BROWSER||'chrome'})
try{
 const p=await b.newPage({viewport:{width:960,height:640}})
 p.setDefaultTimeout(10000)
 const cdp=await p.context().newCDPSession(p)
 await p.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext, seen=new WeakSet()
   window.counts={active:0,draws:0}
   HTMLCanvasElement.prototype.getContext=function(...args){
     const gl=get.apply(this,args)
     if(args[0]==='webgl2'&&gl&&!seen.has(gl)){
       seen.add(gl)
       window.counts.active++
       this.addEventListener('webglcontextlost',()=>window.counts.active--,{once:true})
       const fn=gl.drawElements.bind(gl)
       gl.drawElements=(...a)=>{window.counts.draws++;return fn(...a)}
     }
     return gl
   }
 })
 await p.goto(process.env.URL||'http://127.0.0.1:3000')
 const btn=name=>p.getByRole('button',{name,exact:true})
 const rows=[]
 for(let i=1;i<=20;i++){
   await p.getByRole('status').filter({hasText:'Idle'}).waitFor()
   assert.equal(await p.locator('canvas').count(),1)
   await btn('Settings').click()
   await p.getByLabel('Lightweight view').check()
   await p.keyboard.press('Escape')
   await p.locator('canvas').waitFor({state:'detached'})
   await p.waitForFunction(()=>window.counts.active===0)
   const draws=await p.evaluate(()=>window.counts.draws)
   await p.waitForTimeout(150)
   assert.equal(await p.evaluate(()=>window.counts.draws),draws)
   if(i%5===0){
     await cdp.send('HeapProfiler.collectGarbage')
     const {nodes,jsEventListeners}=await cdp.send('Memory.getDOMCounters')
     const row={cycle:i,nodes,jsEventListeners,...await p.evaluate(()=>window.counts)}
     rows.push(row);console.log(row)
   }
   if(i<20)await btn('Return to 3D').click()
 }
 assert.ok(rows.at(-1).jsEventListeners<=rows[0].jsEventListeners+2)
}finally{await b.close()}

import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:process.env.BROWSER||'chrome'})
try{
 const url=process.env.URL||'http://127.0.0.1:3000'
 const blocked=await b.newPage()
 await blocked.addInitScript(()=>{
  const fn=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:fn.call(this,type,...args)}
 })
 await blocked.goto(url)
 await blocked.getByText('WebGL 2 unavailable').waitFor({timeout:6000})
 assert.equal(await blocked.locator('.fallback p').count(),3)
 await blocked.close()
 const p=await b.newPage()
 p.setDefaultTimeout(8000)
 await p.goto(url)
 const btn=name=>p.getByRole('button',{name,exact:true})
 const ready=()=>p.getByRole('status').filter({hasText:'Idle'}).waitFor()
 await ready()
 if(url.endsWith('3001')){
   await btn('Settings').click()
   await p.getByLabel('Diagnostics').check()
   await p.keyboard.press('Escape')
   await p.getByText(/triangles/).waitFor()
   console.log(await p.locator('#diagnostics').innerText())
 }
 await p.locator('canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
 await p.getByText('Graphics connection lost').waitFor()
 await btn('Retry 3D').click()
 await ready()
 console.log('WebGL unavailable, deliberate loss and retry passed')
}finally{await b.close()}

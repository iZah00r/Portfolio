import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 for(const route of ['/','/stroke','/syntax']){
  const p=await browser.newPage({viewport:{width:1280,height:800}})
  const session=await p.context().newCDPSession(p)
  await session.send('Network.enable')
  await session.send('Network.setCacheDisabled',{cacheDisabled:true})
  let wire=0
  const failed=[]
  session.on('Network.loadingFinished',e=>wire+=e.encodedDataLength)
  p.on('response',r=>{if(!r.ok())failed.push(r.url())})
  await p.goto((process.env.URL||'http://127.0.0.1:3031')+route)
  await p.waitForFunction(()=>!!document.querySelector('canvas')&&!!document.querySelector('.origin:not([data-state="Loading"])'))
  await p.waitForTimeout(route==='/'?9000:3000)
  await p.waitForLoadState('networkidle')
  const totals=await p.evaluate(()=>{
   const bytes={}
   for(const r of [...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]){
    const ext=new URL(r.name).pathname.match(/\.(js|css|woff2|svg|ico|png|webp)$/)?.[1]||'documentOrData'
    bytes[ext]=(bytes[ext]||0)+r.encodedBodySize
   }
   return bytes
  })
  console.log(route,JSON.stringify({wire,totals,failed}))
  assert.deepEqual(failed,[])
  assert.ok(wire>0&&wire<2000000)
  await p.close()
 }
}finally{await browser.close()}

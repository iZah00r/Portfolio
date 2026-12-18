import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:800}})
const results=[]
const save=row=>{
 results.push(row)
 writeFileSync('docs/evidence/'+process.argv[2]+'-resources.json',JSON.stringify(results,null,2))
 console.log(row)
}
const cdp=await p.context().newCDPSession(p)
const wait=n=>p.waitForTimeout(n)
const base=process.env.URL||'http://127.0.0.1:3030'
p.setDefaultTimeout(12000)
await p.addInitScript(()=>{
 const m=window.stats={buffers:0,textures:0,draws:0,active:0,shifts:[]}
 new PerformanceObserver(list=>{
  for(const e of list.getEntries())if(!e.hadRecentInput&&e.value>.001)
   m.shifts.push([e.value,...e.sources.map(s=>s.node?.parentElement?.className+' '+s.node?.nodeName)])
 }).observe({type:'layout-shift',buffered:true})
 const gl=WebGL2RenderingContext.prototype
 const seen=new WeakSet()
 for(const [name,type,delta] of [['createBuffer','buffers',1],['deleteBuffer','buffers',-1],['createTexture','textures',1],['deleteTexture','textures',-1],['drawElements','draws',1]]){
  const fn=gl[name]
  gl[name]=function(...a){
   if(!seen.has(this)){
    seen.add(this)
    m.active++
    this.canvas.addEventListener('webglcontextlost',()=>m.active--,{once:true})
   }
   m[type]+=delta
   return fn.apply(this,a)
  }
 }
})
try{
 for(const world of ['','stroke','syntax']){
  await p.goto(base+'/'+world+'?demo=1')
  await p.waitForFunction(()=>stats.draws>10)
  await wait(1600)
  const shot=async action=>save({world,action,...await p.evaluate(()=>({buffers:stats.buffers,textures:stats.textures,shifts:stats.shifts.splice(0)}))})
  await shot('start')
  for(let i=0;i<10;i++){
   await p.keyboard.press('v')
   await wait(220)
   if(i===1||i===9)await shot('vision '+(i+1))
  }
  if(world){
   const tech=world==='syntax'
   const btn=name=>p.getByRole('button',{name,exact:true})
   await btn(tech?'Visit Simulation':'Visit Interface').click()
   for(let i=0;i<3;i++){
    await btn(tech?'Velocity · Fusion (Demo)':'Demo (1)').click()
    await wait(tech?2800:1950)
    const draws=await p.evaluate(()=>stats.draws)
    await wait(350)
    assert.equal(await p.evaluate(()=>stats.draws),draws)
    await p.keyboard.press('Escape')
    await wait(1200)
    await shot('closed '+(i+1))
   }
  }
 }
 for(let i=1;i<=20;i++){
  if(i>1)await p.locator(['.rows [href="/stroke"]','.rows [href="/syntax"]','.mast a[href="/"]'][i%3]).first().click()
  await p.waitForFunction(()=>stats.active===1&&!!document.querySelector('.origin:not([data-state="Loading"])'))
  await wait(200)
  await p.getByRole('link',{name:/Quick Access/}).click()
  await p.waitForFunction(()=>stats.active===0&&!document.querySelector('canvas'))
  const draws=await p.evaluate(()=>stats.draws)
  await wait(150)
  assert.equal(await p.evaluate(()=>stats.draws),draws)
  if(i%5===0){
   await cdp.send('HeapProfiler.collectGarbage')
   const {nodes,jsEventListeners}=await cdp.send('Memory.getDOMCounters')
   const heap=(await cdp.send('Runtime.getHeapUsage')).usedSize
   save({cycle:i,nodes,jsEventListeners,heap,active:await p.evaluate(()=>stats.active)})
  }
 }
}finally{await b.close()}

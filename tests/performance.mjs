import {chromium} from '@playwright/test'
import {writeFileSync} from 'node:fs'
const base=process.env.URL||'http://127.0.0.1:3030'
const browser=await chromium.launch({channel:'chrome'})
const report={version:browser.version(),runs:[]}
const save=row=>{
 report.runs.push(row)
 writeFileSync('docs/evidence/'+process.argv[2]+'.json',JSON.stringify(report,null,2))
 console.log(JSON.stringify(row))
}
function instrument(){
 const m=window.metrics={events:[],lcp:0,cls:0,frames:[],buffers:0,textures:0,programs:0}
 for(const type of ['largest-contentful-paint','layout-shift','event']){
  new PerformanceObserver(list=>{
   for(const e of list.getEntries()){
    if(type==='event'&&e.interactionId)m.events.push(e.duration)
    if(type==='layout-shift'&&!e.hadRecentInput)m.cls+=e.value
    if(type==='largest-contentful-paint')m.lcp=e.startTime
   }
  }).observe({type,buffered:true,durationThreshold:16})
 }
 const gl=WebGL2RenderingContext.prototype
 for(const [kind,key] of [['Buffer','buffers'],['Texture','textures'],['Program','programs']]){
  for(const op of ['create','delete']){
   const name=op+kind,original=gl[name]
   gl[name]=function(...a){m[key]+=op==='create'?1:-1;return original.apply(this,a)}
  }
 }
 let calls=0,tris=0
 for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
  const original=gl[name]
  gl[name]=function(mode,a,b,...rest){
   calls++
   if(mode===4)tris+=(name.includes('Elements')?a:b)*(name.includes('Instanced')?rest.at(-1):1)/3
   return original.call(this,mode,a,b,...rest)
  }
 }
 function sample(t){
  if(!m.link&&document.querySelector('.dock a')?.getClientRects().length)m.link=Math.round(performance.now())
  if(calls){
   m.first??=Math.round(performance.now())
   if(m.record)m.frames.push([t,calls,tris])
  }
  calls=tris=0
  requestAnimationFrame(sample)
 }
 requestAnimationFrame(sample)
}
try{
 for(const mobile of [false,true]){
  const width=mobile?390:1280,height=mobile?844:800
  for(const world of ['','stroke','syntax']){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile})
   page.setDefaultTimeout(15000)
   await page.addInitScript(instrument)
   const cdp=await page.context().newCDPSession(page)
   await cdp.send('Network.enable')
   const button=name=>page.getByRole('button',{name,exact:true})
   const wait=n=>page.waitForTimeout(Math.max(0,n))
   for(let i=0;i<(!world&&!mobile?6:1);i++){
    await cdp.send('Network.setCacheDisabled',{cacheDisabled:i%2===0})
    const response=await page.goto(base+'/'+world+(world?'?demo=1':''))
    const scripts=[...(await response.text()).matchAll(/<script[^>]+src="([^"]+)"/g)].map(x=>x[1])
    await page.waitForFunction(()=>window.metrics.first)
    await wait(1200)
    save({world,mobile,start:i,...await page.evaluate(scripts=>{
     const m=window.metrics
     const gl=document.querySelector('canvas').getContext('webgl2')
     const gpu=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
     let critical=0,deferred=0
     const seen=new Set()
     for(const r of performance.getEntriesByType('resource')){
      const path=new URL(r.name).pathname
      if(!path.endsWith('.js')||seen.has(path))continue
      seen.add(path)
      if(!r.transferSize)continue
      if(scripts.includes(path))critical+=r.encodedBodySize
      else deferred+=r.encodedBodySize
     }
     return {gpu,critical,deferred,lcp:m.lcp,cls:m.cls,link:m.link,first:m.first}
    },scripts)})
   }
   await wait(10000)
   const duration=mobile?12000:60000
   const start=Date.now()
   const at=ms=>wait(start+ms-Date.now())
   await page.evaluate(()=>window.metrics.record=true)
   const click=(x,y)=>page.mouse.click(width*x,height*y)
   await at(2000);await page.keyboard.press('v')
   await at(mobile?4000:10000);await click(.58,.66)
   await at(mobile?6000:20000);await click(.28,.68);await wait(240);await click(.56,.67)
   await at(mobile?8000:30000);await click(.71,.69);await wait(180);await button('Return Z to center').click()
   if(!mobile){
    await at(40000);await page.keyboard.press('v')
    await button(world?'Zones':'Worlds').click()
    await at(42000);await page.keyboard.press('Escape')
    await at(50000);await click(.58,.66)
   }
   await at(duration)
   const summary=()=>page.evaluate(()=>{
    const m=window.metrics,f=m.frames
    const times=f.slice(1).map((r,i)=>r[0]-f[i][0])
    const pct=(a,p)=>a.sort((x,y)=>x-y)[Math.floor(a.length*p)]
    const bins=[]
    for(const [t] of f){
     const i=Math.floor((t-f[0][0])/1000)
     bins[i]=(bins[i]||0)+1
    }
    bins.pop()
    m.frames=[]
    return {fps:pct(Array.from(bins,n=>n||0).filter(Boolean),.5),p95:+pct(times,.95)?.toFixed(1),stalls:times.filter(n=>n>50).length,calls:pct(f.map(r=>r[1]),.5),triangles:pct(f.map(r=>r[2]),.5),buffers:m.buffers,textures:m.textures,programs:m.programs,dpr:document.querySelector('canvas').width/innerWidth,maxEvent:Math.max(0,...m.events),cls:m.cls}
   })
   save({world,mobile,duration,...await summary()})
   if(world&&!mobile){
    const tech=world==='syntax'
    await button('Return Z to center').click()
    await wait(1200)
    await button(tech?'Visit Simulation':'Visit Experiment').click()
    const open=button(tech?'Velocity · Fusion (Demo)':'Experiment')
    await open.waitFor()
    await summary()
    await open.click()
    await wait(2800)
    save({world,feature:tech?'fusion':'lab',...await summary()})
    await wait(600)
    save({world,quietDrawFrames:await page.evaluate(()=>metrics.frames.length)})
    await page.keyboard.press('Escape')
    await wait(1000)
   }
   await page.close()
  }
 }
}finally{await browser.close()}

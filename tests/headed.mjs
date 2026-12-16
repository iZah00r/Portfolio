import {chromium} from '@playwright/test'
import {writeFileSync} from 'node:fs'
const channel=process.env.BROWSER||'chrome'
const b=await chromium.launch({channel,headless:false})
const results=[]
try{
 const url=process.env.URL||'http://127.0.0.1:3000'
 const p=await b.newPage({viewport:{width:1280,height:800}})
 p.setDefaultTimeout(6000)
 const btn=name=>p.getByRole('button',{name,exact:true})
 await p.goto(url)
 await p.getByRole('status').filter({hasText:'Idle'}).waitFor()
 const gpu=await p.evaluate(()=>{
  const gl=document.querySelector('canvas').getContext('webgl2')
  return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 })
 const report={channel,version:b.version(),gpu,viewport:'1280x800',dpr:1,results}
 console.log(report)
 for(let i=1;i<=3;i++){
   await btn('Reset view').click()
   await p.waitForTimeout(10000)
   // Count animation-frame intervals only while the scene is active.
   const start=Date.now()
   const measurement=p.evaluate(()=>new Promise(resolve=>{
     const bins=Array(60).fill(0), pauses=new Set(), frames=[]
     let first,previous,paused=0
     function frame(now){
       first??=now
       const delta=now-(previous??now)
       const sec=Math.floor((now-first)/1000)
       previous=now
       if(document.querySelector('dialog[open]')||document.hidden){
         pauses.add(sec)
         paused+=delta
       }else if(delta>0 && sec<60){
         frames.push(delta)
         bins[sec]++
       }
       if(sec<60)return requestAnimationFrame(frame)
       const valid=bins.filter((_,j)=>!pauses.has(j)).sort((a,b)=>a-b)
       frames.sort((a,b)=>a-b)
       const median=(valid[Math.floor((valid.length-1)/2)]+valid[Math.floor(valid.length/2)])/2
       resolve({medianFPS:median,p95ms:+frames[Math.ceil(frames.length*.95)-1].toFixed(2),
         worstMs:+frames.at(-1).toFixed(2),over50ms:frames.filter(d=>d>50).length,
         pausedMs:Math.round(paused),frames:frames.length,endWidth:document.querySelector('canvas').width,bins})
     }
     requestAnimationFrame(frame)
   }))
   const at=async ms=>p.waitForTimeout(Math.max(0,ms-(Date.now()-start)))
   await at(1500); await btn('Adjust').click()
   await at(10000); await p.mouse.click(790,505)
   await at(20000); await p.mouse.click(1070,450)
   await at(20500); await p.mouse.click(260,530)
   await at(30000); await p.mouse.click(940,410)
   await at(30600); await p.mouse.click(400,485)
   await at(31100); await p.keyboard.press('Escape')
   await at(40000); await btn('Adjust').click()
   await at(40500); await btn('Destinations').click()
   await at(42500); await btn('Close').click()
   await at(50000); await btn('Destinations').click()
   await btn('Go to B').click()
   const run=await measurement
   results.push(run)
   console.log('Run',i,run)
   writeFileSync('docs/evidence/02.1/headed-'+channel+'-frames.json',JSON.stringify(report,null,2)+'\n')
 }
}finally{await b.close()}


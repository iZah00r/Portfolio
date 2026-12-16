import {writeFileSync} from 'node:fs'
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:process.env.BROWSER||'chrome'})
const url=process.env.URL||'http://127.0.0.1:3000'
try{
 let deferred=[]
 const rows=[]
 for(let i=0;i<3;i++){
   const p=await b.newPage({viewport:{width:1280,height:800}})
   const cdp=await p.context().newCDPSession(p)
   await cdp.send('Network.clearBrowserCache')
   await p.addInitScript(()=>{
     function checkShell(){
       if(document.querySelector('nav')?.firstElementChild?.onclick)window.shell=performance.now()
       else requestAnimationFrame(checkShell)
     }
     requestAnimationFrame(checkShell)
     const observer=new MutationObserver(()=>{

       if(!window.controller && document.querySelector('.readout span')?.textContent==='Idle')window.controller=performance.now()
     })
     observer.observe(document,{childList:true,subtree:true,characterData:true})
   })
   for(const warm of [false,true]){
    const response=await p.goto(url)
    const html=await response.text()
    await p.getByRole('status').filter({hasText:'Idle'}).waitFor({timeout:12000})
    const data=await p.evaluate(html=>{
      const gl=document.querySelector('canvas').getContext('webgl2')
      const gpu=gl.getExtension('WEBGL_debug_renderer_info')
      const scripts=performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.js'))
      const core=scripts.filter(r=>html.includes(new URL(r.name).pathname))
      const late=scripts.filter(r=>!core.includes(r))
      const sum=r=>r.reduce((n,s)=>n+s.encodedBodySize,0)
      return {gpu:gpu&&gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL),html:performance.getEntriesByType('navigation')[0].encodedBodySize,core:sum(core),scene:sum(late),shell:Math.round(window.shell),network:scripts.reduce((n,r)=>n+r.transferSize,0),interactive:Math.round(window.controller),dom:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),late:late.map(x=>x.name)}
    },html)
    deferred=data.late
    rows.push({warm,...data}); console.log(warm?'warm':'cold',data.core,data.scene,data.shell,data.interactive,data.network)
   }
   await p.close()
 }
 assert.ok(deferred.length)
 const p=await b.newPage()
 await p.route('**/*.js',r=>deferred.includes(r.request().url())?r.abort():r.continue())
 await p.goto(url)
 await p.locator('.fallback').waitFor({timeout:19000})
 console.log('scene script failure:',await p.locator('.fallback h2').textContent())
 assert.equal(await p.locator('.fallback p').count(),3)
 await p.unrouteAll()
 await p.getByRole('button',{name:'Retry 3D'}).click()
 await p.getByRole('status').filter({hasText:'Idle'}).waitFor({timeout:10000})
 console.log('retry succeeded')
 writeFileSync('docs/evidence/'+(process.env.BROWSER||'chrome')+'-loads.json',JSON.stringify(rows,null,2)+'\n')
}finally{await b.close()}

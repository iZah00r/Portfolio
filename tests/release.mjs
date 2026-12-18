import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const base=process.env.URL||'http://127.0.0.1:3000'
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome'})
const issues=[]
const sections=['','stroke','syntax','work','skills','about','experience','services','resume','archive','lab','contact','lite']
const demos={
 stroke:{Interface:'Forma',Identity:'Monogram',Composition:'Chromatic',Motion:'Kinetic',Play:'Momentum',Experiment:'Infinite Canvas'},
 syntax:{Render:'Nexus',Engine:'CoreAPI',System:'Atlas',Intelligence:'Neural',Simulation:'Velocity',Architecture:'Grid',Lab:'Sandbox'}
}
const slug=title=>'/work/demo-'+title.toLowerCase().replaceAll(' ','-')
const cases=Object.values(demos).flatMap(group=>Object.values(group).map(slug))
const watch=p=>{
 p.setDefaultTimeout(14000)
 p.on('pageerror',e=>issues.push(e.message))
 p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,120))})
 p.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())})
}
try{
 const page=await browser.newPage({javaScriptEnabled:false})
 watch(page)
 const routes=new Set([...sections.map(s=>'/'+s),...cases,'/work/layout-study','/lab?mode=syntax'])
 for(const mode of ['demo','sample'])for(const name of ['work','skills','syntax','stroke'])routes.add('/'+name+'?'+mode+'=1')
 const links=new Set(),ids=new Map(),assets=new Set(),canonicals=[]
 for(const path of routes){
   const res=await page.goto(base+path)
   assert.equal(res.status(),200,path)
   const data=await page.evaluate(()=>({
     title:document.title,heading:document.querySelector('h1')?.textContent,
     description:document.querySelector('meta[name=description]')?.content,
     og:document.querySelector('meta[property="og:title"]')?.content,
     robots:document.querySelector('meta[name=robots]')?.content,
     canonical:document.querySelector('link[rel=canonical]')?.href,
     links:[...document.links].map(a=>a.href),ids:[...document.querySelectorAll('[id]')].map(e=>e.id),
     text:document.body.innerText
   }))
   assert.ok(data.heading&&data.title&&data.description&&data.og,path)
   assert.match(data.robots,/noindex/,path)
   if(data.canonical)canonicals.push(data.canonical)
   if(cases.includes(path))assert.match(data.text,/Demonstration/,path)
   if(path==='/work?demo=1')assert.equal(new Set(data.links.filter(h=>h.includes('/work/demo-'))).size,13)
   if(['/work','/archive','/skills','/syntax','/stroke'].includes(path))assert.ok(!data.links.some(h=>h.includes('/work/demo-')),path)
   if(path==='/contact')assert.ok(data.links.includes('mailto:izahri495@gmail.com'))
   ids.set(path,new Set(data.ids))
   for(const href of data.links){
     links.add(href)
     if(href==='mailto:izahri495@gmail.com')continue
     const u=new URL(href)
     assert.equal(u.origin,base,href)
     assert.ok(!/\.pdf$/i.test(u.pathname))
     if(/\.(svg|png|ico)$/i.test(u.pathname))assets.add(u.pathname)
     else routes.add(u.pathname+u.search)
   }
 }
 for(const href of links){
   const u=new URL(href)
   if(u.hash&&!ids.get(u.pathname+u.search)?.has(decodeURIComponent(u.hash.slice(1))))issues.push('fragment '+href)
 }
 for(const asset of [...assets,'/favicon.ico'])assert.equal((await page.request.get(base+asset)).status(),200)
 const get=async path=>{const res=await page.request.get(base+path);assert.equal(res.status(),200);return res.text()}
 assert.match(await get('/robots.txt'),/Disallow: \//)
 assert.doesNotMatch(await get('/sitemap.xml'),/<loc>/)
 for(const path of ['/unknown','/work/unknown','/showcase']){
   const r=await page.request.get(base+path)
   const body=await r.text()
   assert.ok(r.status()===404||body.includes('Page unavailable'))
   if(path!=='/showcase')assert.ok(body.includes('href="/lite"'))
   console.log(path,r.status())
 }
 console.log({routes:routes.size,links:links.size,canonicals:canonicals.length,issues})
 await page.close()
 const motion=await browser.newPage()
 watch(motion)
 await motion.addInitScript(()=>{
   localStorage.setItem('origin.seen','1')
   localStorage.setItem('stroke.preferences.v1',JSON.stringify({mode:'Explore'}))
 })
 await motion.goto(base)
 await motion.locator('.origin[data-state="Idle"]').waitFor()
 await motion.evaluate(()=>{
   const el=document.querySelector('.origin')
   window.poses=[]
   new MutationObserver(()=>window.poses.push(el.dataset.state)).observe(el,{attributes:true,attributeFilter:['data-state']})
 })
 const state=async name=>{
   await motion.waitForFunction(n=>window.poses.includes(n),name)
   await motion.evaluate(n=>window.poses.splice(0,window.poses.indexOf(n)+1),name)
 }
 await motion.locator('canvas').focus()
 await motion.keyboard.press('v')
 await state('Adjust')
 await motion.keyboard.down('s')
 await state('Walking')
 await motion.keyboard.down('Shift')
 await state('Running')
 await motion.keyboard.up('s')
 await motion.keyboard.up('Shift')
 await state('Idle')
 await motion.keyboard.press('Space')
 await state('Jumping')
 await state('Landing')
 await state('Idle')
 await motion.keyboard.down('ArrowLeft')
 await state('Turning')
 await state('Walking')
 await motion.keyboard.up('ArrowLeft')
 await state('Idle')
 await state('Wave')
 console.log('Explore, glasses adjustment, gesture interruption, walk, run, jump, landing, turn and wave passed')
 await motion.close()
 const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:1280,height:800}})
 watch(p)
 const button=name=>p.getByRole('button',{name,exact:true})
 const dialog=p.getByRole('dialog')
 const seen=new Set()
 for(const [world,projects] of Object.entries(demos)){
   await p.goto(base+'/'+world+'?demo=1')
   for(const [zone,title] of Object.entries(projects)){
     await button('Visit '+zone).click()
     for(const name of zone==='Play'?[title,'Velocity']: [title]){
       const label=name==='Velocity'?'Velocity · Fusion (Demo)':name==='Momentum'?'Momentum (Demo)':'Demo (1)'
       await button(label).click()
       await dialog.getByRole('heading',{name,exact:true}).waitFor()
       await dialog.getByText(/Demonstration ·/).first().waitFor()
       const steps=dialog.locator('.timeline button')
       assert.equal(await steps.count(),3)
       for(const i of [1,2,0]){
         await steps.nth(i).click()
         assert.equal(await steps.nth(i).getAttribute('aria-pressed'),'true')
       }
       const link=dialog.getByRole('link',{name:/Read case study/})
       assert.equal(await link.getAttribute('href'),slug(name))
       await p.keyboard.press('Escape')
       await dialog.waitFor({state:'hidden'})
       seen.add(name)
       console.log(world,zone,name)
     }
     await button('← Core').click()
   }
 }
 assert.equal(seen.size,13)
 await p.goto(base+'/work?demo=1&q='+encodeURIComponent('"<b>literal & text</b>'))
 assert.equal(await p.getByLabel('Search projects').inputValue(),'"<b>literal & text</b>')
 await p.getByText(/No matching projects/).waitFor()
 assert.equal(await p.locator('b',{hasText:'literal & text'}).count(),0)
 assert.deepEqual(issues,[])
 console.log('All 13 demonstrations, both Velocity entries and safe text handling passed')
}finally{await browser.close()}

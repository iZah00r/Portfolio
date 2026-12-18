import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
const base=process.env.URL||'http://127.0.0.1:3031'
const p=await b.newPage({viewport:{width:320,height:640},hasTouch:true,reducedMotion:'reduce'})
p.setDefaultTimeout(8000)
const errors=new Set()
let scans=0
const btn=name=>p.getByRole('button',{name,exact:true})
async function check(label,scan=true){
 await p.waitForTimeout(240)
 const layout=await p.evaluate(()=>{
  const issues=[]
  const root=document.querySelector('dialog[open]')||document.documentElement
  if(root.scrollWidth>root.clientWidth+1)issues.push('overflow '+root.scrollWidth+'/'+root.clientWidth)
  const items=[...root.querySelectorAll('button,a,select,input')].filter(e=>e.checkVisibility()&&e.getClientRects().length&&!e.matches('.skip,.gate'))
  for(const el of items){
   const r=el.getBoundingClientRect()
   const name=el.textContent.trim().slice(0,17)
   if(r.left< -1||r.right>innerWidth+1)issues.push('horizontal '+name)
   if(el.closest('.dock,.studio-tools,.mast,.unfold header')&&r.bottom<innerHeight&&r.top>=0&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push('obscured '+name)
  }
  return issues
 })
 for(const item of layout)errors.add(label+' '+p.viewportSize().width+' '+item)
 if(!scan)return
 scans++
 await p.addScriptTag({path:process.env.AXE||'node_modules/.cache/package/axe.min.js'})
 const violations=await p.evaluate(async()=>{
  const result=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
  return result.violations.map(v=>v.id+' '+v.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+n.any.map(t=>t.data?.contrastRatio||'').join('')).join(' / '))
 })
 for(const violation of violations)errors.add(label+' '+violation)
}
try{
 for(const route of ['','stroke?demo=1','syntax?demo=1','lite','work?demo=1','work/demo-velocity','lab','lab?mode=syntax','about','skills','contact']){
  const spatial=['','stroke?demo=1','syntax?demo=1'].includes(route)
  await p.goto(base+'/'+route)
  if(spatial)await p.waitForFunction(()=>!!document.querySelector('.origin:not([data-state="Loading"])'))
  for(const [width,height] of [[320,640],[375,667],[568,320],[844,390],[768,1024],[1024,768],[1440,900],[1920,1080],[2560,1440]]){
   await p.setViewportSize({width,height})
   await check(route,width===320||width===1440)
  }
  await p.setViewportSize({width:320,height:640})
  if(!spatial)continue
  if(!route){
   await btn('Settings').tap()
   await check('settings')
   await p.keyboard.press('Escape')
   await btn('Worlds').tap()
   await check('worlds')
   continue
  }
  const tech=route.startsWith('syntax')
  for(const zone of tech?['Simulation','Lab','Engine']:['Play','Experiment','Interface']){
   await btn('Zones').tap()
   if(zone==='Play'||zone==='Simulation')await check(zone+' menu')
   await p.getByRole('dialog').getByRole('button',{name:new RegExp(zone+' →')}).tap()
   await btn('← Core').waitFor()
   await check(zone)
   const open=zone==='Play'||zone==='Simulation'?'Velocity · Fusion (Demo)':zone==='Lab'||zone==='Experiment'?'Experiment':'Demo (1)'
   await btn(open).tap()
   await p.getByRole('dialog').waitFor()
   await check(zone+' dialog')
   await p.getByRole('dialog').getByRole('button',{name:'Vision Mode'}).tap()
   await p.setViewportSize({width:568,height:320})
   await check(zone+' landscape')
   await p.keyboard.press('Escape')
   await p.getByRole('dialog').waitFor({state:'hidden'})
   await check(zone+' landscape',false)
   await p.setViewportSize({width:320,height:640})
   await p.waitForTimeout(300)
   if(await btn('← Core').isVisible())await btn('← Core').tap()
   else errors.add('Lost zone '+zone)
  }
 }
}finally{console.log(scans,'scans',errors.size,'issues');console.log([...errors].join('\n'));await b.close()}
assert.equal(errors.size,0)

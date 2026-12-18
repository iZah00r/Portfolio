import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const base=process.env.URL||'http://127.0.0.1:3020'
const errors=[]
try{
 for(const [world,zone,name,mobile] of [['stroke','Interface','Forma',false],['syntax','Engine','CoreAPI',false],['stroke','Composition','Chromatic',true]]){
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'})
  p.on('pageerror',e=>{console.log(e.message.slice(0,250));errors.push(e.message)})
  p.setDefaultTimeout(14000)
  const button=name=>p.getByRole('button',{name,exact:true})
  await p.goto(base+'/'+world+'?demo=1')
  await button('Visit '+zone).click()
  const open=button('Demo (1)')
  await open.click()
  const dialog=p.getByRole('dialog')
  await dialog.getByRole('heading',{name,exact:true}).waitFor()
  await p.waitForTimeout(mobile?600:1850)
  const stages=dialog.locator('.timeline button')
  for(const i of [2,0,1]){
    await stages.nth(i).click()
    assert.equal(await stages.nth(i).getAttribute('aria-pressed'),'true')
  }
  await p.waitForTimeout(350)
  await p.screenshot({path:'docs/evidence/083/'+name+'.png'})
  assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth))
  await p.keyboard.press('Escape')
  await dialog.waitFor({state:'hidden'})
  await open.click()
  await dialog.getByRole('button',{name:'Zones'}).click()
  await p.getByRole('dialog',{name:'Choose a zone'}).waitFor()
  await p.keyboard.press('Escape')
  await open.click()
  await button('Close projects ×').click()
  await dialog.waitFor({state:'hidden'})
  await button('Open '+zone+' projects').click()
  await dialog.getByRole('link',{name:'Read case study ↗'}).click()
  await p.waitForURL(base+'/work/demo-'+name.toLowerCase())
  await p.waitForTimeout(650)
  assert.match(await p.locator('meta[name=robots]').first().getAttribute('content'),/noindex/)
  await p.getByText('Conceptual process').waitFor()
  console.log(name,'passed')
  await p.close()
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

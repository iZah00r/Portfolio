import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const errors=[]
try{
 for(const mobile of [false,true]){
  const world=mobile?'stroke':'syntax'
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},reducedMotion:mobile?'reduce':'no-preference'})
  page.setDefaultTimeout(16000)
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,160))})
  const button=name=>page.getByRole('button',{name,exact:true})
  await page.goto((process.env.URL||'http://127.0.0.1:3027')+'/'+world+'?demo=1')
  await button('Visit '+(mobile?'Play':'Simulation')).click()
  const open=button('Velocity · Fusion (Demo)')
  await open.click()
  const dialog=page.getByRole('dialog')
  await dialog.getByRole('heading',{name:'Velocity'}).waitFor()
  await page.waitForTimeout(mobile?500:2600)
  if(process.env.SHOTS)await page.screenshot({path:'node_modules/.cache/fusion-check/'+world+'.png'})
  for(const view of ['Creative','Technical','Creative']){
    await button(view).click()
    assert.equal(await button(view).getAttribute('aria-current'),'true')
    assert.equal(await dialog.locator('a').first().getAttribute('href'),'/work/demo-velocity')
    await dialog.locator(view==='Creative'?'.palette':'.flow').waitFor()
    await dialog.locator('.timeline button').last().click()
    assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth))
    await page.waitForTimeout(mobile?100:900)
  }
  const vision=dialog.locator('header button').first()
  const before=await vision.getAttribute('aria-pressed')
  await vision.click()
  assert.notEqual(await vision.getAttribute('aria-pressed'),before)
  await vision.click()
  await page.keyboard.press('Escape')
  await dialog.waitFor({state:'hidden'})
  await open.waitFor()
  if(mobile)await button('Momentum (Demo)').waitFor()
  await page.close()
  console.log(world,'OK')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}

import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {readFileSync, writeFileSync} from 'node:fs'

const browser=await chromium.launch({channel:'chrome'})
try{
  const p=await browser.newPage({viewport:{width:1280,height:800}})
  await p.goto('http://127.0.0.1:3000')
  const state=p.getByRole('status')
  await state.filter({hasText:'Idle'}).waitFor()
  await p.mouse.click(1120,475)
  await state.filter({hasText:'Walking'}).waitFor()
  await p.emulateMedia({reducedMotion:'reduce'})
  await state.filter({hasText:'Idle'}).waitFor()
  assert.ok(await p.getByRole('button',{name:'Run',exact:true}).isDisabled())
  await p.waitForTimeout(300)
  const crop={x:370,y:160,width:540,height:440}
  const a=await p.screenshot({clip:crop})
  await p.waitForTimeout(350)
  assert.deepEqual(await p.screenshot({clip:crop}),a)
  // Exercise the exact phone sampler against synthetic 60 Hz data for both durations.
  const source=readFileSync('docs/evidence/02.1/mobile-sampler.js','utf8')
  const factory=new Function('requestAnimationFrame','document',source+';return spatialSample')
  for(const seconds of [60,300]){
    let tick=0
    const sample=factory(cb=>queueMicrotask(()=>cb(1000*(tick++)/60)),{hidden:false,querySelector:()=>null})
    const r=await sample(seconds)
    assert.equal(r.minutes.length,seconds/60)
    assert.ok(Math.abs(r.total.medianFPS-60)<=1)
    assert.ok(Math.abs(r.total.p95ms-1000/60)<.01)
  }
  console.log('Live preference change during walking, still image after settling and both synthetic sampler durations passed')
  // Local browser playback verifies the saved recording decodes and advances.
  const data=readFileSync('docs/evidence/02.1/movement.webm').toString('base64')
  const replay=await p.evaluate(async data=>{
    const v=document.createElement('video')
    v.muted=true
    v.src='data:video/webm;base64,'+data
    await v.play()
    await new Promise((resolve,reject)=>{v.onended=resolve;v.onerror=reject})
    return {width:v.videoWidth,height:v.videoHeight,seconds:v.currentTime,decodedFrames:v.getVideoPlaybackQuality().totalVideoFrames}
  },data)
  assert.ok(replay.seconds>=6&&replay.decodedFrames>90)
  writeFileSync('docs/evidence/02.1/video-playback.json',JSON.stringify(replay,null,2)+'\n')
}finally{await browser.close()}

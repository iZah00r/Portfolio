import {test,expect} from 'vitest'
import {chromium} from '@playwright/test'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {ProjectMedia} from '../foundation/projects'
import {findProject,type Project} from '../foundation/catalog'

// A silent, in-memory test pattern, never served as portfolio content.
test('native video controls decode, pause and resume a captioned test pattern',async()=>{
 const project:Project={...findProject('layout-study')!,media:[{
   kind:'video',src:'/pattern.webm',alt:'Test only · moving stripe',rights:'Test only',captions:'/pattern.vtt'
 }]}
 const html=renderToStaticMarkup(createElement(ProjectMedia,{project}))
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:320,height:640}})
  const bytes=await page.evaluate(async()=>{
    const canvas=document.createElement('canvas')
    canvas.width=240;canvas.height=144
    const ctx=canvas.getContext('2d')!
    const stream=canvas.captureStream(15)
    const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8'})
    const chunks:Blob[]=[]
    recorder.ondataavailable=e=>chunks.push(e.data)
    const stopped=new Promise<void>(resolve=>{recorder.onstop=()=>resolve()})
    recorder.start()
    for(let x=0;x<220;x+=6){
      ctx.fillStyle='#18181b';ctx.fillRect(0,0,240,144)
      ctx.fillStyle='#fff';ctx.fillText('TEST ONLY',10,20)
      ctx.fillRect(x,40,12,52)
      await new Promise(resolve=>setTimeout(resolve,66))
    }
    recorder.stop();await stopped
    stream.getTracks().forEach(track=>track.stop())
    return [...new Uint8Array(await new Blob(chunks).arrayBuffer())]
  })
  await page.route('http://media.test/**',route=>{
    const url=route.request().url()
    if(url.endsWith('webm'))return route.fulfill({contentType:'video/webm',body:Buffer.from(bytes)})
    if(url.endsWith('vtt'))return route.fulfill({contentType:'text/vtt',body:'WEBVTT\n\n00:00.000 --> 00:02.300\nTest only: white stripe moves right.\n'})
    return route.fulfill({contentType:'text/html',body:'<meta charset="utf-8">'+html})
  })
  await page.goto('http://media.test/')
  const video=page.getByLabel('Test only · moving stripe')
  expect(await video.evaluate(v=>v instanceof HTMLVideoElement&&v.controls&&v.paused&&v.playsInline)).toBe(true)
  await video.focus()
  await page.keyboard.press('Space')
  await page.waitForFunction(()=>document.querySelector('video')!.currentTime>.25,null,{timeout:5000})
  await page.keyboard.press('Space')
  const result=await page.evaluate(()=>{
    const v=document.querySelector('video')!
    return [v.paused,v.videoWidth,v.textTracks[0].activeCues?.length,v.getVideoPlaybackQuality().totalVideoFrames>1]
  })
  expect(result).toEqual([true,240,1,true])
  await page.keyboard.press('Space')
  await page.waitForFunction(()=>document.querySelector('video')!.ended,null,{timeout:5000})
 }finally{await browser.close()}
},20000)

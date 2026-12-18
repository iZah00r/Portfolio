import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import {resolve} from 'node:path'
import {setTimeout as wait} from 'node:timers/promises'
const dir=resolve(mkdtempSync('node_modules/.cache/tabs'))
const child=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--remote-debugging-pipe','--user-data-dir='+dir,'--disable-backgrounding-occluded-windows','--disable-features=CalculateNativeWinOcclusion','--no-first-run','--no-default-browser-check','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']})
let buf='',id=0
const replies=new Map()
child.stdio[4].on('data',data=>{
 buf+=data
 while(buf.includes('\0')){
  const j=buf.indexOf('\0'),m=JSON.parse(buf.slice(0,j))
  buf=buf.slice(j+1)
  if(replies.has(m.id))replies.get(m.id)(m.result)
 }
})
function send(method,params={},sessionId){
 return new Promise(r=>{
  replies.set(++id,r)
  child.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')
 })
}
try{
 await send('Browser.getVersion')
 await wait(1300)
 const {targetId} = await send('Target.createTarget',{url:(process.env.URL||'http://127.0.0.1:3032')+'/stroke'})
 const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true})
 const run=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true},sessionId)).result.value
 await send('Target.activateTarget',{targetId})
 await wait(3000)
 console.log(await run('document.title+" "+!!document.querySelector("canvas")'))
 console.log(await run(`window.changes=[];document.addEventListener('visibilitychange',()=>changes.push(document.visibilityState));window.count=0;const proto=WebGL2RenderingContext.prototype;const fn=proto.drawElements;proto.drawElements=function(...a){count++;return fn.apply(this,a)};document.visibilityState`))
 await wait(500)
 console.log(await run('count'))
 const other=await send('Target.createTarget',{url:'about:blank',background:false})
 await send('Target.activateTarget',{targetId:other.targetId})
 await wait(850)
 const n=await run('count')
 await wait(1000)
 const n2=await run('count')
 await send('Target.activateTarget',{targetId})
 await wait(850)
 const restored=await run('count'),events=await run('changes')
 console.log({n,n2,restored,events})
 assert.deepEqual(events,['hidden','visible'])
 assert.ok(n>0&&n===n2&&restored>n2)
}finally{await send('Browser.close')}

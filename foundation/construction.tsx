'use client'
import {sonic} from './sound'
import {useEffect} from 'react'
import {usePathname} from 'next/navigation'
import {useSettings} from './settings'

// Each slot has exactly one visible owner, either the scene or the interface.
export const pace=.55
export const genesisDuration=7.24,forgeDuration=18
export function buildTime(start:number|null,zoned:boolean){
  if(start===null)return 9
  const elapsed=Math.max(0,(performance.now()-start)/1000)
  if(zoned)return elapsed*pace
  return elapsed<genesisDuration?elapsed*3/genesisDuration:3+(elapsed-genesisDuration)*4.5/forgeDuration
}
export const visitor={x:0,y:0,moved:-Infinity,changed:-Infinity,click:-Infinity,target:null as Element|null,serial:0}
export const instruments=Array.from({length:12},(_,id)=>({id,x:0,y:0,busy:false,working:false}))
export const bridge={frame:undefined as undefined|((start:boolean,free:number)=>void),scene:false,wake:undefined as undefined|(()=>void)}
const clamp=(x:number)=>Math.max(0,Math.min(1,x))
const smooth=(x:number)=>clamp(x)**2*(3-2*clamp(x))
const completed=new WeakMap<Element,string>()
const selector='h1,h2,h3,h4,p,li,dt,dd,summary,button,a,label,small,output,pre,code,blockquote,figcaption,th,td,.location,.hint,.eyebrow,.notice,[role="status"],.palette,.flow,.unfold-copy,.lab-view,.lab-controls,figure,article,img,video,svg,span,strong,dialog[open],input,select,textarea'
const exclude='.zero-loader,.bypass,.skip,.source-art,.origin-pending,[hidden],dialog:not([open]),.compiling,svg *,[data-ink-layer]'
type Point={x:number,y:number}
type Task={el:HTMLElement,finish:()=>void,paint:(ctx:CanvasRenderingContext2D,u:number)=>Point,duration:number}
function prepare(el:HTMLElement,panel=false,inspect=false):Task{
  const style=el.style,opacity=style.opacity,mask=style.mask
  const svg=panel?null:el.querySelector('svg')??(el instanceof SVGSVGElement?el:null)
  const shapes=Array.from(svg?.querySelectorAll<SVGGeometryElement>('path,line,circle,ellipse,rect,polygon,polyline')??[])
    .filter(s=>!s.closest('defs,clipPath,mask')&&s.getTotalLength()>0)
  const cs=getComputedStyle(el)
  const box=panel||inspect&&el.matches('.notice,.flow,.palette,.lab-view,figure,img,video,article')||!el.classList.contains("gate")&&el.matches('button,article,dialog,figure,input,select,textarea,img,video,.notice,.lab-view,.unfold-copy')||parseFloat(cs.borderTopWidth)>0
  const radius=parseFloat(cs.borderTopLeftRadius)||0
  const text:Text[]=[]
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  let node
  while(!panel&&(node=walker.nextNode()))if(node.textContent?.trim()&&!node.parentElement?.closest('svg,option,script,style'))text.push(node as Text)
  const chars=text.reduce((n,t)=>n+t.length,0)
  let measured=false
  const rows:{left:number,top:number,right:number,bottom:number,ends:number[]}[]=[]
  function measure(rect:DOMRect){
    const range=new Range()
    for(const t of text){
      if(!el.contains(t))continue
      for(let j=0;j<t.length;){
        const start=j
        j+=(t.data.codePointAt(j)??0)>65535?2:1
        range.setStart(t,start);range.setEnd(t,j)
        const r=range.getBoundingClientRect()
        if(!r.width)continue
        let row=rows.at(-1)
        if(!row||Math.abs(row.top+rect.top-r.top)>r.height*.45||r.left<row.left+rect.left-2){
          row={left:r.left-rect.left,right:0,top:r.top-rect.top,bottom:r.bottom-rect.top,ends:[]}
          rows.push(row)
        }
        row.right=r.right-rect.left;row.ends.push(row.right)
      }
    }
    measured=true
  }
  if(!inspect)style.opacity='0'
  const frame=panel||inspect&&box&&!shapes.length?1:box?.30:0,icon=shapes.length?(inspect?1:chars?.33:1-frame):0
  const duration=inspect?940:(panel?175:Math.min(1200,145+chars*11+Number(box)*105+Number(!!shapes.length)*135))/pace
  return {el,duration,finish(){if(inspect)return;style.opacity=opacity;style.mask=mask},paint(ctx,u){
    const rect=el.getBoundingClientRect()
    const {x,y,width:w,height:h}=rect
    if(!measured)measure(rect)
    if(inspect&&box){
      ctx.save()
      ctx.globalAlpha=.05*Math.sin(Math.PI*u)
      ctx.fillRect(x,y,w,h)
      ctx.restore()
      ctx.strokeRect(x+w-2,y+h-2,4,4)
      ctx.strokeRect(x-2,y+h-2,4,4)
      ctx.strokeRect(x+w-2,y-2,4,4)
    }
    const handle=(a:number,b:number)=>ctx.strokeRect(a-2,b-2,4,4)
    if(box){
      const f=clamp(u/frame)
      const r=Math.min(radius,w/2,h/2)
      const path=new Path2D()
      path.roundRect(x,y,w,h,r)
      const d=2*(w+h-4*r)+2*Math.PI*r
      ctx.save();ctx.lineWidth=1;ctx.setLineDash([Math.max(.01,d*f),d+2]);ctx.stroke(path);ctx.restore()
      handle(x,y)
      if(f<1){
        let left=d*f
        for(let i=0;i<4;i++){
          const a=i*Math.PI/2
          const length=(i%2?h:w)-2*r
          const cx=x+(i===0||i===3?r:w-r),cy=y+(i<2?r:h-r)
          const ex=cx+Math.cos(a)*length,ey=cy+Math.sin(a)*length
          if(left<=length)return {x:cx+r*Math.sin(a)+left*Math.cos(a),y:cy-r*Math.cos(a)+left*Math.sin(a)}
          left-=length
          if(r&&left<r*Math.PI/2)return {x:ex+r*Math.sin(a+left/r),y:ey-r*Math.cos(a+left/r)}
          left-=r*Math.PI/2
        }
      }
      handle(x+w,y+h)
      if(inspect&&!shapes.length)return {x:x+r,y}
      if(panel){style.opacity=opacity;return {x,y}}
    }
    const masks:string[]=[]
    const reveal=(a:number,b:number,c:number,d:number)=>masks.push('linear-gradient(black,black) '+a+'px '+b+'px / '+Math.max(.1,c)+'px '+d+'px no-repeat')
    if(icon&&svg){
      const k=clamp((u-frame)/(inspect?1-frame:icon))*shapes.length
      if(k<shapes.length){
        let tip={x,y}
        for(let j=0;j<=Math.floor(k);j++){
          const s=shapes[j],matrix=s.getScreenCTM()
          if(!matrix)continue
          const length=s.getTotalLength()*clamp(k-j)
          ctx.beginPath()
          const n=Math.min(96,Math.ceil(length/2)+1)
          for(let l=0;l<=n;l++){
            const p=s.getPointAtLength(length*l/n).matrixTransform(matrix)
            if(!l||Math.hypot(p.x-tip.x,p.y-tip.y)>12)ctx.moveTo(p.x,p.y)
            else ctx.lineTo(p.x,p.y)
            tip=p
          }
          ctx.stroke()
        }
        return tip
      }
      const r=svg.getBoundingClientRect()
      reveal(r.x-x-1,r.y-y-1,r.width+2,r.height+2)
    }
    const f=clamp((u-frame-icon)/Math.max(.001,1-frame-icon))
    let tip={x:x+w*f,y:y+h/2}
    if(rows.length){
      let left=Math.ceil(rows.reduce((n,row)=>n+row.ends.length,0)*f)
      for(const row of rows){
        const end=row.ends[Math.min(left,row.ends.length)-1]??row.left
        reveal(row.left-2,row.top-1,end-row.left+2,row.bottom-row.top+2)
        tip={x:x+end,y:y+(row.top+row.bottom)/2}
        left-=row.ends.length
        if(left<=0)break
      }
      const height=Math.min(60,parseFloat(cs.fontSize)||16)
      ctx.fillRect(tip.x,tip.y-height/2,1.6,height)
      if(inspect){
        for(const row of rows){
          const baseline=y+row.bottom-1
          ctx.fillRect(x+row.left,baseline,(baseline>tip.y+height?0:baseline<tip.y?row.right:tip.x-x)-row.left,1)
          if(baseline>tip.y)break
        }
        return tip
      }
    }else{
      reveal(0,0,w*f,h)
      ctx.fillRect(tip.x,y,1,h)
    }
    if(inspect)return tip
    style.mask=masks.join(',')
    style.opacity=opacity
    return tip
  }}
}

function install(){
  const layer=document.createElement('div')
  layer.dataset.inkLayer=''
  layer.setAttribute('aria-hidden','true')
  layer.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483646;background:transparent;border:0;padding:0;width:100%;height:100%;margin:0'
  const canvas=document.createElement('canvas')
  layer.attachShadow({mode:'open'}).append(canvas)
  const ctx=canvas.getContext('2d')!
  document.body.append(layer)
  const slots=instruments.map(tool=>({tool,hover:false,task:null as Task|null,at:0,tip:{x:0,y:0},from:{x:0,y:0}}))
  let handled=-1,cooldown=0,trackingLast=false
  const known=completed
  let queue:Task[]=[],dirty=true,raf=0,opening=false,last=0,skipUntil=0
  function clear(){
    queue.forEach(task=>task.finish());queue=[]
    for(const s of slots){s.task?.finish();s.task=null;s.tool.busy=false}
    ctx.clearRect(0,0,canvas.width,canvas.height)
  }
  function scan(){
    dirty=false
    const dialog=document.querySelector('dialog[open]')
    if(dialog?.matches('.presenter')){clear();return}
    if(dialog&&!layer.matches(':popover-open')){
      layer.popover='manual';layer.showPopover()
    }else if(!dialog&&layer.popover){layer.hidePopover();layer.removeAttribute('popover')}
    const root=dialog??document.body
    const pending=new Set<Element>()
    if(dialog&&!dialog.matches('.unfold')&&!known.has(dialog)){
      known.set(dialog,'panel')
      queue.push(prepare(dialog as HTMLElement,true))
    }
    for(const el of root.querySelectorAll<HTMLElement>(selector)){
      if(el.closest(exclude)||el.closest('svg')&&!(el instanceof SVGSVGElement))continue
      if(el.closest('a,button,label,summary,h1,h2,h3,h4,p,li,pre,small')!==el&&el.parentElement?.closest('a,button,label,summary,h1,h2,h3,h4,p,li,pre,small'))continue
      const panel=el.matches('article,figure,.notice,.lab-view,.palette,.flow,.lab-controls,.unfold-copy')&&!!el.querySelector(selector)
      const key=el.textContent+(el instanceof SVGSVGElement?el.innerHTML:el.getAttribute('src')??'')
      if(known.get(el)===key||el.closest('[data-closing=true]'))continue
      const r=el.getBoundingClientRect()
      const scroller=el.closest('.unfold-copy,dialog')
      if(scroller&&scroller!==el){
        const clip=scroller.getBoundingClientRect()
        if(r.bottom<clip.top||r.top>clip.bottom)continue
      }
      if(!r.width||!r.height||r.bottom<=0||r.top>=innerHeight||r.left>=innerWidth||r.right<=0)continue
      if(el.matches('span,strong,code')&&el.parentElement?.closest('span,strong,code'))continue
      if(el.parentElement?.closest('dialog:not([open])'))continue
      known.set(el,key)
      if(el.matches('.opening .world-title'))continue
      if(el.matches(':focus-visible')||performance.now()<skipUntil&&!dialog)continue
      if(panel){queue.push(prepare(el,true));continue}
      if(el.parentElement&&pending.has(el.parentElement))continue
      pending.add(el)
      if(queue.some(t=>t.el===el)||slots.some(s=>s.task?.el===el))continue
      queue.push(prepare(el))
    }
  }
  const schedule=()=>{
    dirty=true
    if(bridge.scene)bridge.wake?.()
    else if(!raf)raf=requestAnimationFrame(tick)
  }
  function tick(){
    raf=0
    if(!bridge.scene&&document.querySelector('.origin')){if(dirty)scan();return}
    if(document.querySelector('main aside[role=status]')){clear();return}
    if(!bridge.scene)draw(false,6)
    else bridge.wake?.()
  }
  function draw(intro:boolean,free:number){
    if(document.hidden)return
    opening=intro

    last=performance.now()
    if(dirty)scan()
    const el=visitor.target
    const clicked=last-visitor.click<380
    const tracking=!bridge.scene&&last-visitor.moved<1250
    const pending=el instanceof HTMLElement&&!el.closest(".presenter")&&!el.matches(".gate,canvas")&&el.isConnected&&handled!==visitor.serial&&last-visitor.moved<2200
    if(free&&pending&&!queue.length&&(clicked||last-visitor.changed>330&&last-visitor.moved>120&&last>cooldown)){
      const id=el.matches('button,input,select')?1:el.querySelector('svg')?0:el.matches('img,figure,article,video')?5:2
      const available=(s:typeof slots[number])=>!s.task&&!s.tool.working
      const s=available(slots[id])?slots[id]:slots.find(available)
      if(s){
        handled=visitor.serial;cooldown=last+1700
        s.hover=true;s.task=prepare(el,false,true)
        if(clicked)s.task.duration=320
        s.at=last;s.from={x:bridge.scene?s.tool.x:visitor.x+30,y:bridge.scene?s.tool.y:visitor.y+25}
      }
    }
    const finalPass=trackingLast&&!tracking
    trackingLast=tracking
    if(!tracking&&!finalPass&&!slots.some(s=>s.task)&&(!queue.length||!free)){
      if(pending&&free){
        if(bridge.scene)bridge.wake?.()
        else if(!raf)raf=requestAnimationFrame(tick)
      }
      return
    }
    const dpr=Math.min(2,devicePixelRatio)
    if(canvas.width!==Math.round(innerWidth*dpr)||canvas.height!==Math.round(innerHeight*dpr)){
      canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr)
      canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px'
      ctx.scale(dpr,dpr)
    }
    ctx.clearRect(0,0,innerWidth,innerHeight)
    ctx.strokeStyle=ctx.fillStyle=document.querySelector('.engineering')?'#22b4cf':document.querySelector('.design-world')?document.documentElement.dataset.eclipse==='umbra'?'#c095ff':'#6548f5':getComputedStyle(document.body).color
    ctx.lineWidth=1.35
    for(const s of slots){
      const tool=s.tool
      if(s.hover&&(queue.length||tool.working||!free||!s.task?.el.isConnected)){
        s.task=null;s.hover=false;tool.busy=false
      }
      if(!s.task&&tool.id<free&&(!bridge.scene||!tool.working)){
        const task=queue.shift()
        if(task){
          s.hover=false;s.task=task;s.at=last+tool.id*48+(task.el.parentElement?.closest('dialog:not(.unfold),.unfold-copy,figure,article')?285:0)
          s.from={x:bridge.scene?tool.x:innerWidth/2,y:bridge.scene?tool.y:innerHeight/2}
          tool.busy=true
        }
      }
      if(!s.task&&tracking&&tool.id<3){
        const a=tool.id*2.094+.2,delta=last-visitor.moved
        const x=visitor.x+Math.cos(a)*46,y=visitor.y+Math.sin(a)*46
        if(!s.tip.x&&!s.tip.y)s.tip={x:innerWidth/2,y:innerHeight/2}
        const k=.105+.015*tool.id
        s.tip.x+=(x-s.tip.x)*k;s.tip.y+=(y-s.tip.y)*k
        if(Math.hypot(s.tip.x-visitor.x,s.tip.y-visitor.y)>22){
          ctx.save();ctx.translate(s.tip.x,s.tip.y);ctx.scale(1-smooth((delta-690)/560),1-smooth((delta-690)/560))
          ctx.rotate(a-.75);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(3,12);ctx.lineTo(6,6);ctx.lineTo(12,3);ctx.closePath();ctx.fill();ctx.restore()
        }
      }
      if(!s.task)continue
      const task=s.task
      const time=last-s.at
      if(!task.el.isConnected||task.el.closest('[hidden],dialog:not([open])')||time>task.duration+435){
        task.finish();s.task=null;s.hover=false;tool.busy=false;continue
      }
      const r=task.el.getBoundingClientRect()
      if(time<0){tool.busy=false;continue}
      tool.busy=true
      if(time<160){
        const f=smooth(time/160)
        s.tip={x:s.from.x+(r.left-s.from.x)*f,y:s.from.y+(r.top-s.from.y)*f}
      }else if(time<=task.duration+160){
        s.tip=task.paint(ctx,smooth((time-160)/task.duration))
        if(!s.hover)sonic.core?.draw(task.el.matches('p,h1,h2,h3,h4,span,li'))
      }
      else{
        task.finish()
        const f=smooth((time-task.duration-255)/180)
        s.tip.x+=(tool.x-s.tip.x)*f;s.tip.y+=(tool.y-s.tip.y)*f
      }
      const {x,y}=s.tip
      if(Math.hypot(x-visitor.x,y-visitor.y)<19)continue
      if(s.hover&&document.querySelector('.engineering')){
        ctx.fillRect(x-6,y,12,1);ctx.fillRect(x,y-6,1,12);continue
      }
      if(s.hover&&task.el.matches('img,video,figure,article')){
        ctx.strokeRect(x-3,y-3,6,6);continue
      }
      if(s.hover&&document.querySelector('.design-world')){
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+3,y+10);ctx.lineTo(x+10,y+3);ctx.closePath();ctx.stroke();continue
      }
      if(time>160&&time<task.duration+160&&task.el.matches('p,h1,h2,h3,h4,small,span,li,dt,dd'))continue
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+3,y+12);ctx.lineTo(x+6,y+7);ctx.lineTo(x+12,y+6);ctx.closePath();ctx.fill()
    }
    if(bridge.scene)bridge.wake?.()
    else if(!raf)raf=requestAnimationFrame(tick)
  }
  const observer=new MutationObserver(records=>{
    if(records.some(r=>!layer.contains(r.target))){
      for(const record of records){
        if(record.attributeName==='open'){
          clear()
          if(record.target instanceof HTMLDialogElement&&!record.target.open){
            known.delete(record.target)
            for(const child of record.target.querySelectorAll(selector))known.delete(child)
          }
        }
      }
      schedule()
    }
  })
  observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['open','hidden','d','points','src','aria-pressed','height','stroke-dasharray']})
  function interrupt(){
    if(opening)skipUntil=performance.now()+220
    clear();schedule()
  }
  function point(e:PointerEvent){
    if(e.pointerType==='touch'&&e.type!=='pointerdown')return
    const hit=e.target instanceof Element?e.target:null
    const element=hit?.closest('.gate')??hit?.closest('canvas,button,a,summary,select,input,img,video,figure,h1,h2,h3,p,article,label,li,svg')??null
    const target=element?.matches('svg')?element.closest('button,a,figure')??element.parentElement:element
    const now=performance.now()
    visitor.x=e.clientX;visitor.y=e.clientY;visitor.moved=now
    if(e.type==='pointerdown'||target!==visitor.target){
      visitor.target=target;visitor.changed=now;visitor.serial++
      visitor.click=e.type==='pointerdown'?now:-Infinity
    }
    if(bridge.scene)bridge.wake?.()
    else if(!raf)raf=requestAnimationFrame(tick)
  }
  function leave(){visitor.target=null;visitor.moved=-Infinity;visitor.serial++}
  window.addEventListener('pointermove',point,true)
  window.addEventListener('pointerdown',point,true)
  window.addEventListener('blur',leave)
  document.addEventListener('pointerleave',leave)
  bridge.frame=draw
  document.addEventListener('scroll',schedule,true)
  document.addEventListener('focusin',interrupt,true)
  window.addEventListener('resize',interrupt)
  window.addEventListener('pointerdown',interrupt,true)
  window.addEventListener('keydown',interrupt,true)
  document.addEventListener('visibilitychange',interrupt)
  schedule()
  return ()=>{
    leave()
    window.removeEventListener('pointermove',point,true)
    window.removeEventListener('pointerdown',point,true)
    window.removeEventListener('blur',leave)
    document.removeEventListener('pointerleave',leave)
    bridge.frame=undefined
    observer.disconnect();cancelAnimationFrame(raf);clear();layer.remove()
    document.removeEventListener('scroll',schedule,true)
    document.removeEventListener('focusin',interrupt,true)
    window.removeEventListener('resize',interrupt)
    window.removeEventListener('pointerdown',interrupt,true)
    window.removeEventListener('keydown',interrupt,true)
    document.removeEventListener('visibilitychange',interrupt)
  }
}

export function Construction(){
  const {prefs,ready}=useSettings()
  const path=usePathname()
  const enabled=ready&&path!=='/lite'&&prefs.lightweight==='Off'&&prefs.mode!=='Quick Access'
  useEffect(()=>{
    if(!enabled)return
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    let dispose:(()=>void)|undefined
    const sync=()=>{
      dispose?.();dispose=undefined
      if(prefs.motion==='Standard'||prefs.motion==='System'&&!media.matches)dispose=install()
    }
    sync();media.addEventListener('change',sync)
    return ()=>{dispose?.();media.removeEventListener('change',sync)}
  },[enabled,prefs.motion,path])
  return null
}

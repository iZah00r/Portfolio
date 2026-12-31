import {useEffect,useRef,type MutableRefObject} from 'react'

// Monoline paths keep the nib at the actual end of each letter.
const letters=[
 'M55 0H15C-5 0-5 32 15 32H40C60 32 60 64 40 64H0',
 'M0 0H56M28 0V64','M0 64V0H36A17 17 0 0 1 36 34H1M28 34L56 64',
 'M30 0A30 32 0 1 1 29.99 0','M0 0V64M53 0L17 32L53 64',
 'M54 0H0V64H54M0 32H43','M0 78L34 -14',
 'M55 0H15C-5 0-5 32 15 32H40C60 32 60 64 40 64H0',
 'M0 0L28 34L56 0M28 34V64','M0 64V0L55 64V0',
 'M0 0H56M28 0V64','M0 64L29 0L58 64M13 39H45','M0 0L55 64M0 64L55 0'
]
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export function PointZero({epoch,opening,ready=false,still=false}:{epoch:MutableRefObject<number|null>;opening?:number|null;ready?:boolean;still?:boolean}){
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{
   const el=ref.current!
   el.style.visibility=''
   const now=performance.now()
   epoch.current??=now
   const start=Number.isFinite(opening)?opening!:epoch.current
   const paths=Array.from(el.querySelectorAll<SVGPathElement>('[data-glyph]'))
   const lengths=paths.map(p=>p.getTotalLength())
   const nibs=el.querySelectorAll<SVGGElement>('[data-nib]')
   const set=(q:string,v:number)=>el.querySelector<SVGElement>(q)!.style.opacity=String(clamp(v))
   let id=0
   function draw(){
     const t=still?2.15:(performance.now()-start)/1000
     const out=ready?clamp((t-1.93)/.28):0
     el.style.opacity=String(1-out)
     if(out===1){el.style.visibility='hidden';return}
     const arrival=(1-clamp(t/.58))**3
     const split=clamp((t-.88)/.28)
     const team=split*split*(3-2*split)
     set('[data-point]',1-split)
     set('[data-discovery]',clamp((t-.49)*5)*(1-split))
     el.querySelector<SVGGElement>('[data-discovery]')!.setAttribute('transform','scale('+(.25+.75*clamp((t-.49)/.4))+') rotate('+((t-.82)*85)+')')
     set('[data-track]',split)
     paths.forEach((path,i)=>{
       const progress=clamp((t-1.08)*6.4-i%5)
       path.style.strokeDashoffset=String(1-progress)
       path.style.stroke=progress<1?(i<6?'#7658d2':'#168ca5'):'#202124'
       path.style.opacity=String(Number(progress>0))
       path.setAttribute('transform','translate('+((i-6)*72-27)+' -32) translate('+((6-i)*70*out)+' 0) scale('+(1-out)+' 1)')
     })
     nibs.forEach((n,i)=>{
       const index=Math.min(12,5*i+Math.min(4,Math.max(0,Math.floor((t-1.08)*6.4))))
       const pt=paths[index].getPointAtLength(lengths[index]*clamp((t-1.08)*6.4-index%5))
       const x=arrival*1400+team*((index-6)*72-27+pt.x)
       const y=-arrival*820+team*(pt.y-32)+36*clamp((t-1.82)*14)
       n.setAttribute('transform','translate('+x+' '+y+') rotate('+(i-1)*team*14+')')
       n.style.opacity=String((i?team:1)*(1-clamp((t-1.92)*7)))
     })
     if(!still&&t<2.34)id=requestAnimationFrame(draw)
   }
   draw()
   return ()=>cancelAnimationFrame(id)
 },[epoch,opening,ready,still])
 return <div className="zero-loader" ref={ref} role="status" aria-label={ready?'Scene ready':'Loading'}>
 <svg viewBox="-560 -290 1120 580" aria-hidden="true" fill="none">
 <defs><linearGradient id="zero-energy" gradientUnits="userSpaceOnUse" x1="-310" x2="310"><stop stopColor="#7658d2"/><stop offset="1" stopColor="#168ca5"/></linearGradient></defs>
 <g data-discovery="" opacity="0" strokeWidth="1" stroke="#827c92">
 <circle r="152" strokeDasharray="220 16 3 8"/><circle r="96" strokeDasharray="5 5"/>
 <path d="M-270 0H270M0 -210V210M-199 151L199 -151"/>
 <path d="M-210 18Q-192 -182 25 -166Q-151 -139 -210 18" fill="#7658d2"/>
 <path d="M210 -18Q192 182 -25 166Q151 139 210 -18" fill="#24bad0"/>
 </g>
 <circle data-point="" r="8" fill="#202124"/>
 {letters.map((d,i)=><path key={i} data-glyph="" d={d} stroke="#202124" strokeWidth={i===6?7:11} strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset="1"/>)}
 <g data-track="" opacity="0"><rect x="-310" y="122" width="620" height="8" rx="4" stroke="#685f76"/>
 <rect x="-310" y="122" width={ready?620:0} height="8" rx="4" fill="url(#zero-energy)"/>
 <text y="175" textAnchor="middle" letterSpacing="9" fontSize="19" fontFamily="Inter,sans-serif" fill="#202124">{ready?'':'LOADING'}</text></g>
 {[0,1,2].map(i=><g key={i} data-nib="" opacity="0"><path d="M0 0L7 58L19 43L32 65L44 58L30 36L52 35Z" fill="#17171a" stroke="white" strokeWidth="3"/></g>)}
 </svg></div>
}

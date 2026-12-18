// Span the client-side route swap without delaying navigation.
export function carryLine(engineering:boolean,reverse=false){
  document.getElementById('infinite-line')?.remove()
  const line=document.createElement('div')
  line.id='infinite-line'
  line.setAttribute('aria-hidden','true')
  Object.assign(line.style,{
    position:'fixed',left:'0',right:'0',top:'69%',height:'2px',pointerEvents:'none',
    zIndex:'5',background:engineering?'#22d3ee':'#6548f5'
  })
  document.body.append(line)
  const side=engineering?'right':'left'
  const animation=line.animate([
    {transform:'scaleX(0)',transformOrigin:'center',opacity:0},
    {transform:'scaleX(1)',transformOrigin:side,opacity:.7,offset:.38},
    {transform:'scaleX(0)',transformOrigin:'center',opacity:0}
  ],{duration:1250,easing:'ease-in-out',direction:reverse?'reverse':'normal'})
  animation.onfinish=animation.oncancel=()=>line.remove()
}

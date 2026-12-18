import type {Project} from './catalog'

const steps=Array.from({length:12},(_,i)=>i)

export function DemoArt({project}:{project:Project}){
  const dark=project.worlds[0]==='syntax'
  const accent=dark?'#22d3ee':'#6548f5'
  const secondary=dark?'#a78bfa':'#ff5436'
  const paper=dark?'#09090b':'#f8f7f4'
  const ink=dark?'#f4f4f5':'#18181b'
  function shape(){
    switch(project.zones[0]){
      case 'Interface':return <>
        <rect x="120" y="48" width="360" height="204" rx="12" fill="none" stroke={ink}/>
        <path d="M120 92H480M204 92V252" stroke={ink}/>
        {steps.map(i=><path key={i} stroke={accent} strokeWidth="11" d={'M'+(236+19*i)+' 225v-'+(40+(i*23)%84)}/>)}
      </>
      case 'Identity':return <path d="M190 244V56L300 166 410 56V244" stroke={accent} strokeWidth="44" fill="none"/>
      case 'Composition':return <>
        <rect x="148" y="38" width="195" height="222" fill={accent}/>
        <circle cx="362" cy="146" r="102" fill={secondary}/>
        <path d="M142 238L446 52" stroke="#f5cd47" strokeWidth="20"/>
      </>
      case 'Motion':return steps.map(i=><circle key={i} cx={96+i*36} cy={146+68*Math.cos(i*.6)} r={12+i*1.7} fill={accent} opacity={(i+1)/12}/>)
      case 'Play':return <>
        <path d="M80 212H210V158H328V98H510" stroke={accent} strokeWidth="22" fill="none"/>
        <circle cx="267" cy="104" r="24" fill={secondary}/>
      </>
      case 'Experiment':return steps.map(i=><ellipse key={i} rx="121" ry="38" cx="300" cy="150" transform={'rotate('+15*i+' 300 150)'} stroke={accent} fill="none" strokeWidth="2"/>)
      case 'Render':return steps.map(i=><g key={i} transform={'rotate('+30*i+' 300 150)'}><path d="M300 150L300 42" stroke={accent}/><circle cx="300" cy="42" r="10" fill={ink}/></g>)
      case 'Engine':return <>
        <path d="M60 150H540" stroke={accent} strokeDasharray="7 5"/>
        <text x="300" y="125" fill={ink} textAnchor="middle" fontSize="50" fontFamily="Jet">{'{ GET }'}</text>
      </>
      case 'System':return [0,1,2].map(i=><path key={i} d="M128 90L300 34 472 90 300 146Z" transform={'translate(0 '+i*60+')'} stroke={accent} fill={paper} strokeWidth="3"/>)
      case 'Intelligence':return steps.map(i=><path key={i} d={'M102 '+(70+i%4*52)+'L300 '+(43+i%6*42)+'L498 '+(88+i%3*62)} stroke={i%2?accent:secondary} fill="none"/>)
      case 'Simulation':return steps.map(i=><path key={i} d={'M'+(44+i*46)+' 285Q520 176 286 40'} stroke={i%3?ink:accent} fill="none" strokeWidth="2"/>)
      case 'Architecture':return steps.map(i=><rect key={i} x={146+i%4*82} y={42+Math.floor(i/4)*78} width="61" height="61" stroke={accent} fill={i===6?secondary:paper}/>)
      case 'Lab':return steps.map(i=><rect key={i} x={110+i*32} y={245-(i*49%188)} width="19" height={12+i*49%188} fill={i===7?secondary:accent}/>)
    }
  }
  return <svg viewBox="0 0 600 300" role="img" aria-label={project.title+' · '+project.category+' concept illustration'} style={{width:'100%',background:paper}}>
    {shape()}
  </svg>
}

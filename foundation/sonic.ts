import {initial,type Mix} from './sound'
import type {Camera,Vector3} from 'three'
import type {Motion} from '../scene/controller'
import type {Expedition} from '../scene/geography'

const durations={stone:.19,metal:.22,felt:.2,land:.43,glass:.64,key:.12,air:.55,dash:.46,ink:.22,edge:.17,bit:.23,join:.54,split:.82,merge:.76,scan:.57,rise:1.6,fall:1.6,pulse:.9,chime:.95,signal:4}
type Cue=keyof typeof durations
type World='origin'|'stroke'|'syntax'
type Score=World|'fusion'|'mist'|'gather'|'assembly'
const scores={origin:180,stroke:180,syntax:180,fusion:80,mist:24,gather:7.24,assembly:18}
const priority={swarm:1,movement:2,ui:3,build:4,power:5,cinema:6}
type Channel=keyof typeof priority
type Point={x:number,y:number,z:number}
const tone:Record<World,Cue>={origin:'edge',stroke:'ink',syntax:'bit'}
const smooth=(p:AudioParam,value:number,t:number,time=.06)=>p.setTargetAtTime(value,t,time)
function position(p:PannerNode|AudioListener,v:Point,t:number){
 smooth(p.positionX,v.x,t);smooth(p.positionY,v.y,t);smooth(p.positionZ,v.z,t)
}
export class Core{
 private master:GainNode
 private filter:BiquadFilterNode
 private bass:BiquadFilterNode
 private buses:Record<Channel|'music'|'atmosphere',GainNode>
 private tracks=new Map<string,{audio:HTMLAudioElement,volume:GainNode,node:MediaElementAudioSourceNode}>()
 private buffers=new Map<Cue,Promise<AudioBuffer>>()
 private voices=new Map<AudioBufferSourceNode,{rank:number,volume:GainNode,pan?:PannerNode,follow?:Point}>()
 private last=new Map<string,unknown>()
 private pool:GainNode[]=[]
 private timestamps=new Map<string,number>()
 private prefs=initial
 private dark?:boolean
 private enabled=false
 private world:World='origin'
 private score?:Score
 private energy=.1
 private duck=0
 private media=false
 mediaChange=()=>{
  this.media=Array.from(document.querySelectorAll('video,audio')).some(el=>el instanceof HTMLMediaElement&&!el.paused&&!el.muted&&el.volume>0)
  this.balance()
 }
 private low=false
 private timer=0
 private scene?:Motion
 private channelGain=1
 private cinematic=false
 constructor(private ctx:AudioContext){
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-10;limiter.ratio.value=9;limiter.attack.value=.003
  this.master=ctx.createGain();this.master.gain.value=0
  this.master.connect(limiter).connect(ctx.destination)
  this.filter=ctx.createBiquadFilter()
  this.bass=ctx.createBiquadFilter();this.bass.type='lowshelf';this.bass.frequency.value=190
  this.filter.connect(this.bass).connect(this.master)
  const bus=(music=false)=>{const g=ctx.createGain();g.connect(music?this.filter:this.master);return g}
  this.buses={music:bus(true),atmosphere:bus(true),movement:bus(),ui:bus(),power:bus(),swarm:bus(),cinema:bus(),build:bus()}
 }
 configure(on:boolean,p:Mix,dark:boolean){
  const shift=this.enabled&&this.dark!==dark
  this.enabled=on;this.prefs=p;this.dark=dark
  smooth(this.master.gain,on?p.master/100:0,this.ctx.currentTime,.015)
  window.clearTimeout(this.timer)
  if(!on){this.timer=window.setTimeout(()=>this.suspend(),100);return}
  this.mediaChange()
  if(!this.scene&&document.querySelector('.origin[data-state="Loading"]'))this.loading()
  if(shift)this.play(dark?'fall':'rise','power',undefined,.52)
 }
 private balance(){
  const p=this.prefs,t=this.ctx.currentTime,duck=this.media?.1:t<this.duck?.48:this.channelGain
  for(const [id,g] of Object.entries(this.buses)){
   const bg=id==='music'||id==='atmosphere'
   const level=id==='music'||id==='cinema'?p.music:id==='atmosphere'?p.atmosphere:p.effects
   const optional=id==='swarm'&&p.profile==='Focus'?0:this.cinematic&&['movement','swarm'].includes(id)?.36:1
   smooth(g.gain,level/100*(bg?duck:this.media?.18:optional),t)
  }
  smooth(this.filter.frequency,(this.dark?7700:13500)*(p.adaptive?.64+.48*this.energy:1),t,.4)
  smooth(this.bass.gain,(this.dark?1.6:-1)+(p.adaptive?this.energy*2:0),t,.4)
 }
 resume(){
  if(!this.enabled||document.hidden)return
  if(this.ctx.state==='suspended')void this.ctx.resume().catch(()=>{})
  for(const {audio} of this.tracks.values())if(audio.paused&&!audio.ended&&!audio.error)void audio.play().catch(()=>{})
 }
 private suspend(){
  this.tracks.forEach(v=>v.audio.pause())
  if(this.ctx.state==='running')void this.ctx.suspend().catch(()=>{})
  this.voices.forEach((_,v)=>v.stop())
 }
 visible=()=>{if(document.hidden||!this.enabled)this.suspend();else this.resume()}
 private changed(k:string,v:unknown){
  const diff=this.last.has(k)&&this.last.get(k)!==v
  this.last.set(k,v);return diff
 }
 private due(k:string,seconds:number){
  const t=this.ctx.currentTime
  if(t-(this.timestamps.get(k)??-100)<seconds)return false
  this.timestamps.set(k,t);return true
 }
 private buffer(id:Cue){
  let data=this.buffers.get(id)
  if(!data){
   data=fetch('/audio/'+(id==='signal'?'music':'sfx')+'/'+id+'.mp3').then(r=>r.arrayBuffer()).then(b=>this.ctx.decodeAudioData(b))
   this.buffers.set(id,data)
  }
  return data
 }
 play(id:Cue,bus:Channel,point?:Point,gain=.32,rate=1){
  if(!this.enabled||document.hidden||this.ctx.state!=='running'||!this.due(bus+id,.085))return
  const c=this.ctx,t=c.currentTime,rank=priority[bus],scene=this.scene
  if(bus==='power')this.duck=t+.58
  void this.buffer(id).then(buffer=>{
   if(!this.enabled||document.hidden||scene!==this.scene||c.state!=='running'||c.currentTime-t>.26)return
   if(this.voices.size>=(this.low?8:16)){
    const weak=[...this.voices].find(([,v])=>v.rank<rank)
    if(!weak)return
    weak[0].stop();this.voices.delete(weak[0])
   }
   const src=c.createBufferSource(),volume=this.pool.pop()??c.createGain()
   src.buffer=buffer;src.playbackRate.value=rate*(bus==='movement'? .93+.14*Math.random():1)
   volume.gain.value=gain*(.91+Math.random()*.09)
   src.connect(volume)
   const pan=point&&this.prefs.spatial&&bus!=='ui'&&bus!=='cinema'?c.createPanner():undefined
   if(pan&&point){
    pan.refDistance=16;pan.rolloffFactor=.46;pan.panningModel='equalpower'
    pan.positionX.value=point.x;pan.positionY.value=point.y;pan.positionZ.value=point.z
    volume.connect(pan).connect(this.buses[bus])
   }else volume.connect(this.buses[bus])
   this.voices.set(src,{rank,volume,pan,follow:point})
   src.onended=()=>{src.disconnect();volume.disconnect();pan?.disconnect();this.voices.delete(src);if(this.pool.length<16)this.pool.push(volume)}
   src.start()
  }).catch(()=>{})
 }
 private track(path:string,level:number,loop=true,offset=0){
  const audio=new Audio('/audio/'+path+'.mp3'),node=this.ctx.createMediaElementSource(audio),volume=this.ctx.createGain()
  audio.loop=loop;volume.gain.value=0
  node.connect(volume).connect(path.startsWith('atmosphere')?this.buses.atmosphere:this.buses.music)
  this.tracks.set(path,{audio,node,volume})
  if(offset>0)audio.currentTime=offset
  smooth(volume.gain,level,this.ctx.currentTime,.2)
  void audio.play().catch(()=>{})
 }
 private stopTracks(immediate=false){
  for(const {audio,node,volume} of this.tracks.values()){
   const release=()=>{audio.pause();audio.removeAttribute('src');audio.load();node.disconnect();volume.disconnect()}
   if(immediate)release()
   else{smooth(volume.gain,0,this.ctx.currentTime,.055);window.setTimeout(release,310)}
  }
  this.tracks.clear()
 }
 loading(){
  if(!this.scene&&this.enabled&&!this.score){this.score='mist';this.track('music/mist',.34)}
 }
 private arrange(score:Score,offset:number){
  if(score===this.score)return
  if(this.cinematic)for(const [src,v] of this.voices)if(v.rank===6)src.stop()
  this.stopTracks()
  this.cinematic=scores[score]<80
  this.score=score
  this.track('music/'+score,.83,score!=='assembly'&&score!=='gather',offset)
  if(scores[score]>=80){
   this.track('atmosphere/'+this.world,.26)
   this.track('music/'+score+'-motion',0)
  }
 }
 swarm(count:number,working:boolean,state:string,point?:Point){
  if(!this.enabled||!this.scene)return
  if(this.changed('division',count>12))this.play(count>12?'split':'merge','swarm',point,.34)
  if(this.changed('task',state)&&this.scene.speed<.1&&this.due('notify',1.15)){
   const cues:Record<string,Cue>={travelling:'air',returning:'merge',assigned:'key',assisting:'bit',working:tone[this.world],completing:'join'}
   if(cues[state])this.play(cues[state],'swarm',point,.13)
  }
  if(this.changed('working',working)&&!working)this.play('join','build',point,.16)
  if(working&&this.due('pen',this.low?.52:.31))this.play(tone[this.world],'build',point,.17,.85+Math.random()*.3)
 }
 draw(text:boolean){
  if(this.enabled&&this.scene&&this.scene.speed<.1&&this.channelGain===1&&this.due('text',.55))this.play(text?'key':'ink','build',undefined,.11)
 }
 private listen(camera:Camera){
  const l=this.ctx.listener,t=this.ctx.currentTime,e=camera.matrixWorld.elements
  if(!l.forwardX)return
  position(l,camera.position,t)
  smooth(l.forwardX,-e[8],t);smooth(l.forwardY,-e[9],t);smooth(l.forwardZ,-e[10],t)
  smooth(l.upX,e[4],t);smooth(l.upY,e[5],t);smooth(l.upZ,e[6],t)
  this.voices.forEach(({pan,follow})=>{if(pan&&follow)position(pan,follow,t)})
 }
 frame(m:Motion,x:Expedition,camera:Camera,z:Vector3,age:number,vision:boolean,observer:string,display:boolean,fusion:boolean,step:number,portal:boolean,low:boolean,dt:number){
  if(!this.enabled||document.hidden||this.ctx.state!=='running')return
  this.scene=m;this.low=low||innerWidth<760
  const w=this.world=x.framework?'syntax':x.creative?'stroke':'origin'
  const a=x.atlas,fly=x.airborne&&!x.steps.length,reading=display||x.show.active
  const score=age===-2?'mist':age<0?fusion?'fusion':w:x.creative?'assembly':age<7.24?'gather':'assembly'
  this.arrange(score,age<0?0:x.creative?age:age<7.24?age:age-7.24)
  if(age>=0&&!x.creative){
   const beats=[0,1.5,2.84,5.4,5.97,6.42,7.24,9.79,11,13.45,17,19,21.6,23.92]
   const cues:Cue[]=['edge','air','join','glass','pulse','signal','scan','land','bit','join','ink','bit','merge','chime']
   const index=beats.findLastIndex(v=>v<=age)
   if(this.changed('beat',index)||age<.08&&this.due('dot',2))this.play(cues[index],'cinema',undefined,.55)
  }
  const node=x.map.sites[x.active]
  const site=node?{x:node.x,y:x.map.levels[x.active]+1,z:node.y}:z
  if(this.changed('entry',w)||!this.last.has('welcome')&&age===-1){
   this.last.set('welcome',true)
   this.play(w==='stroke'?'ink':w==='syntax'?'bit':'join','build',site,.33)
  }
  if(!reading&&age===-1&&node&&this.prefs.profile!=='Focus'&&this.due('resonator',this.low?18:12)){
   this.play(w==='origin'&&x.active===0?'ink':w==='origin'&&x.active===1?'bit':w==='syntax'?'pulse':w==='stroke'?'chime':'glass','swarm',site,.11,.75)
  }
  if(this.changed('portal',portal))this.play(portal?'scan':'join','power')
  if(this.changed('zone',x.active)&&x.active>=0)this.play('chime','movement',z,.18)
  if(this.changed('vision',vision))this.play(vision?'scan':'glass','power',z,.34,vision?1:.75)
  if(this.changed('observer',observer)&&observer)this.play(observer==='contact'?'glass':observer==='play'?'bit':tone[w],'swarm',z,.2)
  if(this.changed('state',m.state)&&age<0){
   const state:Record<string,Cue>={Adjust:'glass',Jumping:'air',Landing:'land',Turning:'felt',Sitting:'stone',Stopping:'felt',Trace:tone[w]}
   if(state[m.state])this.play(state[m.state],'movement',z,m.state==='Turning'?.13:.36)
  }
  if(this.changed('foot',m.phase>=.5)&&m.speed>.1&&!x.airborne&&m.jumpTime<0&&age<0&&!reading){
   this.play(w==='stroke'?'felt':w==='syntax'?'metal':'stone','movement',z,m.speed>2.15?.43:.3)
  }
  if(this.changed('flight',fly))this.play(fly?'air':'land','power',z,.39)
  if(fly&&this.due('wind',.39))this.play('air','movement',z,.11,.7)
  if(this.changed('climb',x.step)&&x.steps.length)this.play('edge','movement',z,.37,1+x.step%5*.11)
  if(this.changed('steps',!!x.steps.length))this.play(x.steps.length?'bit':'chime','power',z)
  if(this.changed('power',m.power.active)){
   if(m.power.active)this.play(m.power.active.includes('Dash')?'dash':m.power.active==='Line Swing'?'air':'pulse','power',z,.55)
   else this.play('land','movement',z,.37)
  }
  if(this.changed('cascade',x.runtime.cascade>=0)||this.changed('execute',x.runtime.step))this.play('bit','build',site)
  if(this.changed('creative',x.studio.playing)||this.changed('paint',x.studio.color))this.play('ink','build',site)
  if(this.changed('boundary',x.boundary))this.play(x.boundary?'pulse':'join','swarm',z,.24)
  if(this.changed('boost',x.boost)&&fly)this.play('dash','movement',z,.27)
  if(this.changed('flight-turn',Math.abs(x.bank)>.25)&&fly&&this.due('bank',1.5))this.play('air','movement',z,.26)
  if(this.changed('route-preview',x.explore.next)&&x.explore.next>=0)this.play('edge','ui',undefined,.22)
  if(this.changed('bridge',x.bridge.some(b=>b.built>0&&b.built<64)))this.play('join','build',z,.22)
  if(this.changed('tool',x.runtime.action||x.studio.tool||x.explore.action))this.play(tone[w],'power',z)
  if(this.changed('atlas',a.open))this.play(a.open?'scan':'key','ui')
  if(a.open){
   if(this.changed('world',a.world))this.play(['join','ink','bit'][a.world] as Cue,'build',z)
   if(this.changed('stack',a.stack))this.play(a.stack?'split':'merge','build',z)
   if(this.changed('route',a.selected)||this.changed('layer',a.layer))this.play('bit','ui')
  }
  if(this.changed('presentation',reading))this.play(reading?'join':'key','ui')
  if(this.changed('diagram',step)&&display)this.play(tone[w],'build',z)
  const target=reading?.05:a.open?.22:x.forging?1:m.power.active?.9:fly?.7:m.speed>2.15?.52:m.speed>.1?.3:.1
  this.energy+=(target-this.energy)*(1-Math.exp(-dt*(target>this.energy?1.4:.55)))
  if(!this.due('mix',this.low?.1:.05))return
  this.listen(camera)
  this.channelGain=portal?.28:reading?.38:a.open?.68:1
  this.balance()
  const zone=(w==='stroke'?[.65,.55,.4,1.1,1.2,.92]:w==='syntax'?[.72,.92,.58,.81,1.15,.95,1.03]:[.9,.9,.65,.35,.8,.6,.48])[x.active]??.75
  const bed=this.tracks.get('atmosphere/'+w),layer=this.tracks.get('music/'+score+'-motion'),base=this.tracks.get('music/'+score)
  if(bed)smooth(bed.volume.gain,(this.prefs.profile==='Focus'?.07:.26)*zone,this.ctx.currentTime,.45)
  if(layer&&base){
   const d=layer.audio.duration,phase=base.audio.currentTime%d
   if(d>0&&Math.abs(phase-layer.audio.currentTime)>.22&&!layer.audio.seeking)layer.audio.currentTime=phase
   smooth(layer.volume.gain,this.prefs.adaptive?Math.max(0,this.energy-.12)*.29*zone:0,this.ctx.currentTime,.36)
  }
 }
 leave(m?:Motion){
  if(m&&this.scene&&this.scene!==m)return
  this.scene=undefined;this.score=undefined;this.energy=.1;this.duck=0;this.channelGain=1;this.cinematic=false;this.last.clear();this.timestamps.clear()
  this.voices.forEach((_,v)=>v.stop());this.stopTracks(true)
 }
 dispose(){window.clearTimeout(this.timer);this.leave();this.buffers.clear();void this.ctx.close()}
}

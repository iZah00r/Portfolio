// Paste into Chrome DevTools Console for the inspected phone tab, then call
// await spatialSample(60) or await spatialSample(300). Keep the tab visible.
async function spatialSample(seconds) {
  if (![60,300].includes(seconds)) throw Error('Choose 60 or 300 seconds')
  const bins=Array(seconds).fill(0), intervals=[], pausedBins=new Set()
  let start,prev,pausedMs=0,wasPaused=false
  return new Promise(resolve=>{
    function frame(now){
      start??=now
      const bin=Math.floor((now-start)/1000)
      const delta=now-(prev??now)
      prev=now
      const paused=document.hidden||!!document.querySelector('dialog[open]')
      if(bin<seconds){
        if(paused||wasPaused){pausedBins.add(bin);pausedMs+=delta}
        else if(delta){bins[bin]++;intervals.push([bin,delta])}
        wasPaused=paused
        requestAnimationFrame(frame)
        return
      }
      function summary(from,to){
        const counts=bins.slice(from,to).filter((_,i)=>!pausedBins.has(i+from)).sort((a,b)=>a-b)
        const frames=intervals.filter(([i])=>i>=from&&i<to).map(([,d])=>d).sort((a,b)=>a-b)
        const mid=Math.floor(counts.length/2)
        return {medianFPS:counts.length?(counts[mid]+counts[Math.floor((counts.length-1)/2)])/2:null,
          p95ms:frames[Math.ceil(frames.length*.95)-1],worstMs:frames.at(-1)}
      }
      resolve({seconds,pausedMs,total:summary(0,seconds),minutes:Array.from({length:seconds/60},(_,i)=>summary(i*60,i*60+60)),bins})
    }
    requestAnimationFrame(frame)
  })
}

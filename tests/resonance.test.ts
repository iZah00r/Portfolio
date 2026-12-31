import {test,expect} from 'vitest'
import {readMix,profiles,initial} from '../foundation/sound'
import {parsePreferences} from '../foundation/settings'
import {readFileSync,readdirSync} from 'node:fs'

test('silent by default and invalid values cannot raise gain',()=>{
 expect(parsePreferences(null).sound).toBe('Off')
 expect(readMix('invalid')).toEqual(initial)
 expect(readMix('{"master":150,"effects":-2,"profile":"constructor","adaptive":"false"}')).toMatchObject({master:100,effects:0,profile:'Balanced',adaptive:true})
})
test('profiles and custom settings round trip',()=>{
 for(const [profile,[music,effects,atmosphere]] of Object.entries(profiles)){
  const mix={...initial,profile,music,effects,atmosphere,master:21,adaptive:false,spatial:false}
  expect(readMix(JSON.stringify(mix))).toEqual(mix)
 }
})
test('local MP3 files and world arrangements exist',()=>{
 for(const group of ['music','sfx','atmosphere']){
  const names=readdirSync('public/audio/'+group)
  for(const file of names){
   const bytes=readFileSync('public/audio/'+group+'/'+file)
   expect(bytes.toString('ascii',0,3)).toBe('ID3')
   expect(bytes.length).toBeGreaterThan(800)
  }
  if(group==='music')for(const w of ['origin','stroke','syntax','fusion']){
   expect(names).toContain(w+'.mp3');expect(names).toContain(w+'-motion.mp3')
  }
 }
})

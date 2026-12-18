import {test,expect} from 'vitest'
import {curve,lookup,network} from '../foundation/experiment'

test('terminal matches only complete portfolio commands',()=>{
  for(const name of ['projects','skills','design','develop','origin','resume','contact','lab'])
    expect(lookup(' '+name.toUpperCase()+' ').href).toMatch(/^\//)
  expect(lookup('help').text).toContain('vision')
  expect(lookup('vision').text).toContain('guides')
  for(const input of ['constructor','__proto__','lab; help','skills --all','/','https://example.org','<script>'])
    expect(lookup(input).text).toContain('Unknown')
})
test('network sorts segments independently without modifying the seed',()=>{
  const seed=[5,2,4,1,3]
  function simulate(connected:boolean){
    let values=seed
    for(let i=0;i<16;i++)values=network(values,[true,connected,true,true],i).values
    return values
  }
  expect(simulate(true)).toEqual([1,2,3,4,5])
  expect(simulate(false)).toEqual([2,5,1,3,4])
  expect(seed).toEqual([5,2,4,1,3])
})
test('bend reverses the control points and keeps a closed loop',()=>{
  expect(curve(-70)).toContain('C-70 -28 70 -84')
  expect(curve(70)).toMatch(/^M0 0 C70 .*0 0$/)
})

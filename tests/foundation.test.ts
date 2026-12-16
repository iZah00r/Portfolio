import {expect,test} from 'vitest'
import {approvedProjects,findProject,zones,type Project} from '../foundation/catalog'
import {parsePreferences} from '../foundation/settings'
test('preferences retain supported values and recover from corrupt storage',()=>{
 expect(parsePreferences('{').sound).toBe('Off')
 expect(parsePreferences('{"motion":"Reduced","quality":false}')).toMatchObject({motion:'Reduced',quality:'Auto'})
})
test('one canonical cross-world record and 13 zones',()=>{
 const project=findProject('layout-study')!
 expect(project.worlds).toHaveLength(2)
 expect(zones.stroke.length+zones.syntax.length).toBe(13)
 expect(findProject('missing')).toBeUndefined()
 expect(approvedProjects([project])).toEqual([])
})
test('approved records require rights, media alternatives and unique identity',()=>{
 const sample:Project={...findProject('layout-study')!,permission:'approved',slug:'test-only'}
 expect(()=>approvedProjects([sample])).toThrow()
 sample.media=[{src:'/test',alt:'Test image',rights:'Test permission'}]
 expect(approvedProjects([sample])).toHaveLength(1)
 expect(()=>approvedProjects([sample,sample])).toThrow()
 expect(()=>approvedProjects([{...sample,related:['missing']}])).toThrow()
})

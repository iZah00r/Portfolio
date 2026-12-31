import {test,expect,vi,afterEach} from 'vitest'
import {Scene,Group,Mesh,MeshStandardMaterial,Texture,BoxGeometry,Fog,HemisphereLight} from 'three'
import {Expedition} from '../scene/geography'
import {Eclipse} from '../scene/eclipse'
import {makeRig} from '../scene/rig'
import {parsePreferences} from '../foundation/settings'

afterEach(()=>vi.unstubAllGlobals())
test('appearance validates stored preferences',()=>{
 expect(parsePreferences('{"theme":"Unknown"}').theme).toBe('System')
 expect(parsePreferences('{"theme":"Dark"}').theme).toBe('Dark')
})
test.each([0,1,2])('world %i restores finishes, preserves media, and retargets a shift',i=>{
 const dataset={eclipse:'lumen',shift:'0'}
 vi.stubGlobal('document',{documentElement:{dataset}})
 const t=new Expedition(i>0,i===2),engine=new Eclipse(t),scene=new Scene(),root=new Group()
 const deck=new MeshStandardMaterial({color:0xffffff}),art=new MeshStandardMaterial({map:new Texture()})
 const box=new BoxGeometry()
 scene.add(root,new HemisphereLight());scene.fog=new Fog(0xffffff,10,20)
 root.add(new Mesh(box,deck),new Mesh(box,art))
 const tick=(dt:number,still=false)=>engine.update(scene,root,t,dt,still,false)
 expect(tick(0)).toBe(false)
 dataset.shift=String(performance.now());dataset.eclipse='umbra'
 expect(tick(.7)).toBe(true);expect(t.eclipse.mix).toBeGreaterThan(0)
 const before=t.eclipse.mix
 dataset.eclipse='lumen';tick(0);expect(t.eclipse.mix).toBe(before)
 tick(2);expect(deck.color.getHex()).toBe(0xffffff)
 dataset.eclipse='umbra';expect(tick(.01,true)).toBe(false)
 expect(t.eclipse.phase).toBe(1);expect(deck.color.getHex()).not.toBe(0xffffff)
 expect(art.color.getHex()).toBe(0xffffff)
 expect(t.position.length()).toBe(0)
 deck.dispose();engine.dispose()
})
test('platinum frames stay transparent and revert',()=>{
 const rig=makeRig(),frames=rig.head.children.filter(c=>c.name==='Circular frame') as Mesh[]
 expect(frames).toHaveLength(2)
 const rim=frames[0].material as MeshStandardMaterial
 rig.vision(0);const initial=rim.color.getHex()
 rig.vision(0,0,1);expect(rim.color.getHex()).toBe(0xe7ebf2)
 rig.vision(0);expect(rim.color.getHex()).toBe(initial)
})

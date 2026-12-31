import * as T from 'three'
import {visitor} from '../foundation/construction'

const smooth=T.MathUtils.smoothstep
// Pick once after a dwell, never on every mousemove.
export function inspection(){
  const ray=new T.Raycaster(),ndc=new T.Vector2()
  ray.params.Line.threshold=.065
  const first=new T.Vector3(),end=new T.Vector3()
  let picked:T.Object3D|undefined,curve:T.Curve<T.Vector3>|undefined
  let observed=-Infinity,at=-Infinity,serial=-1,previous:T.Object3D|undefined
  let points:T.BufferAttribute|T.InterleavedBufferAttribute|undefined
  let step=0,tool=-1
  function update(root:T.Group,camera:T.Camera,labels:(HTMLButtonElement|null)[],zone:boolean,available:boolean){
    const now=performance.now(),target=visitor.target
    if(!available||!target){tool=-1;return}
    if(now-at>1820)tool=-1
    if(now-visitor.moved>1900||visitor.serial===serial&&visitor.moved<=observed)return
    const click=now-visitor.click<250
    if(!click&&(now-visitor.moved<240||now-at<1900))return
    const index=labels.findIndex(label=>label===target)
    if(index<0&&!(target instanceof HTMLCanvasElement))return
    serial=visitor.serial;observed=visitor.moved
    let obj:T.Object3D|undefined
    if(index>=0)obj=root.getObjectByName((zone?'station':'portal')+index)
    else{
      ndc.set(visitor.x/innerWidth*2-1,1-visitor.y/innerHeight*2)
      ray.setFromCamera(ndc,camera)
      const hit=ray.intersectObject(root,true).find(({object})=>{
        for(let p:T.Object3D|null=object;p;p=p.parent)if(!p.visible)return false
        return object.name!=='paper'
      })
      obj=hit?.object
      for(let parent=obj;parent;parent=parent.parent??undefined){
        if(/^(portal|route|road|station)\d/.test(parent.name)){obj=parent;break}
      }
    }
    if(!obj||obj===previous&&!click&&now-at<5500){serial=visitor.serial;return}
    previous=picked=obj;at=now
    curve=obj.userData.curve??(obj as T.Mesh<T.TubeGeometry>).geometry?.parameters?.path
    points=undefined
    if(curve){tool=3;return}
    if(obj.name.startsWith('portal'))picked=obj.children[2].children[0]
    else if(obj.name.startsWith('station'))picked=obj.getObjectByProperty('isLineSegments',true)??obj.getObjectByProperty('isMesh',true)
    if(!picked)return
    const geometry=(picked as T.Mesh).geometry
    if(!geometry)return
    if(picked instanceof T.LineSegments){
      points=geometry.attributes.position
      step=obj.name.startsWith('portal')?points.count/24:Math.min(128,points.count)
      tool=1
    }else{
      if(!geometry.boundingBox)geometry.computeBoundingBox()
      const box=geometry.boundingBox!
      const {min:l,max:r}=box
      points=new T.Float32BufferAttribute([l.x,l.y,r.z,r.x,l.y,r.z,r.x,l.y,r.z,r.x,r.y,r.z,r.x,r.y,r.z,l.x,r.y,r.z,l.x,r.y,r.z,l.x,l.y,r.z],3)
      step=8;tool=5
    }
  }
  function trace(id:number,tip:T.Vector3,ink:T.Color,line:(a:T.Vector3,b:T.Vector3,c:T.Color)=>void){
    if(id!==tool||!picked||!picked.parent)return 0
    const time=(performance.now()-at)/1000
    const u=smooth(time,.3,1.27),weight=smooth(time,0,.3)*(1-smooth(time,1.39,1.82))
    if(curve){
      curve.getPoint(0,tip)
      for(let j=1;j<=32;j++){
        first.copy(tip);curve.getPoint(u*j/32,tip)
        if(weight===1)line(first,tip,ink)
      }
    }else if(points){
      picked.updateWorldMatrix(true,false)
      const f=u*step/2
      for(let j=0;j<step/2&&j<=f;j++){
        first.fromBufferAttribute(points,2*j).applyMatrix4(picked.matrixWorld)
        end.fromBufferAttribute(points,2*j+1).applyMatrix4(picked.matrixWorld)
        tip.lerpVectors(first,end,Math.min(1,f-j))
        if(weight===1)line(first,tip,ink)
      }
    }
    if(weight===1){
      first.copy(tip);end.copy(tip);first.x-=.045;end.x+=.045;line(first,end,ink)
    }
    return weight
  }
  return {update,trace}
}

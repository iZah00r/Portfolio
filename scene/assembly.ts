import * as T from 'three'

type Part={object:T.Mesh|T.LineSegments,geometry:T.BufferGeometry,original:boolean}

// Extract only during entry. Draw the actual indexed edges before exposing each surface.
export function assembly(){
  const stations=new Map<T.Object3D,Part[]>()
  const p=new T.Vector3(),q=new T.Vector3()
  function outline(owner:T.Object3D,u:number,tip:T.Vector3,line:(a:T.Vector3,b:T.Vector3)=>void){
    let parts=stations.get(owner)
    if(!parts){
      const list:Part[]=[]
      owner.traverse(object=>{
        if(!(object instanceof T.Mesh||object instanceof T.LineSegments))return
        const original=object instanceof T.LineSegments
        const geometry=original?object.geometry:new T.EdgesGeometry(object.geometry,object.geometry.type==="SphereGeometry"?14:32)
        list.push({object,geometry,original})
      })
      stations.set(owner,list)
      parts=list
    }
    const amount=u*parts.length
    for(let j=0;j<parts.length;j++){
      const {geometry,object,original}=parts[j]
      const attr=geometry.attributes.position
      const f=T.MathUtils.clamp(amount-j,0,1)
      object.visible=f===1||original&&f>0
      if(original)geometry.setDrawRange(0,2*Math.floor(f*attr.count/2))
      if(f===1||amount<j||!attr.count)continue
      const n=f*attr.count/2,index=Math.min(attr.count-2,Math.floor(n)*2)
      for(let k=original?index:0;k<=index;k+=2){
        p.fromBufferAttribute(attr,k).applyMatrix4(object.matrixWorld)
        q.fromBufferAttribute(attr,k+1).applyMatrix4(object.matrixWorld)
        if(k===index){
          tip.lerpVectors(p,q,n-index/2)
          line(p,tip)
        }else line(p,q)
      }
    }
    if(u===1)owner.getWorldPosition(tip)
  }
  function finish(){
    if(!stations.size)return
    for(const parts of stations.values())for(const {object,geometry,original} of parts){
      object.visible=true
      if(original)geometry.setDrawRange(0,Infinity)
      else geometry.dispose()
    }
    stations.clear()
  }
  return {outline,finish}
}

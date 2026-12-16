import type {Metadata} from 'next'
export const siteOrigin=process.env.SITE_ORIGIN?new URL(process.env.SITE_ORIGIN).origin:undefined
export function metadataFor(path:string,title:string,description:string,preview=true):Metadata {
 const name=title+' · STROKE / SYNTAX'
 const url=siteOrigin?new URL(path,siteOrigin).href:undefined
 return {title:name,description,robots:{index:!!siteOrigin&&!preview,follow:false},alternates:url?{canonical:url}:undefined,openGraph:{title:name,description,url,type:'website'},twitter:{card:'summary',title:name,description}}
}

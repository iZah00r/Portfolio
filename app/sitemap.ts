import type {MetadataRoute} from 'next'
import {published} from '../foundation/catalog'
import {siteOrigin} from '../foundation/seo'
export default function sitemap():MetadataRoute.Sitemap{return siteOrigin?published.filter(p=>p.permission==='approved').map(p=>({url:siteOrigin+'/work/'+p.slug})):[]}

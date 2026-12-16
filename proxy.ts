import {NextResponse} from 'next/server'
export const config={matcher:'/showcase'}
export function proxy(){
 if(process.env.NODE_ENV==='development')return NextResponse.next()
 return new NextResponse('Page unavailable',{status:404,headers:{'X-Robots-Tag':'noindex'}})
}

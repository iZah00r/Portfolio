import {notFound} from 'next/navigation'
import {Crumb,Notice,IndexLinks} from '../../foundation/ui'
import {Settings} from '../../foundation/settings'
export const dynamic='force-dynamic'
export default function Showcase(){if(process.env.NODE_ENV!=='development')notFound();return <><Crumb title="Component review"/><h1>Component review</h1><Notice>Empty state and panel</Notice><Settings/><IndexLinks items={['about','work']}/><button className="action" disabled>Unavailable</button><p role="status">Ready</p></>}

import './style.css'
export const metadata = {
  title: 'Spatial Z · STROKE / SYNTAX',
  description: 'An interactive study of movement in three dimensions.',
  robots: { index: false, follow: false }
}
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>
}

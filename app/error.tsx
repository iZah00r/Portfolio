'use client'
export default function ErrorView({reset}:{reset:()=>void}){return <section role="alert"><h1>Page interrupted</h1><button onClick={reset}>Retry page</button> <a href="/lite">Open index</a></section>}

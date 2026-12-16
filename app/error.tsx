'use client'
export default function ErrorView({retry}:{retry:()=>void}){return <section role="alert"><h1>Page interrupted</h1><button onClick={retry}>Retry page</button> <a href="/lite">Open index</a></section>}

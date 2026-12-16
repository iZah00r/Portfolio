const paths = {
  glasses:'M1 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0 M13 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0 M11 12q1-2 2 0',
  help:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20 M9 9a3 3 0 1 1 4.5 2.6Q12 12.3 12 14 M12 17h.01',
  settings:'M3 7h4m5 0h9M3 17h9m5 0h4 M7 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0 M12 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
  center:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5 M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  walk:'M12 4a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0 M5 13l2-4 5-1 3 4 4 1M12 8l-1 6 4 3 1 5M11 14l-2 5-4 2',
  run:'M14 4a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0 M5 10l3-3 5 1 3 4 5-3 M13 8l-4 6 6 2 2 6 M9 14l-3 4-5-1',
  wave:'M6 14l-2-5q-.6-2.3 1.4-2.1L9 12 7 5q-.5-2 1.8-1.6L12 10l-.8-7q1-2 2.5-.3l1.6 7 .6-5q1.3-1.6 2.3.3l.5 9q0 7-7 7-3 0-5-2l-4-5q.2-2 2-1L8 15 M20 3q3 3 2 6 M2 18l3 4',
  map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15',
  close:'M5 5l14 14M5 19L19 5',stop:'M5 5h14v14H5z'
}
export function Icon({name}:{name:keyof typeof paths}) {
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}

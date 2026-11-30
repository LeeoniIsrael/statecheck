const paths = {
  check: 'M5 12.5l4 4L19 7',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  reject: 'M7 3h10l4 4v10l-4 4H7l-4-4V7zM12 7.5v5m0 3.4v.2',
  sliders: 'M3 7h4m5 0h9M3 17h10m5 0h3M7 4.5h5v5H7zm6 10h5v5h-5z',
  window: 'M3 5h18v14H3zM3 9h18M6 7h.2m2 0h.2',
  trace: 'M2 13h5l3-8 4 14 3-8h5',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  shield: 'M12 2.8 20 6v6c0 4.4-4.3 7.6-8 9.3-3.7-1.7-8-4.9-8-9.3V6zM8.5 11.9l2.3 2.3 4.9-5',
  lock: 'M5.5 10h13v10h-13zM8.5 10V7a3.5 3.5 0 1 1 7 0v3',
  chevron: 'm7 10 5 5 5-5',
  layers: 'm3 9 9-5 9 5-9 5zM3 13l9 5 9-5M3 17l9 5 9-5',
  terminal: 'm4 6 6 6-6 6m9 0h7',
  box: 'm12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
} as const

export type IconName = keyof typeof paths
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}

import type { ReactNode } from 'react'

type IconName = 'plus' | 'home' | 'folder' | 'grid' | 'brand' | 'search' | 'arrow' | 'spark' | 'layers' | 'image' | 'text' | 'palette' | 'type' | 'mic' | 'upload' | 'more' | 'chevron' | 'clock' | 'close' | 'globe' | 'play' | 'dots' | 'wand' | 'poster' | 'logo' | 'vector' | 'uiux' | 'logomotion' | 'edit' | 'film' | 'help' | 'blank' | 'book' | 'doc' | 'wire' | 'proto' | 'video' | 'cut' | 'montage'
type Props = { name: string; size?: number; active?: boolean; className?: string }

// Outline paths are transcribed from the v4.1 source screens (stroke 1.8, rounded caps/joins).
const drawings: Record<IconName, ReactNode> = {
  plus: <path d="M12 5v14M5 12h14" />,
  home: <><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  grid: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M3 9h18M9 9v12" /></>,
  brand: <><circle cx="9" cy="9" r="5" /><circle cx="15" cy="15" r="5" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  arrow: <><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></>,
  spark: <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" />,
  layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  image: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M4 15l5-5 4 4 3-3 4 4" /></>,
  text: <><path d="M5 5h14M12 5v14" /></>,
  palette: <><path d="M12 3a9 9 0 1 0 0 18h1.2a2.1 2.1 0 0 0 1.5-3.6 1.8 1.8 0 0 1 1.3-3.1H18a3 3 0 0 0 3-3A8.3 8.3 0 0 0 12 3Z" /><circle cx="7.5" cy="11" r=".8" /><circle cx="10" cy="7.5" r=".8" /><circle cx="15" cy="7.5" r=".8" /></>,
  type: <><path d="M5 5h14M12 5v14" /></>,
  mic: <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" /></>,
  upload: <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  chevron: <path d="m7 10 5 5 5-5" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></>,
  play: <path d="M10 8.5l5 3.5-5 3.5z" />,
  dots: <><circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" /></>,
  wand: <><path d="m15 4 5 5M4 20l11-11" /><path d="m6 5 .7 2.3L9 8l-2.3.7L6 11l-.7-2.3L3 8l2.3-.7z" /></>,
  poster: <path d="M6 3h12v18H6zM9 7h6M9 11h6M9 17h3" />,
  logo: <><circle cx="9" cy="9" r="5" /><circle cx="15" cy="15" r="5" /></>,
  vector: <><path d="M4 20 12 4l8 16H4Z" /><circle cx="12" cy="4" r="1.2" /><circle cx="4" cy="20" r="1.2" /><circle cx="20" cy="20" r="1.2" /></>,
  uiux: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M10 9.5 14.5 12 10 14.5z" /></>,
  logomotion: <><path d="M6 18c0-5 2.5-8.5 7-10l4-1.4-1.4 4C14 15 11 17.6 6 18z" /><path d="m16 4 .7 1.8 1.8.2-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.2z" /></>,
  edit: <><rect x="3" y="6" width="12" height="12" /><path d="m15 10 6-3v10l-6-3z" /></>,
  film: <><circle cx="12" cy="12" r="9" /><path d="M10 8.5 15 12l-5 3.5z" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 4 2c-.9.6-1.5 1.1-1.5 2.2M12 17h.01" /></>,
  blank: <path d="M12 5v14M5 12h14" />,
  book: <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 8h6" />,
  doc: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6" />,
  wire: <path d="M4 5h16v14H4zM4 10h16M10 10v9" />,
  proto: <path d="M8 3h8v18H8zM11 18h2" />,
  video: <path d="M3 6h12v12H3zM15 10l6-3v10l-6-3z" />,
  cut: <path d="M4 7h16M4 12h10M4 17h13M17 10v4" />,
  montage: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m10 9.5 4.5 2.5-4.5 2.5z" /></>,
}

export function Icon({ name, size = 20, className }: Props) {
  const shape = drawings[name as IconName] ?? drawings.spark
  return <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="var(--au-icon-stroke)" strokeLinecap="round" strokeLinejoin="round">{shape}</svg>
}

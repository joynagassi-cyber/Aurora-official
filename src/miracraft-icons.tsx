import { createElement } from 'react'

const iconDefinitions = [
  {
    "id": "x-back",
    "items": [
      {
        "tag": "path",
        "d": "M15 18l-6-6 6-6"
      }
    ]
  },
  {
    "id": "x-undo",
    "items": [
      {
        "tag": "path",
        "d": "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"
      }
    ]
  },
  {
    "id": "x-cur",
    "items": [
      {
        "tag": "path",
        "d": "M5 3l14 7-6 2-2 6z"
      }
    ]
  },
  {
    "id": "x-pen",
    "items": [
      {
        "tag": "path",
        "d": "M12 19l7-7-3-3-7 7-1 4zM14 7l3 3"
      }
    ]
  },
  {
    "id": "x-shp",
    "items": [
      {
        "tag": "rect",
        "x": "4",
        "y": "4",
        "width": "16",
        "height": "16",
        "rx": "2"
      }
    ]
  },
  {
    "id": "x-typ",
    "items": [
      {
        "tag": "path",
        "d": "M5 6V4h14v2M12 4v16M9 20h6"
      }
    ]
  },
  {
    "id": "x-play",
    "items": [
      {
        "tag": "path",
        "d": "M7 4l13 8-13 8z"
      }
    ]
  },
  {
    "id": "x-wave",
    "items": [
      {
        "tag": "path",
        "d": "M3 12h2M7 7v10M11 4v16M15 8v8M19 10v4"
      }
    ]
  },
  {
    "id": "x-key",
    "items": [
      {
        "tag": "path",
        "d": "M12 3l9 9-9 9-9-9z"
      }
    ]
  },
  {
    "id": "x-dot",
    "items": [
      {
        "tag": "circle",
        "cx": "12",
        "cy": "12",
        "r": "8"
      }
    ]
  },
  {
    "id": "x-dl",
    "items": [
      {
        "tag": "path",
        "d": "M12 4v11m-5-5 5 5 5-5M5 20h14"
      }
    ]
  },
  {
    "id": "home",
    "items": [
      {
        "tag": "path",
        "d": "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"
      }
    ]
  },
  {
    "id": "folder",
    "items": [
      {
        "tag": "path",
        "d": "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
      }
    ]
  },
  {
    "id": "grid",
    "items": [
      {
        "tag": "rect",
        "x": "3",
        "y": "3",
        "width": "7",
        "height": "7",
        "rx": "1.5"
      },
      {
        "tag": "rect",
        "x": "14",
        "y": "3",
        "width": "7",
        "height": "7",
        "rx": "1.5"
      },
      {
        "tag": "rect",
        "x": "3",
        "y": "14",
        "width": "7",
        "height": "7",
        "rx": "1.5"
      },
      {
        "tag": "rect",
        "x": "14",
        "y": "14",
        "width": "7",
        "height": "7",
        "rx": "1.5"
      }
    ]
  },
  {
    "id": "layers",
    "items": [
      {
        "tag": "path",
        "d": "m12 2 10 5-10 5L2 7z"
      },
      {
        "tag": "path",
        "d": "m2 17 10 5 10-5M2 12l10 5 10-5"
      }
    ]
  },
  {
    "id": "plus",
    "items": [
      {
        "tag": "path",
        "d": "M12 5v14M5 12h14"
      }
    ]
  },
  {
    "id": "search",
    "items": [
      {
        "tag": "circle",
        "cx": "11",
        "cy": "11",
        "r": "7"
      },
      {
        "tag": "path",
        "d": "m20 20-3.5-3.5"
      }
    ]
  },
  {
    "id": "send",
    "items": [
      {
        "tag": "path",
        "d": "M12 19V5M5 12l7-7 7 7"
      }
    ]
  },
  {
    "id": "chev",
    "items": [
      {
        "tag": "path",
        "d": "m6 9 6 6 6-6"
      }
    ]
  },
  {
    "id": "spinner",
    "items": [
      {
        "tag": "path",
        "d": "M12 3a9 9 0 1 0 9 9"
      }
    ]
  },
  {
    "id": "auto",
    "items": [
      {
        "tag": "path",
        "d": "m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"
      }
    ]
  },
  {
    "id": "graphic",
    "items": [
      {
        "tag": "rect",
        "x": "3",
        "y": "3",
        "width": "18",
        "height": "18",
        "rx": "2"
      },
      {
        "tag": "circle",
        "cx": "9",
        "cy": "9",
        "r": "1.5"
      },
      {
        "tag": "path",
        "d": "m21 15-5-5L5 21"
      }
    ]
  },
  {
    "id": "brand",
    "items": [
      {
        "tag": "path",
        "d": "M12 3 21 12 12 21 3 12z"
      }
    ]
  },
  {
    "id": "animation",
    "items": [
      {
        "tag": "rect",
        "x": "2",
        "y": "5",
        "width": "14",
        "height": "14",
        "rx": "2"
      },
      {
        "tag": "path",
        "d": "m16 10 6-3v10l-6-3"
      }
    ]
  },
  {
    "id": "music",
    "items": [
      {
        "tag": "path",
        "d": "M9 18V5l12-2v13"
      },
      {
        "tag": "circle",
        "cx": "6",
        "cy": "18",
        "r": "3"
      },
      {
        "tag": "circle",
        "cx": "18",
        "cy": "16",
        "r": "3"
      }
    ]
  },
  {
    "id": "cube",
    "items": [
      {
        "tag": "path",
        "d": "m12 2 9 5v10l-9 5-9-5V7z"
      },
      {
        "tag": "path",
        "d": "m3 7 9 5 9-5M12 12v10"
      }
    ]
  },
  {
    "id": "product",
    "items": [
      {
        "tag": "rect",
        "x": "3",
        "y": "3",
        "width": "18",
        "height": "18",
        "rx": "2"
      },
      {
        "tag": "path",
        "d": "M3 9h18M9 21V9"
      }
    ]
  },
  {
    "id": "code",
    "items": [
      {
        "tag": "path",
        "d": "m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"
      }
    ]
  },
  {
    "id": "sliders",
    "items": [
      {
        "tag": "path",
        "d": "M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0"
      },
      {
        "tag": "circle",
        "cx": "16",
        "cy": "6",
        "r": "2"
      },
      {
        "tag": "circle",
        "cx": "8",
        "cy": "12",
        "r": "2"
      },
      {
        "tag": "circle",
        "cx": "18",
        "cy": "18",
        "r": "2"
      }
    ]
  },
  {
    "id": "help",
    "items": [
      {
        "tag": "circle",
        "cx": "12",
        "cy": "12",
        "r": "9"
      },
      {
        "tag": "path",
        "d": "M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"
      }
    ]
  },
  {
    "id": "x-redo",
    "items": [{ "tag": "path", "d": "M15 14 20 9l-5-5M20 9H10a6 6 0 0 0 0 12h3" }]
  },
  {
    "id": "x-settings",
    "items": [{ "tag": "path", "d": "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.08-.03a1.7 1.7 0 0 0-1.79.35l-.07.06h-3.4l-.02-.08a1.7 1.7 0 0 0-1.4-1.22l-.09-.01-1.7-2.94.06-.06A1.7 1.7 0 0 0 9.9 14l-.03-.08v-3.4l.08-.02a1.7 1.7 0 0 0 1.22-1.4l.01-.09 2.94-1.7.06.06a1.7 1.7 0 0 0 1.88.34l.08-.03 2.94 1.7-.03.08a1.7 1.7 0 0 0 .35 1.79l.06.07v3.4l-.08.02Z" }]
  },
  {
    "id": "x-position",
    "items": [{ "tag": "rect", "x": "3", "y": "4", "width": "18", "height": "16", "rx": "2" }, { "tag": "path", "d": "M9 4v16M15 4v16M5.5 8h1M11.5 16h1M17.5 10h1" }]
  },
  {
    "id": "x-more",
    "items": [{ "tag": "circle", "cx": "5", "cy": "12", "r": "1" }, { "tag": "circle", "cx": "12", "cy": "12", "r": "1" }, { "tag": "circle", "cx": "19", "cy": "12", "r": "1" }]
  },
  {
    "id": "x-share",
    "items": [{ "tag": "path", "d": "M14 5h5v5M19 5l-9 9M18 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" }]
  }
] as const

const svgAttributes: Record<string, string> = {
  'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin',
  'fill-rule': 'fillRule', 'clip-rule': 'clipRule',
}

export function MiracraftSprite() {
  return <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
    <defs>{iconDefinitions.map(({ id, items }) => <symbol key={id} id={id} viewBox="0 0 24 24">
      {items.map(({ tag, ...attributes }, index) => createElement(tag, {
        key: `${id}-${index}`,
        ...Object.fromEntries(Object.entries(attributes).map(([name, value]) => [svgAttributes[name] ?? name, value])),
      }))}
    </symbol>)}</defs>
  </svg>
}

export function Icon({ name, className = 'i' }: { name: string; className?: string }) {
  return <svg className={className} aria-hidden="true"><use href={`#${name}`} /></svg>
}

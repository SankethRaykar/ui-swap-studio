import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server.browser'
import { icons } from 'lucide-react'
import type { IconAsset } from '../types'

const svgCache = new Map<string, string>()

/** Turns PascalCase icon names (e.g. `AlarmClockCheck`) into `Alarm Clock Check`. */
export function humanizeIconName(pascalName: string): string {
  return pascalName
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')
    .trim()
}

function toKebab(pascalName: string): string {
  return pascalName
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

export interface LucideCatalogEntry {
  id: string
  pascalName: string
  name: string
  tags: string[]
}

const FEATURED_PRIORITY = [
  'Sparkles',
  'Rocket',
  'Zap',
  'ShieldCheck',
  'Layers',
  'BarChart3',
  'Cpu',
  'Globe',
  'Lock',
  'Users',
  'ArrowRight',
  'Download',
  'Star',
  'CheckCircle2',
  'Flame',
  'Bell',
  'Code2',
  'Wallet',
  'Cloud',
  'Mail',
  'Compass',
  'Trophy',
  'Terminal',
  'Settings',
  'Heart',
  'Home',
  'Search',
  'ShoppingCart',
  'CreditCard',
  'Database',
  'Server',
  'GitBranch',
  'Github',
  'Play',
  'Send',
  'MessageSquare',
  'Phone',
  'Camera',
  'Image',
  'Video',
  'Music',
  'Calendar',
  'Clock',
  'MapPin',
  'Award',
  'Crown',
  'Lightbulb',
  'Target',
]

const priorityIndex = new Map(FEATURED_PRIORITY.map((name, i) => [name, i]))

/** Complete searchable index of all 2,200+ Lucide icons bundled in `lucide-react`. */
export const LUCIDE_CATALOG: LucideCatalogEntry[] = Object.keys(icons)
  .map((pascalName) => {
    const name = humanizeIconName(pascalName)
    const id = `lucide-${toKebab(pascalName)}`
    return {
      id,
      pascalName,
      name,
      tags: name.toLowerCase().split(/\s+/),
    }
  })
  .sort((a, b) => {
    const pa = priorityIndex.get(a.pascalName)
    const pb = priorityIndex.get(b.pascalName)
    if (pa !== undefined && pb !== undefined) return pa - pb
    if (pa !== undefined) return -1
    if (pb !== undefined) return 1
    return a.name.localeCompare(b.name)
  })

const lucideEntryById = new Map(LUCIDE_CATALOG.map((e) => [e.id, e]))

/** Converts any Lucide icon name (or `lucide-*` id) to a crisp static `<svg>` string (cached). */
export function getLucideSvg(idOrPascal: string): string | null {
  const entry = lucideEntryById.get(idOrPascal)
  const pascalName = entry?.pascalName ?? idOrPascal
  if (svgCache.has(pascalName)) {
    return svgCache.get(pascalName)!
  }
  const IconComp = icons[pascalName as keyof typeof icons]
  if (!IconComp) return null
  try {
    const rawSvg = renderToStaticMarkup(
      createElement(IconComp, { width: 20, height: 20, strokeWidth: 2 }),
    )
    svgCache.set(pascalName, rawSvg)
    return rawSvg
  } catch {
    return null
  }
}

export function getLucideIconAsset(id: string): IconAsset | undefined {
  const entry = lucideEntryById.get(id)
  if (!entry) return undefined
  const svg = getLucideSvg(entry.pascalName)
  if (!svg) return undefined
  return {
    id: entry.id,
    kind: 'icon',
    name: entry.name,
    source: 'Lucide',
    tags: entry.tags,
    svg,
  }
}

/** Optional live Iconify API search covering 200,000+ open-source icons (Heroicons, Tabler, Phosphor, MDI, FA, etc.). */
export interface IconifyResult {
  id: string // e.g. "iconify:mdi:home"
  iconName: string // e.g. "mdi:home"
  prefix: string // e.g. "mdi"
  shortName: string // e.g. "home"
  previewUrl: string
}

const iconifySvgCache = new Map<string, string>()

export async function searchIconifyIcons(
  query: string,
  limit = 60,
): Promise<IconifyResult[]> {
  const q = query.trim() || 'arrow'
  const url = `https://api.iconify.design/search?query=${encodeURIComponent(q)}&limit=${limit}`
  const resp = await fetch(url)
  if (!resp.ok) throw new Error(`Iconify search failed (${resp.status})`)
  const data = (await resp.json()) as { icons?: string[] }
  const list = Array.isArray(data.icons) ? data.icons : []
  return list.map((full) => {
    const [prefix, shortName] = full.split(':')
    return {
      id: `iconify:${full}`,
      iconName: full,
      prefix: prefix ?? 'iconify',
      shortName: shortName ?? full,
      previewUrl: `https://api.iconify.design/${prefix}/${shortName}.svg?color=%23e2e8f0`,
    }
  })
}

export async function fetchIconifyIconAsset(iconFullName: string): Promise<IconAsset | null> {
  const cacheKey = iconFullName
  let svg = iconifySvgCache.get(cacheKey)
  if (!svg) {
    const [prefix, shortName] = iconFullName.split(':')
    if (!prefix || !shortName) return null
    const resp = await fetch(
      `https://api.iconify.design/${encodeURIComponent(prefix)}/${encodeURIComponent(shortName)}.svg?width=20&height=20`,
    )
    if (!resp.ok) return null
    svg = await resp.text()
    // Ensure stroke/fill inherit cleanly with currentColor
    iconifySvgCache.set(cacheKey, svg)
  }
  const [, shortName] = iconFullName.split(':')
  const cleanName = (shortName ?? iconFullName).replace(/[-_]/g, ' ')
  return {
    id: `iconify:${iconFullName}`,
    kind: 'icon',
    name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
    source: 'Lucide',
    tags: [iconFullName],
    svg,
  }
}

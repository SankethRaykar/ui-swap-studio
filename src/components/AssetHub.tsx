import { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Check,
  Globe,
  GripVertical,
  MousePointerClick,
  Palette,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Type,
} from 'lucide-react'
import {
  BUTTON_ASSETS,
  CARD_ASSETS,
  FONT_ASSETS,
  THEME_ASSETS,
} from '../data/assetRegistry'
import {
  LUCIDE_CATALOG,
  getLucideSvg,
  searchIconifyIcons,
  type IconifyResult,
} from '../engine/iconCatalog'
import type { AssetTab, DragAsset, FontAsset, ThemeAsset } from '../types'
import type { CustomAssetPack } from './CustomAssetModal'

interface AssetHubProps {
  activeTab: AssetTab
  onChangeTab: (tab: AssetTab) => void
  searchQuery: string
  onChangeSearchQuery: (q: string) => void
  activeThemeId?: string
  activeFontId?: string
  selectedSlotKind?: string | null
  customPack: CustomAssetPack
  onOpenCustomModal: () => void
  onDeleteCustomAsset: (kind: 'button' | 'icon' | 'card', id: string) => void
  onDragStartAsset: (asset: DragAsset | null) => void
  onQuickApplyAsset: (asset: DragAsset, scope?: 'page' | 'all') => void
}

const SOURCE_BADGE_COLORS: Record<string, string> = {
  'Magic UI': 'text-violet-300 bg-violet-500/15 border-violet-500/30',
  Uiverse: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
  Aceternity: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30',
  'shadcn/ui': 'text-slate-200 bg-slate-500/20 border-slate-500/30',
  Flowbite: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  DaisyUI: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
  Lucide: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30',
  Studio: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30',
}

export function AssetHub({
  activeTab: tab,
  onChangeTab: setTab,
  searchQuery: query,
  onChangeSearchQuery: setQuery,
  activeThemeId,
  activeFontId,
  selectedSlotKind,
  customPack,
  onOpenCustomModal,
  onDeleteCustomAsset,
  onDragStartAsset,
  onQuickApplyAsset,
}: AssetHubProps) {
  const [sourceFilter, setSourceFilter] = useState<string>('All')
  const [fontCategory, setFontCategory] = useState<'All' | FontAsset['category']>('All')
  const [iconSource, setIconSource] = useState<'lucide' | 'iconify'>('lucide')
  const [iconVisibleCount, setIconVisibleCount] = useState(90)
  const [fontVisibleCount, setFontVisibleCount] = useState(24)
  const [iconifyResults, setIconifyResults] = useState<IconifyResult[]>([])
  const [iconifyLoading, setIconifyLoading] = useState(false)
  const [iconifyError, setIconifyError] = useState<string | null>(null)

  const allButtons = useMemo(
    () => [...customPack.buttons, ...BUTTON_ASSETS],
    [customPack.buttons],
  )
  const allCards = useMemo(
    () => [...customPack.cards, ...CARD_ASSETS],
    [customPack.cards],
  )

  // Inject button & card asset CSS (including user custom assets) so previews render their authentic styles
  useEffect(() => {
    const id = 'uis-hub-preview-styles'
    let style = document.getElementById(id) as HTMLStyleElement | null
    if (!style) {
      style = document.createElement('style')
      style.id = id
      document.head.appendChild(style)
    }
    style.textContent = [
      ...allButtons.map((b) => b.css),
      ...allCards.map((c) => c.css),
    ].join('\n\n')
  }, [allButtons, allCards])

  // Debounced live Iconify API search (200,000+ open-source icons)
  useEffect(() => {
    if (tab !== 'icons' || iconSource !== 'iconify') return
    let cancelled = false
    const timer = window.setTimeout(async () => {
      setIconifyLoading(true)
      setIconifyError(null)
      try {
        const results = await searchIconifyIcons(query || 'rocket', 60)
        if (!cancelled) setIconifyResults(results)
      } catch {
        if (!cancelled) {
          setIconifyError('Could not reach Iconify API. Check connection or switch to Lucide (2,200+ offline).')
        }
      } finally {
        if (!cancelled) setIconifyLoading(false)
      }
    }, 320)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [tab, iconSource, query])

  const buttonSources = useMemo(
    () => ['All', ...Array.from(new Set(allButtons.map((b) => b.source)))],
    [allButtons],
  )

  const q = query.trim().toLowerCase()

  const filteredButtons = useMemo(
    () =>
      allButtons.filter((b) => {
        if (sourceFilter !== 'All' && b.source !== sourceFilter) return false
        if (!q) return true
        return (
          b.name.toLowerCase().includes(q) ||
          b.source.toLowerCase().includes(q) ||
          b.tags.some((t) => t.toLowerCase().includes(q))
        )
      }),
    [allButtons, q, sourceFilter],
  )

  const filteredCustomIcons = useMemo(
    () =>
      customPack.icons.filter(
        (i) =>
          !q ||
          i.name.toLowerCase().includes(q) ||
          i.tags.some((t) => t.toLowerCase().includes(q)),
      ),
    [customPack.icons, q],
  )

  const filteredLucideIcons = useMemo(
    () =>
      LUCIDE_CATALOG.filter(
        (i) =>
          !q ||
          i.name.toLowerCase().includes(q) ||
          i.tags.some((t) => t.includes(q)),
      ),
    [q],
  )

  const filteredFonts = useMemo(
    () =>
      FONT_ASSETS.filter((f) => {
        if (fontCategory !== 'All' && f.category !== fontCategory) return false
        if (!q) return true
        return (
          f.name.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q) ||
          f.sampleText.toLowerCase().includes(q)
        )
      }),
    [fontCategory, q],
  )

  const visibleFonts = useMemo(
    () => filteredFonts.slice(0, fontVisibleCount),
    [filteredFonts, fontVisibleCount],
  )

  // Lazy-load Google Fonts only for currently visible cards so scrolling & searching stay blazing fast
  useEffect(() => {
    if (tab !== 'fonts') return
    for (const font of visibleFonts) {
      const linkId = `uis-hub-font-${font.id}`
      if (!document.getElementById(linkId)) {
        const link = document.createElement('link')
        link.id = linkId
        link.rel = 'stylesheet'
        link.href = font.googleFontsUrl
        document.head.appendChild(link)
      }
    }
  }, [tab, visibleFonts])

  const filteredThemes = useMemo(
    () =>
      THEME_ASSETS.filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.source.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q),
      ),
    [q],
  )

  const filteredCards = useMemo(
    () =>
      allCards.filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.source.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q),
      ),
    [allCards, q],
  )

  const handleDragStart = (e: React.DragEvent, payload: DragAsset) => {
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('application/x-uis-asset', JSON.stringify(payload))
    e.dataTransfer.setData('text/plain', JSON.stringify(payload))
    onDragStartAsset(payload)
  }

  const handleDragEnd = () => {
    onDragStartAsset(null)
  }

  const tabs: { id: AssetTab; label: string; icon: typeof MousePointerClick }[] = [
    { id: 'buttons', label: 'Buttons', icon: MousePointerClick },
    { id: 'icons', label: 'Icons', icon: Sparkles },
    { id: 'fonts', label: 'Fonts', icon: Type },
    { id: 'themes', label: 'Themes', icon: Palette },
    { id: 'cards', label: 'Cards', icon: Box },
  ]

  return (
    <aside className="w-[290px] xl:w-[310px] shrink-0 border-r border-[#1F2937] bg-[#111827] flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-3 pt-3 pb-2 border-b border-[#1F2937]">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Asset Hub
          </h2>
          <button
            type="button"
            onClick={onOpenCustomModal}
            className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/15 hover:bg-indigo-600 border border-indigo-500/35 text-[10px] font-semibold text-indigo-300 hover:text-white transition-colors"
            title="Save a custom button, icon, or card (or import JSON pack)"
          >
            <Plus className="w-3 h-3" />
            <span>Custom</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-2.5">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setIconVisibleCount(90)
              setFontVisibleCount(24)
            }}
            placeholder={
              tab === 'icons'
                ? iconSource === 'iconify'
                  ? 'Search 200,000+ Iconify icons...'
                  : `Search ${LUCIDE_CATALOG.length.toLocaleString()} Lucide icons...`
                : tab === 'fonts'
                  ? `Search ${FONT_ASSETS.length} Google Fonts...`
                  : `Search ${tab}...`
            }
            className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition-colors"
          />
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-5 gap-1 bg-[#0B0F19] p-1 rounded-lg border border-[#1F2937]">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id)
                  setSourceFilter('All')
                  setQuery('')
                  setIconVisibleCount(90)
                  setFontVisibleCount(24)
                }}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-md text-[10px] font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
                title={label}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>

        {/* Button source pills */}
        {tab === 'buttons' && (
          <div className="flex items-center gap-1 flex-wrap pt-2 pb-0.5">
            {buttonSources.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSourceFilter(src)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 border transition-colors ${
                  sourceFilter === src
                    ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/50'
                    : 'bg-[#0B0F19] text-slate-400 border-[#1F2937] hover:text-slate-200'
                }`}
              >
                {src}
              </button>
            ))}
          </div>
        )}

        {/* Icon source toggle (Lucide 2,200+ offline vs Iconify 200,000+ live) */}
        {tab === 'icons' && (
          <div className="grid grid-cols-2 gap-1 pt-2 pb-0.5">
            <button
              type="button"
              onClick={() => setIconSource('lucide')}
              className={`py-1 rounded-md text-[10px] font-semibold border transition-colors ${
                iconSource === 'lucide'
                  ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/50'
                  : 'bg-[#0B0F19] text-slate-400 border-[#1F2937] hover:text-slate-200'
              }`}
            >
              Lucide ({LUCIDE_CATALOG.length.toLocaleString()})
            </button>
            <button
              type="button"
              onClick={() => setIconSource('iconify')}
              className={`py-1 rounded-md text-[10px] font-semibold border transition-colors flex items-center justify-center gap-1 ${
                iconSource === 'iconify'
                  ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/50'
                  : 'bg-[#0B0F19] text-slate-400 border-[#1F2937] hover:text-slate-200'
              }`}
            >
              <Globe className="w-2.5 h-2.5" />
              <span>Iconify (200k+)</span>
            </button>
          </div>
        )}

        {/* Font category filter pills */}
        {tab === 'fonts' && (
          <div className="flex items-center gap-1 flex-wrap pt-2 pb-0.5">
            {(['All', 'Sans', 'Display', 'Serif', 'Mono', 'Handwriting'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setFontCategory(cat)
                  setFontVisibleCount(24)
                }}
                className={`px-2 py-0.5 rounded-full text-[10px] font-medium shrink-0 border transition-colors ${
                  fontCategory === cat
                    ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/50'
                    : 'bg-[#0B0F19] text-slate-400 border-[#1F2937] hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable Asset List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {tab === 'buttons' &&
          filteredButtons.map((btn) => {
            const payload: DragAsset = { type: 'button', id: btn.id }
            const canClickApply = selectedSlotKind === 'button'
            return (
              <div
                key={btn.id}
                draggable
                onDragStart={(e) => handleDragStart(e, payload)}
                onDragEnd={handleDragEnd}
                className="group rounded-lg border border-[#1F2937] hover:border-indigo-500/60 bg-[#0B0F19] overflow-hidden cursor-grab active:cursor-grabbing transition-all"
              >
                <div
                  className={`h-16 flex items-center justify-center px-3 pointer-events-none ${
                    btn.previewBg === 'light' ? 'bg-slate-100' : 'bg-[#0d1424]'
                  }`}
                  dangerouslySetInnerHTML={{ __html: btn.previewHtml }}
                />
                <div className="px-2.5 py-2 flex items-center justify-between gap-2 border-t border-[#1F2937]">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-200 truncate">
                      {btn.name}
                    </div>
                    <span
                      className={`inline-block mt-0.5 text-[9px] font-semibold px-1.5 py-0.5 rounded border ${
                        SOURCE_BADGE_COLORS[btn.source] ?? 'text-slate-300 border-slate-700'
                      }`}
                    >
                      {btn.source}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {btn.id.startsWith('btn-custom-') && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomAsset('button', btn.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                        title="Delete custom button"
                        aria-label={`Delete ${btn.name}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                    {canClickApply ? (
                      <button
                        type="button"
                        onClick={() => onQuickApplyAsset(payload)}
                        className="text-[10px] font-semibold px-2 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 transition-colors shrink-0"
                      >
                        Apply
                      </button>
                    ) : (
                      <GripVertical className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 shrink-0" />
                    )}
                  </div>
                </div>
              </div>
            )
          })}

        {tab === 'icons' && iconSource === 'lucide' && (
          <div className="space-y-2.5">
            <div className="text-[10px] text-slate-500 flex items-center justify-between px-0.5">
              <span>
                Showing {Math.min(iconVisibleCount, filteredLucideIcons.length) + filteredCustomIcons.length} of{' '}
                {(filteredLucideIcons.length + filteredCustomIcons.length).toLocaleString()} icons
              </span>
              <span className="text-indigo-400">Offline SVG</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {filteredCustomIcons.map((icon) => {
                const payload: DragAsset = { type: 'icon', id: icon.id }
                const canClickApply =
                  selectedSlotKind === 'icon' || selectedSlotKind === 'button'
                return (
                  <div
                    key={icon.id}
                    role="button"
                    tabIndex={0}
                    draggable
                    onDragStart={(e) => handleDragStart(e, payload)}
                    onDragEnd={handleDragEnd}
                    onClick={() => canClickApply && onQuickApplyAsset(payload)}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && canClickApply) {
                        e.preventDefault()
                        onQuickApplyAsset(payload)
                      }
                    }}
                    title={`${icon.name} (Custom) — Drag onto icon or button slot`}
                    className={`relative group flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-lg border bg-[#0B0F19] hover:bg-[#131b2e] text-slate-200 hover:text-indigo-300 cursor-grab active:cursor-grabbing transition-all ${
                      canClickApply
                        ? 'border-indigo-500/40 hover:border-indigo-400'
                        : 'border-[#1F2937] hover:border-indigo-500/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onDeleteCustomAsset('icon', icon.id)
                      }}
                      className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-500 hover:text-rose-400 transition-opacity"
                      title="Delete custom icon"
                      aria-label={`Delete ${icon.name}`}
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                    <span
                      className="pointer-events-none"
                      dangerouslySetInnerHTML={{ __html: icon.svg }}
                    />
                    <span className="text-[10px] font-medium text-amber-300 truncate max-w-full">
                      {icon.name}
                    </span>
                  </div>
                )
              })}
              {filteredLucideIcons.slice(0, iconVisibleCount).map((entry) => {
                const payload: DragAsset = { type: 'icon', id: entry.id }
                const svg = getLucideSvg(entry.pascalName) ?? ''
                const canClickApply =
                  selectedSlotKind === 'icon' || selectedSlotKind === 'button'
                return (
                  <div
                    key={entry.id}
                    role="button"
                    tabIndex={0}
                    draggable
                    onDragStart={(e) => handleDragStart(e, payload)}
                    onDragEnd={handleDragEnd}
                    onClick={() => canClickApply && onQuickApplyAsset(payload)}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && canClickApply) {
                        e.preventDefault()
                        onQuickApplyAsset(payload)
                      }
                    }}
                    title={`${entry.name} — Drag onto icon or button slot${canClickApply ? ' (or click to apply)' : ''}`}
                    className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-lg border bg-[#0B0F19] hover:bg-[#131b2e] text-slate-200 hover:text-indigo-300 cursor-grab active:cursor-grabbing transition-all ${
                      canClickApply
                        ? 'border-indigo-500/40 hover:border-indigo-400'
                        : 'border-[#1F2937] hover:border-indigo-500/60'
                    }`}
                  >
                    <span
                      className="pointer-events-none"
                      dangerouslySetInnerHTML={{ __html: svg }}
                    />
                    <span className="text-[10px] font-medium text-slate-400 truncate max-w-full">
                      {entry.name}
                    </span>
                  </div>
                )
              })}
            </div>
            {filteredLucideIcons.length > iconVisibleCount && (
              <button
                type="button"
                onClick={() => setIconVisibleCount((c) => c + 120)}
                className="w-full py-2 rounded-lg border border-[#1F2937] bg-[#0B0F19] hover:bg-[#161e2e] text-xs font-semibold text-indigo-300 transition-colors"
              >
                Load More Icons ({(filteredLucideIcons.length - iconVisibleCount).toLocaleString()} remaining)
              </button>
            )}
          </div>
        )}

        {tab === 'icons' && iconSource === 'iconify' && (
          <div className="space-y-2.5">
            <div className="text-[10px] text-slate-500 flex items-center justify-between px-0.5">
              <span>{iconifyLoading ? 'Searching Iconify...' : `${iconifyResults.length} Iconify matches`}</span>
              <span className="text-emerald-400">200,000+ sets</span>
            </div>
            {iconifyError ? (
              <div className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 leading-relaxed">
                {iconifyError}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {iconifyResults.map((item) => {
                  const payload: DragAsset = { type: 'icon', id: item.id }
                  const canClickApply =
                    selectedSlotKind === 'icon' || selectedSlotKind === 'button'
                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      draggable
                      onDragStart={(e) => handleDragStart(e, payload)}
                      onDragEnd={handleDragEnd}
                      onClick={() => canClickApply && onQuickApplyAsset(payload)}
                      onKeyDown={(e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && canClickApply) {
                          e.preventDefault()
                          onQuickApplyAsset(payload)
                        }
                      }}
                      title={`${item.iconName} — Drag or click to apply`}
                      className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-lg border bg-[#0B0F19] hover:bg-[#131b2e] cursor-grab active:cursor-grabbing transition-all ${
                        canClickApply
                          ? 'border-indigo-500/40 hover:border-indigo-400'
                          : 'border-[#1F2937] hover:border-indigo-500/60'
                      }`}
                    >
                      <img
                        src={item.previewUrl}
                        alt={item.shortName}
                        className="w-5 h-5 pointer-events-none"
                        loading="lazy"
                      />
                      <span className="text-[9px] font-medium text-slate-400 truncate max-w-full">
                        {item.shortName}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'fonts' && (
          <div className="space-y-2.5">
            <div className="text-[10px] text-slate-500 flex items-center justify-between px-0.5">
              <span>
                Showing {visibleFonts.length} of {filteredFonts.length} Google Fonts
              </span>
              <span className="text-indigo-400">{fontCategory}</span>
            </div>
            {visibleFonts.map((font: FontAsset) => {
              const payload: DragAsset = { type: 'font', id: font.id }
              const isActive = activeFontId === font.id
              return (
                <div
                  key={font.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, payload)}
                  onDragEnd={handleDragEnd}
                  className={`rounded-lg border p-2.5 bg-[#0B0F19] cursor-grab active:cursor-grabbing transition-all ${
                    isActive
                      ? 'border-indigo-500/70 bg-indigo-500/5'
                      : 'border-[#1F2937] hover:border-indigo-500/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                        <span>{font.name}</span>
                        {isActive && <Check className="w-3 h-3 text-emerald-400" />}
                      </div>
                      <span className="text-[10px] text-slate-500">
                        {font.category} · Google Fonts
                      </span>
                    </div>
                  </div>
                  <div
                    className="text-base font-bold text-slate-100 leading-tight py-1.5 truncate"
                    style={{ fontFamily: font.headingFamily }}
                  >
                    {font.sampleText}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <button
                      type="button"
                      onClick={() => onQuickApplyAsset(payload, 'page')}
                      className="flex-1 text-[10px] font-semibold py-1 rounded bg-[#161e2e] hover:bg-indigo-600 text-slate-300 hover:text-white border border-[#1F2937] transition-colors"
                    >
                      Apply Page
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickApplyAsset(payload, 'all')}
                      className="flex-1 text-[10px] font-semibold py-1 rounded bg-indigo-600/15 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 transition-colors"
                    >
                      All Pages
                    </button>
                  </div>
                </div>
              )
            })}
            {filteredFonts.length > fontVisibleCount && (
              <button
                type="button"
                onClick={() => setFontVisibleCount((c) => c + 30)}
                className="w-full py-2 rounded-lg border border-[#1F2937] bg-[#0B0F19] hover:bg-[#161e2e] text-xs font-semibold text-indigo-300 transition-colors"
              >
                Load More Fonts ({filteredFonts.length - fontVisibleCount} remaining)
              </button>
            )}
          </div>
        )}

        {tab === 'themes' &&
          filteredThemes.map((theme: ThemeAsset) => {
            const payload: DragAsset = { type: 'theme', id: theme.id }
            const isActive = activeThemeId === theme.id
            const swatches = [
              theme.tokens.bg,
              theme.tokens.surface,
              theme.tokens.primary,
              theme.tokens.accent,
              theme.tokens.accent2,
            ]
            return (
              <div
                key={theme.id}
                draggable
                onDragStart={(e) => handleDragStart(e, payload)}
                onDragEnd={handleDragEnd}
                className={`rounded-lg border p-2.5 bg-[#0B0F19] cursor-grab active:cursor-grabbing transition-all ${
                  isActive
                    ? 'border-indigo-500/70 bg-indigo-500/5'
                    : 'border-[#1F2937] hover:border-indigo-500/50'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div>
                    <div className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
                      <span>{theme.name}</span>
                      {isActive && <Check className="w-3 h-3 text-emerald-400" />}
                    </div>
                    <div className="text-[10px] text-slate-500">{theme.mode} · {theme.source}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1 mb-2">
                  {swatches.map((hex, i) => (
                    <div
                      key={i}
                      className="h-5 flex-1 rounded border border-white/10"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 leading-snug mb-2">
                  {theme.description}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onQuickApplyAsset(payload, 'page')}
                    className="flex-1 text-[10px] font-semibold py-1 rounded bg-[#161e2e] hover:bg-indigo-600 text-slate-300 hover:text-white border border-[#1F2937] transition-colors"
                  >
                    Apply Page
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickApplyAsset(payload, 'all')}
                    className="flex-1 text-[10px] font-semibold py-1 rounded bg-indigo-600/15 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 transition-colors"
                  >
                    All Pages
                  </button>
                </div>
              </div>
            )
          })}

        {tab === 'cards' &&
          filteredCards.map((card) => {
            const payload: DragAsset = { type: 'card', id: card.id }
            const canClickApply = selectedSlotKind === 'card'
            return (
              <div
                key={card.id}
                draggable
                onDragStart={(e) => handleDragStart(e, payload)}
                onDragEnd={handleDragEnd}
                className="rounded-lg border border-[#1F2937] hover:border-indigo-500/60 bg-[#0B0F19] overflow-hidden cursor-grab active:cursor-grabbing transition-all"
              >
                <div
                  className={`p-4 flex items-center justify-center ${
                    card.previewBg === 'light' ? 'bg-amber-100' : 'bg-[#0d1424]'
                  }`}
                >
                  <div
                    className={`${card.className} w-full px-3 py-2.5 text-left ${
                      card.previewBg === 'light'
                        ? 'bg-white text-slate-900'
                        : 'bg-[#111827] text-slate-100'
                    }`}
                  >
                    <div className="text-[11px] font-bold">{card.name}</div>
                    <div className="text-[10px] opacity-70 truncate">
                      {card.description}
                    </div>
                  </div>
                </div>
                <div className="px-2.5 py-2 flex items-center justify-between border-t border-[#1F2937]">
                  <span
                    className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border ${
                      SOURCE_BADGE_COLORS[card.source] ?? 'text-slate-300 border-slate-700'
                    }`}
                  >
                    {card.source}
                  </span>
                  <div className="flex items-center gap-1">
                    {card.id.startsWith('card-custom-') && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomAsset('card', card.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                        title="Delete custom card"
                        aria-label={`Delete ${card.name}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                    {canClickApply ? (
                      <button
                        type="button"
                        onClick={() => onQuickApplyAsset(payload)}
                        className="text-[10px] font-semibold px-2 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/40 transition-colors"
                      >
                        Apply
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-500">Drop on card</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}

        {((tab === 'buttons' && filteredButtons.length === 0) ||
          (tab === 'icons' &&
            iconSource === 'lucide' &&
            filteredLucideIcons.length === 0 &&
            filteredCustomIcons.length === 0) ||
          (tab === 'fonts' && filteredFonts.length === 0) ||
          (tab === 'themes' && filteredThemes.length === 0) ||
          (tab === 'cards' && filteredCards.length === 0)) && (
          <div className="text-center py-8 text-xs text-slate-500">
            No matching {tab} found for &ldquo;{query}&rdquo;.
          </div>
        )}
      </div>

      {/* Footer Hint */}
      <div className="px-3 py-2 border-t border-[#1F2937] bg-[#0F1623] text-[10px] text-slate-400 leading-snug">
        {selectedSlotKind ? (
          <span>
            Selected slot: <strong className="text-indigo-300 uppercase">{selectedSlotKind}</strong> · Drop or click Apply to swap.
          </span>
        ) : (
          <span>Tip: Hover or click any slot in the canvas to inspect &amp; swap.</span>
        )}
      </div>
    </aside>
  )
}

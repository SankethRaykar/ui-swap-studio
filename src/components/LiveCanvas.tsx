import { useEffect, useRef, useState } from 'react'
import { ExternalLink, MousePointer2, Play, Zap } from 'lucide-react'
import type { DragAsset, OutputMode, SlotKind, ViewportPreset } from '../types'

export interface CanvasPageLink {
  id: string
  filename: string
  title: string
}

interface LiveCanvasProps {
  html: string
  mode: OutputMode
  viewport: ViewportPreset
  selectedSlotId: string | null
  activeDragAsset: DragAsset | null
  pages: CanvasPageLink[]
  onSelectSlot: (slotId: string | null) => void
  onDropAssetOnSlot: (asset: DragAsset, slotId: string | null) => void
  onNavigatePage: (pageId: string) => void
  onPreviewNotice: (message: string) => void
}

interface HoverBadge {
  label: string
  top: number
  left: number
  kind: SlotKind
}

const VIEWPORT_WIDTHS: Record<ViewportPreset, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '390px',
}

function isSlotCompatible(kind: SlotKind, asset: DragAsset | null): boolean {
  if (!asset) return false
  switch (asset.type) {
    case 'button':
      return kind === 'button'
    case 'icon':
      return kind === 'icon' || kind === 'button'
    case 'font':
      return kind === 'heading' || kind === 'button' || kind === 'card' || kind === 'badge'
    case 'card':
      return kind === 'card'
    case 'theme':
      return false
    default:
      return false
  }
}

function buildOverlayCss(selectedSlotId: string | null, activeDragAsset: DragAsset | null): string {
  const dropSelectors: string[] = []
  if (activeDragAsset) {
    if (activeDragAsset.type === 'button') {
      dropSelectors.push('[data-uis-slot-kind="button"]')
    } else if (activeDragAsset.type === 'icon') {
      dropSelectors.push('[data-uis-slot-kind="icon"]', '[data-uis-slot-kind="button"]')
    } else if (activeDragAsset.type === 'font') {
      dropSelectors.push(
        '[data-uis-slot-kind="heading"]',
        '[data-uis-slot-kind="button"]',
        '[data-uis-slot-kind="card"]',
      )
    } else if (activeDragAsset.type === 'card') {
      dropSelectors.push('[data-uis-slot-kind="card"]')
    }
  }

  return `
    [data-uis-slot-id] {
      transition: outline-color 0.12s ease, box-shadow 0.12s ease;
    }
    [data-uis-slot-id]:hover {
      outline: 1.5px dashed rgba(99, 102, 241, 0.85) !important;
      outline-offset: 3px !important;
      cursor: pointer;
    }
    ${
      selectedSlotId
        ? `[data-uis-slot-id="${CSS.escape(selectedSlotId)}"] {
            outline: 2px solid #6366f1 !important;
            outline-offset: 3px !important;
            box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.2) !important;
          }`
        : ''
    }
    ${
      dropSelectors.length > 0
        ? `${dropSelectors.join(', ')} {
            outline: 2px dashed rgba(16, 185, 129, 0.85) !important;
            outline-offset: 4px !important;
          }`
        : ''
    }
    .uis-drop-hover {
      outline: 2.5px solid #10b981 !important;
      outline-offset: 4px !important;
      box-shadow: 0 0 0 5px rgba(16, 185, 129, 0.28) !important;
    }
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: rgba(15, 23, 42, 0.4); }
    ::-webkit-scrollbar-thumb { background: rgba(100, 116, 139, 0.45); border-radius: 9999px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(148, 163, 184, 0.65); }
  `
}

export function LiveCanvas({
  html,
  mode,
  viewport,
  selectedSlotId,
  activeDragAsset,
  pages,
  onSelectSlot,
  onDropAssetOnSlot,
  onNavigatePage,
  onPreviewNotice,
}: LiveCanvasProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [hoverBadge, setHoverBadge] = useState<HoverBadge | null>(null)
  const [isThemeDraggingOver, setIsThemeDraggingOver] = useState(false)
  const [interactionMode, setInteractionMode] = useState<'edit' | 'interact'>('edit')

  const isInteractActive = mode === 'legacy' || interactionMode === 'interact'

  // Keep latest callbacks/props in refs so iframe event listeners stay accurate
  const dragAssetRef = useRef<DragAsset | null>(activeDragAsset)
  const onSelectRef = useRef(onSelectSlot)
  const onDropRef = useRef(onDropAssetOnSlot)
  const onNavigateRef = useRef(onNavigatePage)
  const onNoticeRef = useRef(onPreviewNotice)
  const pagesRef = useRef(pages)
  const selectedRef = useRef(selectedSlotId)
  const modeRef = useRef(mode)
  const interactRef = useRef(isInteractActive)

  useEffect(() => {
    dragAssetRef.current = activeDragAsset
    onSelectRef.current = onSelectSlot
    onDropRef.current = onDropAssetOnSlot
    onNavigateRef.current = onNavigatePage
    onNoticeRef.current = onPreviewNotice
    pagesRef.current = pages
    selectedRef.current = selectedSlotId
    modeRef.current = mode
    interactRef.current = isInteractActive
  }, [
    activeDragAsset,
    onSelectSlot,
    onDropAssetOnSlot,
    onNavigatePage,
    onPreviewNotice,
    pages,
    selectedSlotId,
    mode,
    isInteractActive,
  ])

  // Write HTML cleanly into iframe and attach interactive DOM listeners
  useEffect(() => {
    const iframe = iframeRef.current
    if (!iframe) return

    const writeAndBind = () => {
      const doc = iframe.contentDocument
      if (!doc) return

      const prevScrollY = doc.defaultView?.scrollY ?? 0

      doc.open()
      doc.write(html)
      doc.close()

      // Restore scroll position smoothly after swaps
      try {
        doc.defaultView?.scrollTo(0, prevScrollY)
      } catch {
        // Ignore cross-frame timing issues
      }

      if (modeRef.current === 'modern') {
        const styleEl = doc.createElement('style')
        styleEl.id = 'studio-overlay-styles'
        styleEl.textContent = buildOverlayCss(selectedRef.current, dragAssetRef.current)
        doc.head?.appendChild(styleEl)
      }

      const asElement = (target: EventTarget | null): Element | null => {
        if (!target || typeof target !== 'object') return null
        const candidate = target as Node
        if (candidate.nodeType === 1 && typeof (candidate as Element).closest === 'function') {
          return candidate as Element
        }
        if (candidate.parentElement && typeof candidate.parentElement.closest === 'function') {
          return candidate.parentElement
        }
        return null
      }

      const findSlot = (target: EventTarget | null): HTMLElement | null => {
        const el = asElement(target)
        if (!el) return null
        return el.closest('[data-uis-slot-id]') as HTMLElement | null
      }

      const findCompatibleSlot = (target: EventTarget | null, asset: DragAsset | null): HTMLElement | null => {
        if (!asset) return null
        let curr: Element | null = asElement(target)
        while (curr) {
          const kind = curr.getAttribute('data-uis-slot-kind') as SlotKind | null
          if (kind && isSlotCompatible(kind, asset)) {
            return curr as HTMLElement
          }
          curr = curr.parentElement
        }
        return null
      }

      let lastDropEl: HTMLElement | null = null
      const clearDropHighlight = () => {
        if (lastDropEl) {
          lastDropEl.classList.remove('uis-drop-hover')
          lastDropEl = null
        }
      }

      const handleMouseMove = (e: MouseEvent) => {
        if (modeRef.current !== 'modern' || interactRef.current) {
          setHoverBadge(null)
          return
        }
        const slot = findSlot(e.target)
        if (!slot || !stageRef.current) {
          setHoverBadge(null)
          return
        }
        const rect = slot.getBoundingClientRect()
        const iframeRect = iframe.getBoundingClientRect()
        const stageRect = stageRef.current.getBoundingClientRect()

        const kind = (slot.getAttribute('data-uis-slot-kind') as SlotKind) ?? 'button'
        const idHint = slot.getAttribute('id') ? `#${slot.getAttribute('id')}` : slot.tagName.toLowerCase()
        const kindLabel = kind.charAt(0).toUpperCase() + kind.slice(1)

        setHoverBadge({
          label: `${kindLabel} Slot · ${idHint}`,
          kind,
          top: Math.max(8, iframeRect.top - stageRect.top + rect.top - 24),
          left: Math.max(8, iframeRect.left - stageRect.left + rect.left),
        })
      }

      const handleMouseLeave = () => {
        setHoverBadge(null)
      }

      const handleClick = (e: MouseEvent) => {
        const el = asElement(e.target)

        // In Interact mode (or Legacy preview), execute real in-studio link & button navigation safely (no 404s!)
        if (interactRef.current) {
          const anchor = el?.closest('a[href]') as HTMLAnchorElement | null
          if (anchor) {
            const href = (anchor.getAttribute('href') ?? '').trim()
            if (href.startsWith('#')) {
              const targetId = href.slice(1)
              const targetEl = targetId ? doc.getElementById(targetId) : null
              if (targetEl) {
                e.preventDefault()
                targetEl.scrollIntoView({ behavior: 'smooth' })
              } else {
                e.preventDefault()
                onNoticeRef.current(`Anchor "${href}" clicked (preview mode).`)
              }
              return
            }
            if (/^mailto:/i.test(href) || /^https?:\/\//i.test(href)) {
              e.preventDefault()
              onNoticeRef.current(`External link blocked in sandbox preview: ${href}`)
              return
            }
            // Check if href matches one of the pages in the studio (e.g. login.html, dashboard.html, index.html)
            const normalizedHref = href.replace(/^\.\//, '').toLowerCase()
            const matched = pagesRef.current.find(
              (p) => p.filename.toLowerCase() === normalizedHref,
            )
            e.preventDefault()
            if (matched) {
              onNavigateRef.current(matched.id)
              onNoticeRef.current(`Navigated to ${matched.title} (${matched.filename}).`)
            } else {
              onNoticeRef.current(`Page "${href}" isn't imported yet — use + Import to add it.`)
            }
            return
          }

          const btn = el?.closest('button') as HTMLButtonElement | null
          if (btn && btn.type !== 'submit') {
            e.preventDefault()
            const label = (btn.textContent ?? '').replace(/\s+/g, ' ').trim() || btn.getAttribute('aria-label') || 'button'
            onNoticeRef.current(`Preview action: clicked "${label}".`)
          } else if (btn && btn.type === 'submit' && btn.closest('form')) {
            const form = btn.closest('form') as HTMLFormElement
            if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
              return // Let native HTML5 validation message show
            }
            e.preventDefault()
            e.stopPropagation()
            handleFormSubmit(form)
          }
          return
        }

        if (modeRef.current !== 'modern') return
        const slot = findSlot(e.target)
        if (slot) {
          e.preventDefault()
          e.stopPropagation()
          onSelectRef.current(slot.getAttribute('data-uis-slot-id'))
        } else {
          // Allow clicking empty canvas area to clear selection
          const link = el?.closest('a, button')
          if (link) {
            e.preventDefault()
          }
          onSelectRef.current(null)
        }
      }

      const handleFormSubmit = (form: HTMLFormElement | null) => {
        const emailInput = form?.querySelector('input[type="email"]') as HTMLInputElement | null
        const action = form?.getAttribute('action') || ''
        if (action.includes('login')) {
          const dash = pagesRef.current.find((p) => p.filename.toLowerCase().includes('dashboard'))
          onNoticeRef.current(
            `Signed in${emailInput?.value ? ` as ${emailInput.value}` : ''} (demo preview) — opened Dashboard.`,
          )
          if (dash) {
            onNavigateRef.current(dash.id)
          }
          return
        }
        if (emailInput?.value) {
          onNoticeRef.current(`Demo form submitted (${action || 'preview'}): ${emailInput.value} — no real network request sent.`)
        } else {
          onNoticeRef.current(`Demo form submitted (${action || 'preview'}) — intercepted cleanly in preview.`)
        }
      }

      const handleSubmit = (e: Event) => {
        e.preventDefault()
        e.stopPropagation()
        const form = asElement(e.target)?.closest('form') as HTMLFormElement | null
        handleFormSubmit(form)
      }

      const handleDragOver = (e: DragEvent) => {
        if (modeRef.current !== 'modern') return
        const asset = dragAssetRef.current
        e.preventDefault()
        if (e.dataTransfer) {
          e.dataTransfer.dropEffect = 'copy'
        }
        if (asset?.type === 'theme') {
          setIsThemeDraggingOver(true)
          clearDropHighlight()
          return
        }
        setIsThemeDraggingOver(false)
        const targetSlot = findCompatibleSlot(e.target, asset)
        if (targetSlot !== lastDropEl) {
          clearDropHighlight()
          if (targetSlot) {
            targetSlot.classList.add('uis-drop-hover')
            lastDropEl = targetSlot
          }
        }
      }

      const handleDragLeave = () => {
        clearDropHighlight()
        setIsThemeDraggingOver(false)
      }

      const handleDrop = (e: DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        clearDropHighlight()
        setIsThemeDraggingOver(false)
        if (modeRef.current !== 'modern') return

        let payload: DragAsset | null = dragAssetRef.current
        try {
          const raw =
            e.dataTransfer?.getData('application/x-uis-asset') ||
            e.dataTransfer?.getData('text/plain')
          if (raw) {
            const parsed = JSON.parse(raw) as DragAsset
            if (parsed?.type && parsed?.id) payload = parsed
          }
        } catch {
          // Fallback to dragAssetRef
        }
        if (!payload) return

        if (payload.type === 'theme') {
          onDropRef.current(payload, null)
          return
        }

        const targetSlot = findCompatibleSlot(e.target, payload)
        if (targetSlot) {
          const slotId = targetSlot.getAttribute('data-uis-slot-id')
          onDropRef.current(payload, slotId)
        } else if (payload.type === 'font') {
          // Dropping font anywhere on page applies globally!
          onDropRef.current(payload, null)
        }
      }

      doc.addEventListener('mousemove', handleMouseMove)
      doc.addEventListener('mouseleave', handleMouseLeave)
      doc.addEventListener('click', handleClick, true)
      doc.addEventListener('submit', handleSubmit, true)
      doc.addEventListener('dragover', handleDragOver)
      doc.addEventListener('dragleave', handleDragLeave)
      doc.addEventListener('drop', handleDrop)
    }

    writeAndBind()
  }, [html, mode])

  // Fast update of overlay highlight stylesheet without rewriting iframe document
  useEffect(() => {
    const doc = iframeRef.current?.contentDocument
    if (!doc || mode !== 'modern') return
    let styleEl = doc.getElementById('studio-overlay-styles') as HTMLStyleElement | null
    if (!styleEl) {
      styleEl = doc.createElement('style')
      styleEl.id = 'studio-overlay-styles'
      doc.head?.appendChild(styleEl)
    }
    styleEl.textContent = isInteractActive
      ? `::-webkit-scrollbar { width: 8px; height: 8px; } ::-webkit-scrollbar-track { background: rgba(15,23,42,0.4); } ::-webkit-scrollbar-thumb { background: rgba(100,116,139,0.45); border-radius: 9999px; }`
      : buildOverlayCss(selectedSlotId, activeDragAsset)
    if (!activeDragAsset) {
      doc.querySelectorAll('.uis-drop-hover').forEach((n) => n.classList.remove('uis-drop-hover'))
    }
  }, [selectedSlotId, activeDragAsset, mode, isInteractActive])

  const showThemeDropRing = isThemeDraggingOver && activeDragAsset?.type === 'theme'

  const handleOpenStandaloneTab = () => {
    const clean = html
      .replace(/<style[^>]*id=["']studio-overlay-styles["'][^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/\sdata-uis-[a-z-]+="[^"]*"/gi, '')
    const blob = new Blob([clean], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank', 'noopener,noreferrer')
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }

  return (
    <section
      ref={stageRef}
      className="flex-1 min-w-0 h-full canvas-stage-grid relative flex flex-col items-center overflow-hidden p-4"
    >
      {/* Top status strip */}
      {mode === 'legacy' ? (
        <div className="mb-3 px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-medium flex items-center gap-2 shrink-0">
          <Zap className="w-3.5 h-3.5" />
          <span>
            Previewing transpiled <strong>Legacy / Flash HTML</strong> — inline styles only, modern CSS stripped.
          </span>
          <button
            type="button"
            onClick={handleOpenStandaloneTab}
            className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/40 text-[10px] font-semibold text-amber-200 transition-colors"
            title="Open clean standalone Legacy HTML preview in a new browser tab"
          >
            <ExternalLink className="w-2.5 h-2.5" />
            <span>Open Tab</span>
          </button>
        </div>
      ) : activeDragAsset ? (
        <div className="mb-3 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center gap-2 shrink-0">
          <MousePointer2 className="w-3.5 h-3.5" />
          <span>
            {activeDragAsset.type === 'theme'
              ? 'Drop anywhere on the canvas to apply this color theme globally'
              : activeDragAsset.type === 'font'
                ? 'Drop on a heading/card slot, or anywhere on canvas to apply globally'
                : `Drop onto a highlighted ${activeDragAsset.type} slot (dashed green outline)`}
          </span>
        </div>
      ) : (
        <div className="mb-2 w-full flex items-center justify-between gap-2 text-[11px] text-slate-500 shrink-0 px-0.5">
          <div className="flex items-center gap-2 truncate">
            <span>{isInteractActive ? 'Interactive Preview' : 'Edit Canvas'} · {viewport.toUpperCase()}</span>
            <span className="text-slate-700 hidden sm:inline">•</span>
            <span className="hidden sm:inline truncate">
              {isInteractActive
                ? 'Click Sign In, links, or forms to test multi-page flow'
                : 'Click slots to swap · Drag assets from Hub'}
            </span>
          </div>
          <div
            className="flex items-center bg-[#0F1623] border border-[#1F2937] rounded-md p-0.5 shrink-0"
            role="group"
            aria-label="Canvas interaction mode"
          >
            <button
              type="button"
              onClick={() => setInteractionMode('edit')}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 transition-colors ${
                interactionMode === 'edit'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MousePointer2 className="w-2.5 h-2.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setInteractionMode('interact')
                onSelectSlot(null)
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 transition-colors ${
                interactionMode === 'interact'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Play className="w-2.5 h-2.5" />
              <span>Test Links</span>
            </button>
            <button
              type="button"
              onClick={handleOpenStandaloneTab}
              title="Open standalone preview in a new browser tab"
              aria-label="Open standalone preview in a new tab"
              className="px-1.5 py-0.5 rounded text-[10px] text-slate-400 hover:text-white hover:bg-[#1F2937] transition-colors"
            >
              <ExternalLink className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>
      )}

      {/* Iframe Container */}
      <div
        className={`flex-1 min-h-0 flex justify-center w-full transition-all duration-200 ${
          showThemeDropRing ? 'scale-[0.99]' : ''
        }`}
      >
        <div
          className={`h-full rounded-xl overflow-hidden border shadow-2xl shadow-black/50 bg-[#0b0f19] transition-all duration-200 ${
            showThemeDropRing
              ? 'border-emerald-400 ring-4 ring-emerald-500/20'
              : mode === 'legacy'
                ? 'border-amber-500/40'
                : 'border-[#1F2937]'
          }`}
          style={{ width: VIEWPORT_WIDTHS[viewport], maxWidth: '100%' }}
        >
          <iframe
            ref={iframeRef}
            title="Live HTML Preview Canvas"
            sandbox="allow-same-origin allow-scripts allow-forms"
            className="w-full h-full border-0 bg-white"
          />
        </div>
      </div>

      {/* Floating Slot Hover Badge (rendered in parent UI so never exported!) */}
      {hoverBadge && mode === 'modern' && !isInteractActive && !activeDragAsset && (
        <div
          className="pointer-events-none absolute z-30 px-2 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-semibold shadow-lg tracking-wide whitespace-nowrap"
          style={{ top: hoverBadge.top, left: hoverBadge.left }}
        >
          {hoverBadge.label}
        </div>
      )}
    </section>
  )
}

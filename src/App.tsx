import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import JSZip from 'jszip'
import { CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react'
import {
  BUTTON_ASSETS,
  CARD_ASSETS,
  getButtonById,
  getCardById,
  getFontById,
  getIconById,
  getThemeById,
} from './data/assetRegistry'
import { fetchIconifyIconAsset, getLucideIconAsset } from './engine/iconCatalog'
import { SEED_TEMPLATES } from './data/seedTemplates'
import { formatHtml } from './engine/htmlFormatter'
import {
  cleanHtmlForExport,
  ensureSlotTags,
  extractPreservedHooks,
  getSlotInfoById,
} from './engine/slotParser'
import {
  applyFontGlobally,
  applyFontToSlot,
  applyThemeGlobally,
  resetSlotToOriginal,
  swapButtonAsset,
  swapCardAsset,
  swapIconAsset,
  updateSlotInline,
  type SlotInlineEdits,
} from './engine/swapEngine'
import { transpileToLegacyHtml } from './engine/transpiler'
import { autoFixHtml, runReviewAgent } from './engine/reviewAgent'
import { TopToolbar } from './components/TopToolbar'
import { AssetHub } from './components/AssetHub'
import { LiveCanvas } from './components/LiveCanvas'
import { CodeEditorPane } from './components/CodeEditorPane'
import { RightInspector } from './components/RightInspector'
import { ImportModal } from './components/ImportModal'
import { ExportDiffModal } from './components/ExportDiffModal'
import { CustomAssetModal, type CustomAssetPack } from './components/CustomAssetModal'
import type {
  AssetTab,
  DragAsset,
  OutputMode,
  RightTab,
  StudioPage,
  ToastMessage,
  ViewportPreset,
  WorkspaceView,
} from './types'

const STORAGE_KEY = 'ui-swap-studio:pages:v1'
const ACTIVE_PAGE_KEY = 'ui-swap-studio:active-page:v1'
const CUSTOM_PACK_KEY = 'ui-swap-studio:custom-assets:v1'

function loadCustomPack(): CustomAssetPack {
  try {
    const raw = localStorage.getItem(CUSTOM_PACK_KEY)
    if (!raw) return { buttons: [], icons: [], cards: [] }
    const parsed = JSON.parse(raw) as Partial<CustomAssetPack>
    return {
      buttons: Array.isArray(parsed.buttons) ? parsed.buttons : [],
      icons: Array.isArray(parsed.icons) ? parsed.icons : [],
      cards: Array.isArray(parsed.cards) ? parsed.cards : [],
    }
  } catch {
    return { buttons: [], icons: [], cards: [] }
  }
}

function createInitialPages(): StudioPage[] {
  return SEED_TEMPLATES.map((tpl) => {
    const tagged = ensureSlotTags(tpl.html)
    return {
      ...tpl,
      html: tagged,
      originalHooks: extractPreservedHooks(tpl.originalHtml),
      past: [],
      future: [],
      updatedAt: Date.now(),
    }
  })
}

function loadPersistedPages(): StudioPage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialPages()
    const parsed = JSON.parse(raw) as StudioPage[]
    if (!Array.isArray(parsed) || parsed.length === 0) return createInitialPages()
    return parsed.map((p) => ({
      ...p,
      past: Array.isArray(p.past) ? p.past.slice(-20) : [],
      future: Array.isArray(p.future) ? p.future.slice(-20) : [],
    }))
  } catch {
    return createInitialPages()
  }
}

function downloadBlob(content: string | Blob, filename: string, mime = 'text/html;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function App() {
  const [pages, setPages] = useState<StudioPage[]>(loadPersistedPages)
  const [activePageId, setActivePageId] = useState<string>(() => {
    const saved = localStorage.getItem(ACTIVE_PAGE_KEY)
    const initial = loadPersistedPages()
    if (saved && initial.some((p) => p.id === saved)) return saved
    return initial[0].id
  })
  const [viewport, setViewport] = useState<ViewportPreset>('desktop')
  const [mode, setMode] = useState<OutputMode>('modern')
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>('visual')
  const [assetTab, setAssetTab] = useState<AssetTab>('buttons')
  const [assetSearchQuery, setAssetSearchQuery] = useState('')
  const [splitRatio, setSplitRatio] = useState(56) // % height for Live Canvas in Split mode
  const [rightTab, setRightTab] = useState<RightTab>('inspector')
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null)
  const [activeDragAsset, setActiveDragAsset] = useState<DragAsset | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [diffOpen, setDiffOpen] = useState(false)
  const [customModalOpen, setCustomModalOpen] = useState(false)
  const [customPack, setCustomPack] = useState<CustomAssetPack>(loadCustomPack)
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const centerPaneRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_PACK_KEY, JSON.stringify(customPack))
    } catch {
      // Ignore storage quota errors
    }
  }, [customPack])

  const pushToast = useCallback((type: ToastMessage['type'], text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setToasts((prev) => [...prev.slice(-2), { id, type, text }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3200)
  }, [])

  const activePage = useMemo(
    () => pages.find((p) => p.id === activePageId) ?? pages[0],
    [pages, activePageId],
  )

  // Persist to localStorage whenever pages or activePageId change
  useEffect(() => {
    try {
      const compact = pages.map((p) => ({
        ...p,
        past: p.past.slice(-15),
        future: p.future.slice(-15),
      }))
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compact))
      localStorage.setItem(ACTIVE_PAGE_KEY, activePage.id)
    } catch {
      // Ignore quota errors gracefully
    }
  }, [pages, activePage.id])

  const selectedSlot = useMemo(() => {
    if (!selectedSlotId) return null
    const slot = getSlotInfoById(activePage.html, selectedSlotId)
    if (!slot) return null
    // Re-derive applied asset metadata from scoped class names if user edited clean HTML in CodeMirror
    if (!slot.appliedAssetName) {
      const matchedBtn = [...customPack.buttons, ...BUTTON_ASSETS].find((b) =>
        slot.classes.includes(b.className),
      )
      if (matchedBtn) {
        return {
          ...slot,
          appliedAssetId: matchedBtn.id,
          appliedAssetName: matchedBtn.name,
          appliedAssetSource: matchedBtn.source,
        }
      }
      const matchedCard = [...customPack.cards, ...CARD_ASSETS].find((c) =>
        slot.classes.includes(c.className),
      )
      if (matchedCard) {
        return {
          ...slot,
          appliedAssetId: matchedCard.id,
          appliedAssetName: matchedCard.name,
          appliedAssetSource: matchedCard.source,
        }
      }
    }
    return slot
  }, [activePage.html, selectedSlotId, customPack.buttons, customPack.cards])

  const linkedPage = useMemo(() => {
    const href = selectedSlot?.href?.replace(/^\.\//, '').toLowerCase()
    if (!href) return null
    const found = pages.find((p) => p.filename.toLowerCase() === href)
    return found ? { id: found.id, filename: found.filename, title: found.title } : null
  }, [selectedSlot?.href, pages])

  const modernExportHtml = useMemo(
    () => formatHtml(cleanHtmlForExport(activePage.html)),
    [activePage.html],
  )

  const transpileReport = useMemo(
    () => transpileToLegacyHtml(activePage.html),
    [activePage.html],
  )

  const formattedLegacyHtml = useMemo(
    () => formatHtml(transpileReport.html),
    [transpileReport.html],
  )

  const reviewReport = useMemo(
    () =>
      runReviewAgent(
        mode === 'legacy' ? transpileReport.html : activePage.html,
        activePage.originalHooks,
        mode,
      ),
    [activePage.html, activePage.originalHooks, mode, transpileReport.html],
  )

  const commitPageHtml = useCallback(
    (
      pageId: string,
      nextHtml: string,
      extra?: Partial<Pick<StudioPage, 'activeThemeId' | 'activeFontId'>>,
    ) => {
      setPages((prev) =>
        prev.map((page) => {
          if (page.id !== pageId) return page
          if (page.html === nextHtml && !extra) return page
          return {
            ...page,
            ...extra,
            past: [...page.past.slice(-24), page.html],
            future: [],
            html: nextHtml,
            updatedAt: Date.now(),
          }
        }),
      )
    },
    [],
  )

  const handleUndo = useCallback(() => {
    setPages((prev) =>
      prev.map((p) => {
        if (p.id !== activePage.id || p.past.length === 0) return p
        const previous = p.past[p.past.length - 1]
        return {
          ...p,
          html: previous,
          past: p.past.slice(0, -1),
          future: [p.html, ...p.future].slice(0, 25),
          updatedAt: Date.now(),
        }
      }),
    )
    pushToast('info', 'Undid last change.')
  }, [activePage.id, pushToast])

  const handleRedo = useCallback(() => {
    setPages((prev) =>
      prev.map((p) => {
        if (p.id !== activePage.id || p.future.length === 0) return p
        const next = p.future[0]
        return {
          ...p,
          html: next,
          past: [...p.past, p.html].slice(-25),
          future: p.future.slice(1),
          updatedAt: Date.now(),
        }
      }),
    )
    pushToast('info', 'Redid change.')
  }, [activePage.id, pushToast])

  // Global keyboard shortcuts (Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      if (inInput) return

      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault()
        handleUndo()
      } else if ((mod && e.key.toLowerCase() === 'z' && e.shiftKey) || (mod && e.key.toLowerCase() === 'y')) {
        e.preventDefault()
        handleRedo()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleUndo, handleRedo])

  const applyAssetToCanvas = useCallback(
    (asset: DragAsset, slotId: string | null, scope: 'page' | 'all' = 'page') => {
      if (asset.type === 'theme') {
        const theme = getThemeById(asset.id)
        if (!theme) return
        if (scope === 'all') {
          setPages((prev) =>
            prev.map((p) => ({
              ...p,
              past: [...p.past.slice(-24), p.html],
              future: [],
              html: applyThemeGlobally(p.html, theme).html,
              activeThemeId: theme.id,
              updatedAt: Date.now(),
            })),
          )
          pushToast('success', `Applied "${theme.name}" theme to all ${pages.length} pages.`)
        } else {
          const res = applyThemeGlobally(activePage.html, theme)
          commitPageHtml(activePage.id, res.html, { activeThemeId: theme.id })
          pushToast('success', res.message)
        }
        return
      }

      if (asset.type === 'font') {
        const font = getFontById(asset.id)
        if (!font) return
        if (slotId) {
          const res = applyFontToSlot(activePage.html, slotId, font)
          commitPageHtml(activePage.id, res.html)
          setSelectedSlotId(slotId)
          pushToast('success', res.message)
        } else if (scope === 'all') {
          setPages((prev) =>
            prev.map((p) => ({
              ...p,
              past: [...p.past.slice(-24), p.html],
              future: [],
              html: applyFontGlobally(p.html, font).html,
              activeFontId: font.id,
              updatedAt: Date.now(),
            })),
          )
          pushToast('success', `Applied "${font.name}" font to all ${pages.length} pages.`)
        } else {
          const res = applyFontGlobally(activePage.html, font)
          commitPageHtml(activePage.id, res.html, { activeFontId: font.id })
          pushToast('success', res.message)
        }
        return
      }

      if (!slotId) {
        pushToast('warning', `Drop this ${asset.type} onto a matching slot in the canvas.`)
        return
      }

      if (asset.type === 'button') {
        const btn =
          getButtonById(asset.id) ??
          customPack.buttons.find((b) => b.id === asset.id)
        if (!btn) return
        const res = swapButtonAsset(activePage.html, slotId, btn)
        commitPageHtml(activePage.id, res.html)
        setSelectedSlotId(slotId)
        setRightTab('inspector')
        pushToast('success', res.message)
      } else if (asset.type === 'icon') {
        if (asset.id.startsWith('iconify:')) {
          const iconName = asset.id.slice('iconify:'.length)
          void fetchIconifyIconAsset(iconName).then((fetched) => {
            if (!fetched) {
              pushToast('error', `Could not fetch Iconify icon "${iconName}".`)
              return
            }
            const res = swapIconAsset(activePage.html, slotId, fetched)
            commitPageHtml(activePage.id, res.html)
            setSelectedSlotId(slotId)
            setRightTab('inspector')
            pushToast('success', res.message)
          })
          return
        }
        const icon =
          getIconById(asset.id) ??
          getLucideIconAsset(asset.id) ??
          customPack.icons.find((i) => i.id === asset.id)
        if (!icon) return
        const res = swapIconAsset(activePage.html, slotId, icon)
        commitPageHtml(activePage.id, res.html)
        setSelectedSlotId(slotId)
        setRightTab('inspector')
        pushToast('success', res.message)
      } else if (asset.type === 'card') {
        const card =
          getCardById(asset.id) ??
          customPack.cards.find((c) => c.id === asset.id)
        if (!card) return
        const res = swapCardAsset(activePage.html, slotId, card)
        commitPageHtml(activePage.id, res.html)
        setSelectedSlotId(slotId)
        setRightTab('inspector')
        pushToast('success', res.message)
      }
    },
    [activePage, commitPageHtml, customPack, pages.length, pushToast],
  )

  const handleEditSlot = useCallback(
    (slotId: string, edits: SlotInlineEdits) => {
      const res = updateSlotInline(activePage.html, slotId, edits)
      commitPageHtml(activePage.id, res.html)
      pushToast('success', res.message)
    },
    [activePage.html, activePage.id, commitPageHtml, pushToast],
  )

  const handleResetSlot = useCallback(
    (slotId: string) => {
      const res = resetSlotToOriginal(activePage.html, activePage.originalHtml, slotId)
      commitPageHtml(activePage.id, res.html)
      pushToast('info', res.message)
    },
    [activePage.html, activePage.id, activePage.originalHtml, commitPageHtml, pushToast],
  )

  const handleAutoFix = useCallback(() => {
    const result = autoFixHtml(activePage.html)
    if (result.fixedCount === 0) {
      pushToast('info', 'No auto-fixable issues found.')
      return
    }
    commitPageHtml(activePage.id, ensureSlotTags(result.html))
    pushToast(
      'success',
      `Auto-fixed ${result.fixedCount} issue(s): ${result.actions.slice(0, 2).join(', ')}`,
    )
  }, [activePage.html, activePage.id, commitPageHtml, pushToast])

  const handleImportPage = useCallback(
    (title: string, filename: string, rawHtml: string) => {
      const tagged = ensureSlotTags(rawHtml)
      const id = `page-${Date.now()}`
      const newPage: StudioPage = {
        id,
        title,
        filename,
        originalHtml: rawHtml,
        html: tagged,
        originalHooks: extractPreservedHooks(rawHtml),
        past: [],
        future: [],
        updatedAt: Date.now(),
      }
      setPages((prev) => [...prev, newPage])
      setActivePageId(id)
      setMode('modern')
      setSelectedSlotId(null)
      pushToast('success', `Imported "${title}" (${newPage.originalHooks.length} hooks tracked).`)
    },
    [pushToast],
  )

  const handleDeletePage = useCallback(
    (pageId: string) => {
      setPages((prev) => {
        if (prev.length <= 1) return prev
        const remaining = prev.filter((p) => p.id !== pageId)
        if (activePageId === pageId) {
          setActivePageId(remaining[0].id)
        }
        return remaining
      })
      pushToast('info', 'Page removed from workspace.')
    },
    [activePageId, pushToast],
  )

  const handleApplyDevCode = useCallback(
    (editedHtml: string) => {
      try {
        const tagged = ensureSlotTags(editedHtml)
        commitPageHtml(activePage.id, tagged)
      } catch {
        pushToast('warning', 'Could not parse HTML snippet — check for unclosed tags.')
      }
    },
    [activePage.id, commitPageHtml, pushToast],
  )

  const handleResetPage = useCallback(() => {
    const resetHtml = ensureSlotTags(activePage.originalHtml)
    commitPageHtml(activePage.id, resetHtml)
    setSelectedSlotId(null)
    pushToast('info', `Reset ${activePage.filename} to original starter HTML. (Undoable)`)
  }, [activePage.id, activePage.originalHtml, activePage.filename, commitPageHtml, pushToast])

  const startSplitDrag = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    const container = centerPaneRef.current
    if (!container) return
    const onMove = (moveEvent: MouseEvent) => {
      const rect = container.getBoundingClientRect()
      const pct = ((moveEvent.clientY - rect.top) / rect.height) * 100
      setSplitRatio(Math.min(80, Math.max(20, pct)))
    }
    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }, [])

  const handleDownloadSingle = useCallback(
    (targetMode: OutputMode) => {
      const output = targetMode === 'legacy' ? formattedLegacyHtml : modernExportHtml
      const outName =
        targetMode === 'legacy'
          ? activePage.filename.replace(/\.html?$/i, '.legacy.html')
          : activePage.filename
      downloadBlob(output, outName)
      pushToast('success', `Downloaded ${outName}.`)
    },
    [activePage.filename, formattedLegacyHtml, modernExportHtml, pushToast],
  )

  const handleDownloadZip = useCallback(
    async (targetMode: OutputMode) => {
      const zip = new JSZip()
      for (const page of pages) {
        const out =
          targetMode === 'legacy'
            ? formatHtml(transpileToLegacyHtml(page.html).html)
            : formatHtml(cleanHtmlForExport(page.html))
        const name =
          targetMode === 'legacy'
            ? page.filename.replace(/\.html?$/i, '.legacy.html')
            : page.filename
        zip.file(name, out)
      }
      const blob = await zip.generateAsync({ type: 'blob' })
      downloadBlob(
        blob,
        `ui-swap-studio-${targetMode}-export.zip`,
        'application/zip',
      )
      pushToast('success', `Exported ${pages.length} pages as ${targetMode} ZIP bundle.`)
    },
    [pages, pushToast],
  )

  const handleSelectSlotWithAutoTab = useCallback(
    (slotId: string | null) => {
      setSelectedSlotId(slotId)
      if (!slotId) return
      setRightTab('inspector')
      const info = getSlotInfoById(activePage.html, slotId)
      if (!info) return
      const nextTab: AssetTab | null =
        info.kind === 'button'
          ? 'buttons'
          : info.kind === 'icon'
            ? 'icons'
            : info.kind === 'heading'
              ? 'fonts'
              : info.kind === 'card'
                ? 'cards'
                : null
      if (nextTab && nextTab !== assetTab) {
        setAssetTab(nextTab)
        setAssetSearchQuery('')
      }
    },
    [activePage.html, assetTab],
  )

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0B0F19] text-slate-100 overflow-hidden">
      <TopToolbar
        pages={pages}
        activePage={activePage}
        viewport={viewport}
        mode={mode}
        workspaceView={workspaceView}
        canUndo={activePage.past.length > 0}
        canRedo={activePage.future.length > 0}
        reviewScore={reviewReport.score}
        onSelectPage={(id) => {
          setActivePageId(id)
          setSelectedSlotId(null)
        }}
        onDeletePage={handleDeletePage}
        onOpenImport={() => setImportOpen(true)}
        onChangeViewport={setViewport}
        onChangeMode={(m) => {
          setMode(m)
          setSelectedSlotId(null)
          if (m === 'legacy') {
            setRightTab('transpiler')
            pushToast('info', 'Switched to Legacy / Flash HTML transpiled preview.')
          }
        }}
        onChangeWorkspaceView={setWorkspaceView}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onRunReview={() => {
          setRightTab('review')
          pushToast('info', `Agent Review complete: ${reviewReport.score}% readiness score.`)
        }}
        onOpenDiff={() => setDiffOpen(true)}
        onQuickExport={() => setDiffOpen(true)}
      />

      {/* Main 3-Pane Workbench */}
      <main className="flex-1 min-h-0 flex overflow-hidden">
        <AssetHub
          activeTab={assetTab}
          onChangeTab={setAssetTab}
          searchQuery={assetSearchQuery}
          onChangeSearchQuery={setAssetSearchQuery}
          activeThemeId={activePage.activeThemeId}
          activeFontId={activePage.activeFontId}
          selectedSlotKind={selectedSlot?.kind ?? null}
          customPack={customPack}
          onOpenCustomModal={() => setCustomModalOpen(true)}
          onDeleteCustomAsset={(kind, id) => {
            setCustomPack((prev) => ({
              buttons: kind === 'button' ? prev.buttons.filter((b) => b.id !== id) : prev.buttons,
              icons: kind === 'icon' ? prev.icons.filter((i) => i.id !== id) : prev.icons,
              cards: kind === 'card' ? prev.cards.filter((c) => c.id !== id) : prev.cards,
            }))
            pushToast('info', 'Removed custom asset from registry.')
          }}
          onDragStartAsset={setActiveDragAsset}
          onQuickApplyAsset={(asset, scope) => {
            if (asset.type === 'theme') {
              applyAssetToCanvas(asset, null, scope ?? 'page')
            } else if (asset.type === 'font') {
              applyAssetToCanvas(asset, null, scope ?? 'page')
            } else {
              applyAssetToCanvas(asset, selectedSlotId, scope ?? 'page')
            }
          }}
        />

        {/* Center Pane: Visual Canvas, Split (Preview + Live Dev Code), or Full Code Editor */}
        <div ref={centerPaneRef} className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
          {workspaceView !== 'code' && (
            <div
              className="min-h-0 w-full flex"
              style={workspaceView === 'split' ? { height: `${splitRatio}%` } : { height: '100%' }}
            >
              <LiveCanvas
                html={mode === 'legacy' ? transpileReport.html : activePage.html}
                mode={mode}
                viewport={viewport}
                selectedSlotId={selectedSlotId}
                activeDragAsset={activeDragAsset}
                pages={pages.map((p) => ({ id: p.id, filename: p.filename, title: p.title }))}
                onSelectSlot={handleSelectSlotWithAutoTab}
                onDropAssetOnSlot={(asset, slotId) => {
                  setActiveDragAsset(null)
                  applyAssetToCanvas(asset, slotId, 'page')
                }}
                onNavigatePage={(pageId) => {
                  setActivePageId(pageId)
                  setSelectedSlotId(null)
                }}
                onPreviewNotice={(msg) => pushToast('info', msg)}
              />
            </div>
          )}

          {workspaceView === 'split' && (
            <div
              onMouseDown={startSplitDrag}
              role="separator"
              aria-orientation="horizontal"
              title="Drag to resize Preview / Code Editor"
              className="h-1.5 shrink-0 bg-[#151c2c] hover:bg-indigo-500/60 border-y border-[#1F2937] cursor-row-resize transition-colors flex items-center justify-center"
            >
              <span className="w-10 h-0.5 rounded-full bg-slate-600" />
            </div>
          )}

          {workspaceView !== 'visual' && (
            <div
              className="min-h-0 w-full flex"
              style={
                workspaceView === 'split'
                  ? { height: `calc(${100 - splitRatio}% - 6px)` }
                  : { height: '100%' }
              }
            >
              <CodeEditorPane
                code={mode === 'legacy' ? formattedLegacyHtml : modernExportHtml}
                filename={
                  mode === 'legacy'
                    ? activePage.filename.replace(/\.html?$/i, '.legacy.html')
                    : activePage.filename
                }
                mode={mode}
                selectedSlot={selectedSlot}
                onApplyCode={handleApplyDevCode}
                onResetPage={handleResetPage}
                onSwitchToModern={() => setMode('modern')}
                onDownloadPage={() => handleDownloadSingle(mode)}
              />
            </div>
          )}
        </div>

        <RightInspector
          activeTab={rightTab}
          onChangeTab={setRightTab}
          selectedSlot={selectedSlot}
          linkedPage={linkedPage}
          mode={mode}
          reviewReport={reviewReport}
          transpileReport={transpileReport}
          onEditSlot={handleEditSlot}
          onResetSlot={handleResetSlot}
          onNavigatePage={(pageId) => {
            setActivePageId(pageId)
            setSelectedSlotId(null)
          }}
          onRunReview={() =>
            pushToast('info', `Re-audited ${activePage.filename}: ${reviewReport.score}% score.`)
          }
          onAutoFix={handleAutoFix}
          onOpenDiff={() => setDiffOpen(true)}
        />
      </main>

      {/* Modals */}
      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImportPage}
      />

      <ExportDiffModal
        key={`${diffOpen}-${mode}-${activePage.id}`}
        open={diffOpen}
        activePage={activePage}
        originalHtml={activePage.originalHtml}
        modernExportHtml={modernExportHtml}
        legacyExportHtml={formattedLegacyHtml}
        mode={mode}
        onClose={() => setDiffOpen(false)}
        onDownloadSingle={handleDownloadSingle}
        onDownloadZip={handleDownloadZip}
      />

      <CustomAssetModal
        open={customModalOpen}
        customPack={customPack}
        onClose={() => setCustomModalOpen(false)}
        onSaveButton={(btn) => {
          setCustomPack((prev) => ({ ...prev, buttons: [btn, ...prev.buttons] }))
          setAssetTab('buttons')
          pushToast('success', `Saved custom button "${btn.name}" to Asset Hub.`)
        }}
        onSaveIcon={(icon) => {
          setCustomPack((prev) => ({ ...prev, icons: [icon, ...prev.icons] }))
          setAssetTab('icons')
          pushToast('success', `Saved custom icon "${icon.name}" to Asset Hub.`)
        }}
        onSaveCard={(card) => {
          setCustomPack((prev) => ({ ...prev, cards: [card, ...prev.cards] }))
          setAssetTab('cards')
          pushToast('success', `Saved custom card "${card.name}" to Asset Hub.`)
        }}
        onImportPack={(pack) => {
          setCustomPack((prev) => ({
            buttons: [...pack.buttons, ...prev.buttons],
            icons: [...pack.icons, ...prev.icons],
            cards: [...pack.cards, ...prev.cards],
          }))
          const count = pack.buttons.length + pack.icons.length + pack.cards.length
          pushToast('success', `Imported ${count} custom asset(s) from JSON pack.`)
        }}
      />

      {/* Toast Stack */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2 items-center pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-3.5 py-2 rounded-lg border shadow-xl text-xs font-medium flex items-center gap-2 backdrop-blur-md ${
              toast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
                : toast.type === 'warning'
                  ? 'bg-amber-950/90 border-amber-500/40 text-amber-200'
                  : toast.type === 'error'
                    ? 'bg-rose-950/90 border-rose-500/40 text-rose-200'
                    : 'bg-slate-900/95 border-indigo-500/40 text-slate-100'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
            {toast.type === 'warning' && <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
            {toast.type === 'error' && <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
            {toast.type === 'info' && <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { EditorState, Compartment } from '@codemirror/state'
import { EditorView, keymap } from '@codemirror/view'
import { basicSetup } from 'codemirror'
import { html } from '@codemirror/lang-html'
import { oneDark } from '@codemirror/theme-one-dark'
import { openSearchPanel } from '@codemirror/search'
import {
  Check,
  Code2,
  Copy,
  Crosshair,
  Download,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react'
import { formatHtml } from '../engine/htmlFormatter'
import type { OutputMode, SlotInfo } from '../types'

interface CodeEditorPaneProps {
  code: string
  filename: string
  mode: OutputMode
  selectedSlot: SlotInfo | null
  onApplyCode: (newHtml: string) => void
  onResetPage: () => void
  onSwitchToModern: () => void
  onDownloadPage: () => void
}

const studioEditorTheme = EditorView.theme({
  '&': {
    height: '100%',
    backgroundColor: '#070b12',
    fontSize: '12px',
  },
  '.cm-scroller': {
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
    lineHeight: '1.6',
    overflow: 'auto',
  },
  '.cm-gutters': {
    backgroundColor: '#090d16',
    color: '#475569',
    borderRight: '1px solid #1a2232',
  },
  '.cm-activeLineGutter': {
    backgroundColor: '#111827',
    color: '#a5b4fc',
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(99, 102, 241, 0.06)',
  },
  '.cm-selectionBackground, ::selection': {
    backgroundColor: 'rgba(99, 102, 241, 0.28) !important',
  },
  '.cm-cursor': {
    borderLeftColor: '#818cf8',
  },
  '.cm-panels': {
    backgroundColor: '#0F1623',
    color: '#e2e8f0',
    borderColor: '#1F2937',
  },
  '.cm-search input': {
    backgroundColor: '#0B0F19',
    border: '1px solid #334155',
    borderRadius: '4px',
    color: '#f1f5f9',
  },
  '.cm-search button': {
    backgroundImage: 'none',
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '4px',
    color: '#e2e8f0',
  },
})

export function CodeEditorPane({
  code,
  filename,
  mode,
  selectedSlot,
  onApplyCode,
  onResetPage,
  onSwitchToModern,
  onDownloadPage,
}: CodeEditorPaneProps) {
  const isReadOnly = mode === 'legacy'

  const [autoSync, setAutoSync] = useState(true)
  const [isDirty, setIsDirty] = useState(false)
  const [copied, setCopied] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const [stats, setStats] = useState(() => ({
    lines: code.split('\n').length,
    bytes: new Blob([code]).size,
  }))

  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const readOnlyCompartment = useMemo(() => new Compartment(), [])
  const debounceRef = useRef<number | null>(null)
  const isApplyingExternalRef = useRef(false)
  const autoSyncRef = useRef(autoSync)
  const isReadOnlyRef = useRef(isReadOnly)
  const onApplyRef = useRef(onApplyCode)

  useEffect(() => {
    autoSyncRef.current = autoSync
    isReadOnlyRef.current = isReadOnly
    onApplyRef.current = onApplyCode
  }, [autoSync, isReadOnly, onApplyCode])

  const pushCurrentDoc = useCallback(() => {
    const view = viewRef.current
    if (!view || isReadOnlyRef.current) return
    if (debounceRef.current) window.clearTimeout(debounceRef.current)
    const text = view.state.doc.toString()
    setIsDirty(false)
    onApplyRef.current(text)
  }, [])

  // Initialize CodeMirror 6 once
  useEffect(() => {
    if (!containerRef.current) return

    const saveKeymap = keymap.of([
      {
        key: 'Mod-s',
        run: () => {
          pushCurrentDoc()
          return true
        },
      },
    ])

    const updateListener = EditorView.updateListener.of((update) => {
      if (!update.docChanged) return
      const text = update.state.doc.toString()
      setStats({
        lines: update.state.doc.lines,
        bytes: new Blob([text]).size,
      })

      if (isApplyingExternalRef.current || isReadOnlyRef.current) return

      setIsDirty(true)
      if (autoSyncRef.current) {
        if (debounceRef.current) window.clearTimeout(debounceRef.current)
        debounceRef.current = window.setTimeout(() => {
          setIsDirty(false)
          onApplyRef.current(text)
        }, 450)
      }
    })

    const state = EditorState.create({
      doc: code,
      extensions: [
        basicSetup,
        html(),
        oneDark,
        studioEditorTheme,
        readOnlyCompartment.of([
          EditorState.readOnly.of(isReadOnlyRef.current),
          EditorView.editable.of(!isReadOnlyRef.current),
        ]),
        saveKeymap,
        updateListener,
        EditorView.lineWrapping,
      ],
    })

    const view = new EditorView({
      state,
      parent: containerRef.current,
    })
    viewRef.current = view

    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current)
      view.destroy()
      viewRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync read-only state dynamically when toggling Modern / Legacy
  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    view.dispatch({
      effects: readOnlyCompartment.reconfigure([
        EditorState.readOnly.of(isReadOnly),
        EditorView.editable.of(!isReadOnly),
      ]),
    })
  }, [isReadOnly, readOnlyCompartment])

  // Sync external code changes (visual swaps, Undo/Redo, page switches, Legacy toggle)
  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const current = view.state.doc.toString()
    if (current === code) return

    isApplyingExternalRef.current = true
    view.dispatch({
      changes: { from: 0, to: current.length, insert: code },
    })
    isApplyingExternalRef.current = false
  }, [code])

  const handleFormat = () => {
    const view = viewRef.current
    if (!view || isReadOnly) return
    const current = view.state.doc.toString()
    const formatted = formatHtml(current)
    isApplyingExternalRef.current = true
    view.dispatch({
      changes: { from: 0, to: current.length, insert: formatted },
    })
    isApplyingExternalRef.current = false
    setIsDirty(false)
    onApplyCode(formatted)
  }

  const handleCopy = async () => {
    const text = viewRef.current?.state.doc.toString() ?? code
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  const handleOpenFind = () => {
    const view = viewRef.current
    if (!view) return
    view.focus()
    openSearchPanel(view)
  }

  const handleJumpToSelectedSlot = () => {
    const view = viewRef.current
    if (!view || !selectedSlot) return
    const docText = view.state.doc.toString()
    const candidates = [
      selectedSlot.id ? `id="${selectedSlot.id}"` : '',
      selectedSlot.appliedAssetId ? selectedSlot.appliedAssetId : '',
      selectedSlot.text ? selectedSlot.text.slice(0, 28) : '',
      `<${selectedSlot.tag}`,
    ].filter(Boolean)

    for (const needle of candidates) {
      const idx = docText.indexOf(needle)
      if (idx !== -1) {
        view.focus()
        view.dispatch({
          selection: { anchor: idx, head: idx + needle.length },
          effects: EditorView.scrollIntoView(idx, { y: 'center' }),
        })
        return
      }
    }
  }

  const byteLabel = (stats.bytes / 1024).toFixed(1)

  return (
    <div className="flex flex-col h-full min-h-0 w-full bg-[#070b12] border-t border-[#1F2937] select-text">
      {/* Editor Toolbar */}
      <div className="h-9 shrink-0 px-3 bg-[#0F1623] border-b border-[#1F2937] flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
            <Code2 className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-mono">{filename}</span>
            <span className="hidden lg:inline text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              CodeMirror 6
            </span>
          </div>

          {isReadOnly ? (
            <button
              type="button"
              onClick={onSwitchToModern}
              className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[10px] font-semibold hover:bg-amber-500/25 transition-colors"
              title="Legacy / Flash output is generated automatically. Click to switch back to editable Modern HTML."
            >
              <Zap className="w-2.5 h-2.5" />
              <span>Transpiled (Read-only) · Edit Modern</span>
            </button>
          ) : (
            <>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                  isDirty
                    ? 'text-amber-300 bg-amber-500/10 border-amber-500/30'
                    : 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30'
                }`}
              >
                {isDirty ? 'Editing...' : 'Synced'}
              </span>
              <label
                className="hidden sm:flex items-center gap-1 text-[10px] text-slate-400 cursor-pointer select-none"
                title="Automatically push code edits to the live preview canvas"
              >
                <input
                  type="checkbox"
                  checked={autoSync}
                  onChange={(e) => setAutoSync(e.target.checked)}
                  className="accent-indigo-500 rounded w-3 h-3"
                />
                <span>Live Sync</span>
              </label>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {!isReadOnly && !autoSync && (
            <button
              type="button"
              onClick={pushCurrentDoc}
              disabled={!isDirty}
              className="flex items-center gap-1 px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-[10px] font-semibold text-white transition-colors"
              title="Apply changes to preview (Ctrl+S)"
            >
              <Play className="w-2.5 h-2.5" />
              <span>Apply</span>
            </button>
          )}

          {selectedSlot && (
            <button
              type="button"
              onClick={handleJumpToSelectedSlot}
              className="flex items-center gap-1 px-2 py-1 rounded border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] text-[10px] font-medium text-indigo-300 transition-colors"
              title={`Scroll to #${selectedSlot.id || selectedSlot.slotId} in code`}
            >
              <Crosshair className="w-3 h-3" />
              <span className="hidden md:inline">Jump to Slot</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenFind}
            className="p-1 rounded border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] text-slate-300 transition-colors"
            title="Find & Replace (Ctrl+F)"
            aria-label="Find in code"
          >
            <Search className="w-3 h-3" />
          </button>

          {!isReadOnly && (
            <button
              type="button"
              onClick={handleFormat}
              className="flex items-center gap-1 px-2 py-1 rounded border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] text-[10px] font-medium text-slate-200 transition-colors"
              title="Format / Prettify HTML"
            >
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <span className="hidden sm:inline">Format</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 px-2 py-1 rounded border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] text-[10px] font-medium text-slate-200 transition-colors"
            title="Copy HTML"
          >
            {copied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPage}
            className="p-1 rounded border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] text-slate-300 transition-colors"
            title="Download HTML file"
            aria-label="Download HTML file"
          >
            <Download className="w-3 h-3" />
          </button>

          {!isReadOnly && (
            confirmReset ? (
              <div className="flex items-center gap-1 pl-1">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false)
                    onResetPage()
                  }}
                  className="px-1.5 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-[10px] font-semibold text-white"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-1.5 py-0.5 rounded bg-[#1F2937] text-[10px] text-slate-300"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="p-1 rounded border border-[#1F2937] bg-[#161e2e] hover:bg-rose-500/20 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 transition-colors"
                title="Reset entire page to original imported HTML (undoable)"
                aria-label="Reset page to original"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )
          )}
        </div>
      </div>

      {/* CodeMirror 6 Mount */}
      <div
        ref={containerRef}
        className="flex-1 min-h-0 w-full overflow-hidden"
        aria-label="HTML template code editor"
      />

      {/* Status Footer */}
      <div className="h-6 shrink-0 px-3 bg-[#0F1623] border-t border-[#1F2937] flex items-center justify-between text-[10px] font-mono text-slate-500">
        <div className="flex items-center gap-3">
          <span>HTML / CSS</span>
          <span>{stats.lines} lines</span>
          <span>{byteLabel} KB</span>
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <span>Ctrl+F: Find/Replace</span>
          <span>Tab: Indent</span>
          {!isReadOnly && <span>Ctrl+S: Apply</span>}
        </div>
      </div>
    </div>
  )
}

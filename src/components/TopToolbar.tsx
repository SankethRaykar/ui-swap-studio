import {
  Code2,
  Columns2,
  Download,
  Eye,
  Layers,
  Monitor,
  Plus,
  Redo2,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  Zap,
} from 'lucide-react'
import type { OutputMode, StudioPage, ViewportPreset, WorkspaceView } from '../types'

interface TopToolbarProps {
  pages: StudioPage[]
  activePage: StudioPage
  viewport: ViewportPreset
  mode: OutputMode
  workspaceView: WorkspaceView
  canUndo: boolean
  canRedo: boolean
  reviewScore: number
  onSelectPage: (pageId: string) => void
  onDeletePage: (pageId: string) => void
  onOpenImport: () => void
  onChangeViewport: (vp: ViewportPreset) => void
  onChangeMode: (mode: OutputMode) => void
  onChangeWorkspaceView: (view: WorkspaceView) => void
  onUndo: () => void
  onRedo: () => void
  onRunReview: () => void
  onOpenDiff: () => void
  onQuickExport: () => void
}

export function TopToolbar({
  pages,
  activePage,
  viewport,
  mode,
  workspaceView,
  canUndo,
  canRedo,
  reviewScore,
  onSelectPage,
  onDeletePage,
  onOpenImport,
  onChangeViewport,
  onChangeMode,
  onChangeWorkspaceView,
  onUndo,
  onRedo,
  onRunReview,
  onOpenDiff,
  onQuickExport,
}: TopToolbarProps) {
  const scoreColor =
    reviewScore >= 85
      ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
      : reviewScore >= 65
        ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
        : 'text-rose-400 bg-rose-500/10 border-rose-500/30'

  return (
    <header className="h-14 shrink-0 border-b border-[#1F2937] bg-[#0F1623] px-3 flex items-center justify-between gap-2 select-none z-20">
      {/* Left: Brand + Page Switcher */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 shrink-0 pr-2 border-r border-[#1F2937]">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Layers className="w-3.5 h-3.5 text-white" />
          </div>
          <div className="leading-tight hidden sm:block">
            <div className="text-[12px] font-bold tracking-tight text-slate-100 whitespace-nowrap">
              UI Swap Studio
            </div>
            <div className="text-[9px] font-medium text-indigo-400 tracking-wide uppercase hidden 2xl:block whitespace-nowrap">
              HTML &amp; Flash Transpiler
            </div>
          </div>
        </div>

        {/* Page Tabs (scrollable) + Pinned Import button */}
        <div className="flex items-center gap-1 min-w-0">
          <div className="flex items-center gap-0.5 overflow-x-auto max-w-[180px] lg:max-w-[260px] xl:max-w-[350px] py-1">
            {pages.map((page) => {
              const isActive = page.id === activePage.id
              return (
                <div
                  key={page.id}
                  className={`group flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors shrink-0 border ${
                    isActive
                      ? 'bg-[#1a2335] text-white border-indigo-500/40'
                      : 'bg-transparent text-slate-400 border-transparent hover:bg-[#161e2e] hover:text-slate-200'
                  }`}
                  onClick={() => onSelectPage(page.id)}
                  title={page.filename}
                >
                  <span className="truncate max-w-[82px]">{page.title}</span>
                  {pages.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onDeletePage(page.id)
                      }}
                      className="opacity-0 group-hover:opacity-100 hover:text-rose-400 transition-opacity"
                      aria-label={`Delete ${page.title}`}
                      title={`Delete ${page.title}`}
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
          <button
            type="button"
            onClick={onOpenImport}
            className="flex items-center gap-1 rounded-md border border-dashed border-[#334155] hover:border-indigo-500/70 px-2 py-1 text-[11px] font-medium text-slate-300 hover:text-white hover:bg-indigo-500/10 transition-colors shrink-0 whitespace-nowrap"
          >
            <Plus className="w-3 h-3" />
            <span>Import</span>
          </button>
        </div>
      </div>

      {/* Center: Dev View Switch + Mode Toggle + Viewport */}
      <div className="hidden md:flex items-center gap-1.5 shrink-0">
        {/* Dev Mode View Toggle (Visual / Split / Code) */}
        <div
          className="flex items-center bg-[#0B0F19] border border-[#1F2937] rounded-lg p-0.5"
          role="group"
          aria-label="Workspace view"
        >
          {(
            [
              { id: 'visual', icon: Eye, label: 'Visual' },
              { id: 'split', icon: Columns2, label: 'Split' },
              { id: 'code', icon: Code2, label: 'Code' },
            ] as const
          ).map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangeWorkspaceView(id)}
              title={`${label} view`}
              aria-label={`${label} view`}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-all flex items-center gap-1 ${
                workspaceView === id
                  ? 'bg-[#1F2937] text-indigo-300 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span className="hidden xl:inline">{label}</span>
            </button>
          ))}
        </div>

        {/* Output Mode Switch */}
        <div
          className="flex items-center bg-[#0B0F19] border border-[#1F2937] rounded-lg p-0.5"
          role="group"
          aria-label="Output mode"
        >
          <button
            type="button"
            onClick={() => onChangeMode('modern')}
            className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-all flex items-center gap-1 ${
              mode === 'modern'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Modern</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMode('legacy')}
            className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-all flex items-center gap-1 ${
              mode === 'legacy'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-3 h-3" />
            <span>Legacy</span>
          </button>
        </div>

        {/* Viewport Toggle */}
        <div
          className="flex items-center bg-[#0B0F19] border border-[#1F2937] rounded-lg p-0.5"
          role="group"
          aria-label="Viewport size"
        >
          {(
            [
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile' },
            ] as const
          ).map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangeViewport(id)}
              title={`${label} preview`}
              aria-label={`${label} preview`}
              className={`p-1 rounded-md transition-colors ${
                viewport === id
                  ? 'bg-[#1F2937] text-indigo-300'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          ))}
        </div>
      </div>

      {/* Right: Undo/Redo + Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="flex items-center gap-0.5 mr-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#1F2937] disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#1F2937] disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onRunReview}
          aria-label="Run Agent Review"
          title="Run Agent Review"
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] text-xs font-medium text-slate-200 transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden xl:inline">Review</span>
          <span className={`px-1.5 py-0.5 rounded border text-[10px] font-bold leading-none ${scoreColor}`}>
            {reviewScore}%
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenDiff}
          aria-label="View Code Diff"
          title="View Code Diff"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] text-xs font-medium text-slate-200 transition-colors"
        >
          <Code2 className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden lg:inline">Diff</span>
        </button>

        <button
          type="button"
          onClick={onQuickExport}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-sm shadow-indigo-500/25 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
      </div>
    </header>
  )
}

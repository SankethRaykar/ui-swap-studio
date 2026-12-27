import { useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Code2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Wrench,
  XCircle,
  Zap,
} from 'lucide-react'
import { FONT_ASSETS } from '../data/assetRegistry'
import { runOptionalLLMReview } from '../engine/reviewAgent'
import type {
  OutputMode,
  ReviewCategory,
  ReviewReport,
  RightTab,
  SlotInfo,
  TranspileLogEntry,
  TranspileReport,
} from '../types'
import type { SlotInlineEdits } from '../engine/swapEngine'

interface RightInspectorProps {
  activeTab: RightTab
  onChangeTab: (tab: RightTab) => void
  selectedSlot: SlotInfo | null
  linkedPage?: { id: string; filename: string; title: string } | null
  mode: OutputMode
  reviewReport: ReviewReport
  transpileReport: TranspileReport
  onEditSlot: (slotId: string, edits: SlotInlineEdits) => void
  onResetSlot: (slotId: string) => void
  onNavigatePage: (pageId: string) => void
  onRunReview: () => void
  onAutoFix: () => void
  onOpenDiff: () => void
}

const LOG_TYPE_STYLES: Record<TranspileLogEntry['type'], string> = {
  var: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30',
  inline: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
  convert: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30',
  strip: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
  font: 'text-violet-300 bg-violet-500/15 border-violet-500/30',
  layout: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
  info: 'text-slate-300 bg-slate-500/15 border-slate-500/30',
}

export function RightInspector({
  activeTab,
  onChangeTab,
  selectedSlot,
  linkedPage,
  mode,
  reviewReport,
  transpileReport,
  onEditSlot,
  onResetSlot,
  onNavigatePage,
  onRunReview,
  onAutoFix,
  onOpenDiff,
}: RightInspectorProps) {
  const [logFilter, setLogFilter] = useState<'all' | TranspileLogEntry['type']>('all')
  const [llmStatus, setLlmStatus] = useState<string | null>(null)
  const [llmLoading, setLlmLoading] = useState(false)

  const categories: ReviewCategory[] = [
    'Structure & HTML',
    'Preserved Hooks',
    'Accessibility',
    'Legacy / Flash Compat',
  ]

  const filteredLogs = transpileReport.logs.filter(
    (entry) => logFilter === 'all' || entry.type === logFilter,
  )

  const handleRunLLM = async () => {
    setLlmLoading(true)
    const res = await runOptionalLLMReview(transpileReport.html, mode)
    setLlmStatus(res.summary)
    setLlmLoading(false)
  }

  const sizeDelta = transpileReport.outputBytes - transpileReport.sourceBytes
  const formatBytes = (b: number) => `${(b / 1024).toFixed(1)} KB`

  return (
    <aside className="w-[310px] xl:w-[340px] shrink-0 border-l border-[#1F2937] bg-[#111827] flex flex-col h-full overflow-hidden">
      {/* Tabs */}
      <div className="p-2 border-b border-[#1F2937] bg-[#0F1623]">
        <div className="grid grid-cols-3 gap-1 bg-[#0B0F19] p-1 rounded-lg border border-[#1F2937]">
          {(
            [
              { id: 'inspector', label: 'Inspector', icon: Sliders },
              { id: 'review', label: 'Review', icon: ShieldCheck },
              { id: 'transpiler', label: 'Transpiler', icon: Zap },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeTab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTab(id)}
                className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* === INSPECTOR TAB === */}
        {activeTab === 'inspector' && (
          <>
            {!selectedSlot ? (
              <div className="rounded-xl border border-dashed border-[#273244] bg-[#0B0F19] p-6 text-center mt-4">
                <Sliders className="w-7 h-7 text-slate-600 mx-auto mb-2.5" />
                <h3 className="text-xs font-semibold text-slate-200 mb-1">
                  No Slot Selected
                </h3>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Click any button, icon, heading, or card in the Live Canvas to inspect its preserved attributes, edit text, override fonts, or reset styling.
                </p>
              </div>
            ) : (
              <SlotEditorForm
                key={`${selectedSlot.slotId}:${selectedSlot.text}:${selectedSlot.borderRadius ?? ''}:${selectedSlot.padding ?? ''}:${selectedSlot.ariaLabel ?? ''}`}
                slot={selectedSlot}
                linkedPage={linkedPage}
                onEditSlot={onEditSlot}
                onResetSlot={onResetSlot}
                onNavigatePage={onNavigatePage}
              />
            )}
          </>
        )}

        {/* === AGENT REVIEW TAB === */}
        {activeTab === 'review' && (
          <>
            {/* Score Card */}
            <div className="rounded-xl border border-[#1F2937] bg-[#0B0F19] p-3.5">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Readiness Score ({mode === 'legacy' ? 'Legacy' : 'Modern'})
                  </div>
                  <div
                    className={`text-3xl font-extrabold mt-0.5 ${
                      reviewReport.score >= 85
                        ? 'text-emerald-400'
                        : reviewReport.score >= 65
                          ? 'text-amber-400'
                          : 'text-rose-400'
                    }`}
                  >
                    {reviewReport.score}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onRunReview}
                  className="p-2 rounded-lg border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] text-slate-300 transition-colors"
                  title="Re-run audit"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              <div className="h-2 rounded-full bg-[#161e2e] overflow-hidden mb-3">
                <div
                  className={`h-full transition-all duration-300 ${
                    reviewReport.score >= 85
                      ? 'bg-emerald-500'
                      : reviewReport.score >= 65
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                  }`}
                  style={{ width: `${reviewReport.score}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                <div className="rounded bg-emerald-500/10 border border-emerald-500/20 py-1 text-emerald-300 font-semibold">
                  {reviewReport.passCount} Pass
                </div>
                <div className="rounded bg-amber-500/10 border border-amber-500/20 py-1 text-amber-300 font-semibold">
                  {reviewReport.warnCount} Warn
                </div>
                <div className="rounded bg-rose-500/10 border border-rose-500/20 py-1 text-rose-300 font-semibold">
                  {reviewReport.failCount} Fail
                </div>
              </div>

              {reviewReport.fixableCount > 0 && (
                <button
                  type="button"
                  onClick={onAutoFix}
                  className="w-full mt-3 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors shadow-sm"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Auto-Fix {reviewReport.fixableCount} Resolvable Issue(s)</span>
                </button>
              )}
            </div>

            {/* Categorized Findings */}
            {categories.map((cat) => {
              const items = reviewReport.findings.filter((f) => f.category === cat)
              if (items.length === 0) return null
              return (
                <div key={cat} className="space-y-1.5">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {cat}
                  </h4>
                  <div className="space-y-1.5">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-[#1F2937] bg-[#0B0F19] p-2.5 flex items-start gap-2"
                      >
                        {item.severity === 'pass' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : item.severity === 'warn' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-slate-200 leading-snug">
                            {item.title}
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                            {item.detail}
                          </p>
                          {item.fixable && (
                            <span className="inline-block mt-1 text-[9px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                              Auto-fixable
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}

            {/* Optional LLM Review Hook */}
            <div className="rounded-lg border border-[#1F2937] bg-[#0B0F19] p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Optional AI Critique
                </span>
                <button
                  type="button"
                  onClick={handleRunLLM}
                  disabled={llmLoading}
                  className="text-[10px] font-semibold text-indigo-300 hover:text-indigo-200"
                >
                  {llmLoading ? 'Running...' : 'Run Gemini Check'}
                </button>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed whitespace-pre-wrap">
                {llmStatus ??
                  'Runs instantly with local deterministic rules. Add VITE_GEMINI_API_KEY in .env to enable optional Gemini qualitative feedback.'}
              </p>
            </div>
          </>
        )}

        {/* === TRANSPILER LOG TAB === */}
        {activeTab === 'transpiler' && (
          <>
            {/* Summary Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-[#1F2937] bg-[#0B0F19] p-2.5">
                <div className="text-[10px] text-slate-500">Inline Styles Written</div>
                <div className="text-lg font-extrabold text-emerald-400">
                  {transpileReport.inlineDeclarationsWritten}
                </div>
              </div>
              <div className="rounded-lg border border-[#1F2937] bg-[#0B0F19] p-2.5">
                <div className="text-[10px] text-slate-500">CSS Vars Resolved</div>
                <div className="text-lg font-extrabold text-indigo-400">
                  {transpileReport.cssVariablesResolved}
                </div>
              </div>
              <div className="rounded-lg border border-[#1F2937] bg-[#0B0F19] p-2.5">
                <div className="text-[10px] text-slate-500">Props Stripped</div>
                <div className="text-lg font-extrabold text-rose-400">
                  {transpileReport.propertiesStripped}
                </div>
              </div>
              <div className="rounded-lg border border-[#1F2937] bg-[#0B0F19] p-2.5">
                <div className="text-[10px] text-slate-500">Compat Score</div>
                <div className="text-lg font-extrabold text-amber-400">
                  {transpileReport.compatibilityScore}%
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#1F2937] bg-[#0B0F19] px-3 py-2 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">
                {formatBytes(transpileReport.sourceBytes)} →{' '}
                <strong className="text-slate-100">
                  {formatBytes(transpileReport.outputBytes)}
                </strong>
              </span>
              <span
                className={`font-mono font-semibold ${
                  sizeDelta <= 0 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {sizeDelta > 0 ? `+${formatBytes(sizeDelta)}` : formatBytes(sizeDelta)}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenDiff}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-200 hover:text-white border border-indigo-500/40 text-xs font-semibold transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>View Source vs. Export Diff</span>
            </button>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 flex-wrap">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'var', label: 'Vars' },
                  { id: 'strip', label: 'Stripped' },
                  { id: 'convert', label: 'Converted' },
                  { id: 'layout', label: 'Layout' },
                  { id: 'font', label: 'Fonts' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setLogFilter(f.id)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors ${
                    logFilter === f.id
                      ? 'bg-indigo-500/20 text-indigo-200 border-indigo-500/40'
                      : 'bg-[#0B0F19] text-slate-400 border-[#1F2937] hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Log Entries */}
            <div className="space-y-1.5">
              {filteredLogs.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-500">
                  No log entries in this category.
                </div>
              ) : (
                filteredLogs.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-[#1F2937] bg-[#0B0F19] p-2.5 text-[11px] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border ${LOG_TYPE_STYLES[entry.type]}`}
                      >
                        {entry.type}
                      </span>
                      {entry.selector && (
                        <span className="font-mono text-[10px] text-slate-400 truncate">
                          {entry.selector}
                        </span>
                      )}
                    </div>
                    <div className="text-slate-300 leading-snug">{entry.note}</div>
                    {(entry.from || entry.to) && (
                      <div className="font-mono text-[10px] bg-[#111827] rounded px-2 py-1 text-slate-400 break-all">
                        {entry.from && <span className="text-rose-300/90">{entry.from}</span>}
                        {entry.from && entry.to && <span className="mx-1 text-slate-600">→</span>}
                        {entry.to && <span className="text-emerald-300/90">{entry.to}</span>}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  )
}

function SlotEditorForm({
  slot,
  linkedPage,
  onEditSlot,
  onResetSlot,
  onNavigatePage,
}: {
  slot: SlotInfo
  linkedPage?: { id: string; filename: string; title: string } | null
  onEditSlot: (slotId: string, edits: SlotInlineEdits) => void
  onResetSlot: (slotId: string) => void
  onNavigatePage: (pageId: string) => void
}) {
  const [draftText, setDraftText] = useState(slot.text)
  const [draftRadius, setDraftRadius] = useState(slot.borderRadius ?? '')
  const [draftPadding, setDraftPadding] = useState(slot.padding ?? '')
  const [draftAria, setDraftAria] = useState(slot.ariaLabel ?? '')

  return (
    <>
      {/* Header badge */}
      <div className="rounded-lg border border-[#1F2937] bg-[#0B0F19] p-3">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-mono font-bold">
              &lt;{slot.tag}&gt;
            </span>
            <span className="text-xs font-semibold text-slate-100 truncate">
              {slot.id ? `#${slot.id}` : slot.slotId}
            </span>
          </div>
          <span className="text-[10px] uppercase font-bold text-slate-400">
            {slot.kind}
          </span>
        </div>

        {slot.appliedAssetName ? (
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 mt-2">
            <Sparkles className="w-3 h-3" />
            <span>
              {slot.appliedAssetName} ·{' '}
              <span className="text-slate-400">{slot.appliedAssetSource}</span>
            </span>
          </div>
        ) : (
          <div className="text-[11px] text-slate-500 mt-1">
            Original template element · Drag any asset from Hub to swap.
          </div>
        )}

        {linkedPage && (
          <button
            type="button"
            onClick={() => onNavigatePage(linkedPage.id)}
            className="w-full mt-2.5 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-indigo-600/20 hover:bg-indigo-600 border border-indigo-500/40 text-indigo-200 hover:text-white text-[11px] font-semibold transition-colors"
          >
            <span>Open linked page: {linkedPage.title}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Preserved Attributes */}
      <div className="space-y-1.5">
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Preserved Logic &amp; Attributes
        </h4>
        <div className="rounded-lg border border-[#1F2937] bg-[#0B0F19] divide-y divide-[#1F2937] text-[11px]">
          {[
            ['id', slot.id],
            ['name', slot.name],
            ['href', slot.href],
            ['onclick', slot.onclick],
            ['type', slot.type],
            ['role', slot.role],
            ...Object.entries(slot.dataAttrs),
          ]
            .filter(([, val]) => Boolean(val))
            .map(([key, val]) => (
              <div key={key} className="px-2.5 py-1.5 flex items-start justify-between gap-2">
                <span className="font-mono text-indigo-300 shrink-0">{key}</span>
                <span className="font-mono text-slate-300 truncate text-right" title={val}>
                  {val}
                </span>
              </div>
            ))}
          {!slot.id && !slot.name && !slot.href && !slot.onclick && !slot.type && (
            <div className="px-2.5 py-2 text-slate-500">
              No special JS/form attributes on this slot.
            </div>
          )}
        </div>
      </div>

      {/* Quick Edits */}
      {slot.kind !== 'icon' && slot.kind !== 'card' && (
        <div className="space-y-2.5">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Quick Inline Edit
          </h4>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Text Label
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    onEditSlot(slot.slotId, { text: draftText })
                  }
                }}
                className="flex-1 bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-md px-2.5 py-1.5 text-xs text-slate-100 outline-none"
              />
              <button
                type="button"
                onClick={() => onEditSlot(slot.slotId, { text: draftText })}
                className="px-2.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Style Overrides */}
      <div className="space-y-2.5">
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Slot Overrides
        </h4>
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">
            Font Family
          </label>
          <select
            value={slot.fontFamily ?? ''}
            onChange={(e) =>
              onEditSlot(slot.slotId, { fontFamily: e.target.value })
            }
            className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-md px-2.5 py-1.5 text-xs text-slate-100 outline-none"
          >
            <option value="">Inherit page font</option>
            {FONT_ASSETS.map((f) => (
              <option key={f.id} value={f.headingFamily}>
                {f.name} ({f.category})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Radius
            </label>
            <input
              type="text"
              placeholder="e.g. 12px"
              value={draftRadius}
              onChange={(e) => setDraftRadius(e.target.value)}
              onBlur={() =>
                onEditSlot(slot.slotId, { borderRadius: draftRadius })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  onEditSlot(slot.slotId, { borderRadius: draftRadius })
                }
              }}
              className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-md px-2.5 py-1.5 text-xs text-slate-100 outline-none font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Padding
            </label>
            <input
              type="text"
              placeholder="e.g. 10px 20px"
              value={draftPadding}
              onChange={(e) => setDraftPadding(e.target.value)}
              onBlur={() =>
                onEditSlot(slot.slotId, { padding: draftPadding })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  onEditSlot(slot.slotId, { padding: draftPadding })
                }
              }}
              className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-md px-2.5 py-1.5 text-xs text-slate-100 outline-none font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] text-slate-400 mb-1">
            aria-label (Accessibility)
          </label>
          <input
            type="text"
            placeholder="Describe control purpose..."
            value={draftAria}
            onChange={(e) => setDraftAria(e.target.value)}
            onBlur={() => onEditSlot(slot.slotId, { ariaLabel: draftAria })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onEditSlot(slot.slotId, { ariaLabel: draftAria })
              }
            }}
            className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-md px-2.5 py-1.5 text-xs text-slate-100 outline-none"
          />
        </div>
      </div>

      {/* Reset button */}
      <button
        type="button"
        onClick={() => onResetSlot(slot.slotId)}
        className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>Reset Slot to Original</span>
      </button>
    </>
  )
}

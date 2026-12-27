import { useState } from 'react'
import { Check, Code2, Copy, Download, FolderArchive, X, Zap } from 'lucide-react'
import type { OutputMode, StudioPage } from '../types'

interface ExportDiffModalProps {
  open: boolean
  activePage: StudioPage
  originalHtml: string
  modernExportHtml: string
  legacyExportHtml: string
  mode: OutputMode
  onClose: () => void
  onDownloadSingle: (targetMode: OutputMode) => void
  onDownloadZip: (targetMode: OutputMode) => void
}

export function ExportDiffModal({
  open,
  activePage,
  originalHtml,
  modernExportHtml,
  legacyExportHtml,
  mode,
  onClose,
  onDownloadSingle,
  onDownloadZip,
}: ExportDiffModalProps) {
  const [exportMode, setExportMode] = useState<OutputMode>(mode)
  const [viewLayout, setViewLayout] = useState<'split' | 'output'>('split')
  const [copied, setCopied] = useState(false)

  if (!open) return null

  const activeOutput = exportMode === 'legacy' ? legacyExportHtml : modernExportHtml

  const handleCopy = async () => {
    await navigator.clipboard.writeText(activeOutput)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Code Diff and Export"
    >
      <div className="w-full max-w-6xl h-[86vh] rounded-2xl border border-[#1F2937] bg-[#111827] shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#1F2937] bg-[#0F1623] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
              <Code2 className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                Code Diff &amp; Export — {activePage.filename}
              </h2>
              <p className="text-[11px] text-slate-400">
                Clean output with all studio overlay attributes stripped.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mode Switch */}
            <div className="flex items-center bg-[#0B0F19] border border-[#1F2937] rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setExportMode('modern')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                  exportMode === 'modern'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Modern HTML
              </button>
              <button
                type="button"
                onClick={() => setExportMode('legacy')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors flex items-center gap-1 ${
                  exportMode === 'legacy'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Zap className="w-3 h-3" />
                <span>Legacy / Flash HTML</span>
              </button>
            </div>

            {/* Layout Toggle */}
            <div className="hidden sm:flex items-center bg-[#0B0F19] border border-[#1F2937] rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setViewLayout('split')}
                className={`px-2 py-1 rounded-md text-[11px] font-medium ${
                  viewLayout === 'split' ? 'bg-[#1F2937] text-white' : 'text-slate-400'
                }`}
              >
                Side-by-Side
              </button>
              <button
                type="button"
                onClick={() => setViewLayout('output')}
                className={`px-2 py-1 rounded-md text-[11px] font-medium ${
                  viewLayout === 'output' ? 'bg-[#1F2937] text-white' : 'text-slate-400'
                }`}
              >
                Export Only
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-[#1F2937]"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Code Panes */}
        <div
          className={`flex-1 min-h-0 grid ${
            viewLayout === 'split' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
          } divide-y md:divide-y-0 md:divide-x divide-[#1F2937]`}
        >
          {viewLayout === 'split' && (
            <div className="flex flex-col min-h-0 bg-[#0B0F19]">
              <div className="px-4 py-2 border-b border-[#1F2937] text-[11px] font-semibold text-slate-400 flex items-center justify-between">
                <span>Original Source HTML</span>
                <span className="font-mono text-[10px]">
                  {(new Blob([originalHtml]).size / 1024).toFixed(1)} KB
                </span>
              </div>
              <pre className="flex-1 overflow-auto p-4 text-[11px] leading-relaxed font-mono text-slate-400 whitespace-pre-wrap break-words">
                {originalHtml}
              </pre>
            </div>
          )}

          <div className="flex flex-col min-h-0 bg-[#080c14]">
            <div className="px-4 py-2 border-b border-[#1F2937] text-[11px] font-semibold flex items-center justify-between">
              <span className={exportMode === 'legacy' ? 'text-amber-300' : 'text-emerald-300'}>
                {exportMode === 'legacy'
                  ? 'Transpiled Legacy / Flash HTML (Inline Styles)'
                  : 'Clean Modern Export HTML'}
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                {(new Blob([activeOutput]).size / 1024).toFixed(1)} KB
              </span>
            </div>
            <pre className="flex-1 overflow-auto p-4 text-[11px] leading-relaxed font-mono text-slate-200 whitespace-pre-wrap break-words">
              {activeOutput}
            </pre>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-[#1F2937] bg-[#0F1623] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] text-xs font-semibold text-slate-100 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied HTML!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy {exportMode === 'legacy' ? 'Legacy' : 'Modern'} HTML</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onDownloadSingle(exportMode)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download {activePage.filename}</span>
            </button>
            <button
              type="button"
              onClick={() => onDownloadZip(exportMode)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors"
            >
              <FolderArchive className="w-3.5 h-3.5" />
              <span>Export All (.zip)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useRef, useState } from 'react'
import { FileCode2, Upload, X } from 'lucide-react'

interface ImportModalProps {
  open: boolean
  onClose: () => void
  onImport: (title: string, filename: string, html: string) => void
}

const SAMPLE_SNIPPET = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pricing Page</title>
  <style>
    :root {
      --bg: #0b0f19;
      --surface: #111827;
      --surface-2: #1a2335;
      --border: #253046;
      --text: #f8fafc;
      --text-muted: #94a3b8;
      --primary: #6366f1;
      --primary-text: #ffffff;
      --accent: #22d3ee;
    }
    body { font-family: Inter, system-ui, sans-serif; background: var(--bg); color: var(--text); padding: 48px 24px; }
    .grid { max-width: 820px; margin: 32px auto; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 28px; }
    .btn-primary { padding: 11px 20px; border-radius: 8px; background: var(--primary); color: var(--primary-text); border: none; font-weight: 600; cursor: pointer; }
  </style>
</head>
<body>
  <h1 style="text-align:center;font-size:36px;">Simple, Transparent Pricing</h1>
  <div class="grid">
    <div id="plan-starter" class="card">
      <h2>Starter</h2>
      <p style="color:var(--text-muted);margin:8px 0 18px;">$0 / month for personal projects</p>
      <button id="btn-starter" type="button" class="btn-primary">Choose Starter</button>
    </div>
    <div id="plan-pro" class="card">
      <h2>Pro Team</h2>
      <p style="color:var(--text-muted);margin:8px 0 18px;">$29 / month with unlimited exports</p>
      <button id="btn-pro" type="button" class="btn-primary">Upgrade to Pro</button>
    </div>
  </div>
</body>
</html>`

export function ImportModal({ open, onClose, onImport }: ImportModalProps) {
  const [title, setTitle] = useState('')
  const [filename, setFilename] = useState('')
  const [html, setHtml] = useState('')
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  if (!open) return null

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    setHtml(text)
    if (!filename) setFilename(file.name)
    if (!title) {
      setTitle(file.name.replace(/\.html?$/i, '').replace(/[-_]/g, ' '))
    }
    setError(null)
  }

  const handleSubmit = () => {
    if (!html.trim()) {
      setError('Paste raw HTML or upload an .html file to import.')
      return
    }
    const cleanTitle = title.trim() || 'Imported Page'
    const rawFile = filename.trim() || `${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`
    const cleanFile = /\.html?$/i.test(rawFile) ? rawFile : `${rawFile}.html`
    onImport(cleanTitle, cleanFile, html)
    setTitle('')
    setFilename('')
    setHtml('')
    setError(null)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Import HTML Page"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#1F2937] bg-[#111827] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#1F2937] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
              <FileCode2 className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">Import HTML Page</h2>
              <p className="text-[11px] text-slate-400">
                Paste raw HTML from any cloud/AI builder or upload an .html file.
              </p>
            </div>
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

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Page Name
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Pricing Page"
                className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Filename
              </label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="e.g. pricing.html"
                className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-slate-100 font-mono outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-300">Raw HTML Source</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setHtml(SAMPLE_SNIPPET)
                  if (!title) setTitle('Pricing')
                  if (!filename) setFilename('pricing.html')
                  setError(null)
                }}
                className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300"
              >
                Load Pricing Example
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".html,.htm,text/html"
                onChange={handleFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] text-[11px] font-medium text-slate-200"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload .html</span>
              </button>
            </div>
          </div>

          <textarea
            value={html}
            onChange={(e) => {
              setHtml(e.target.value)
              setError(null)
            }}
            placeholder="<!DOCTYPE html> ... or paste any HTML section/snippet"
            rows={12}
            className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-lg p-3 text-xs font-mono text-slate-200 outline-none resize-none leading-relaxed"
          />

          {error && (
            <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#1F2937] bg-[#0F1623] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg border border-[#1F2937] text-xs font-medium text-slate-300 hover:bg-[#1F2937]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-sm"
          >
            Import &amp; Parse Slots
          </button>
        </div>
      </div>
    </div>
  )
}

import { useRef, useState } from 'react'
import { Download, Plus, Sparkles, Upload, X } from 'lucide-react'
import type { ButtonAsset, CardAsset, IconAsset } from '../types'

export interface CustomAssetPack {
  buttons: ButtonAsset[]
  icons: IconAsset[]
  cards: CardAsset[]
}

interface CustomAssetModalProps {
  open: boolean
  customPack: CustomAssetPack
  onClose: () => void
  onSaveButton: (asset: ButtonAsset) => void
  onSaveIcon: (asset: IconAsset) => void
  onSaveCard: (asset: CardAsset) => void
  onImportPack: (pack: CustomAssetPack) => void
}

const DEFAULT_BTN_CSS = `.uis-btn-custom-demo {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 22px;
  border-radius: 10px;
  border: 2px solid #38bdf8;
  background: linear-gradient(135deg, #0284c7, #6366f1);
  color: #ffffff !important;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(56, 189, 248, 0.3);
}`

const DEFAULT_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`

const DEFAULT_CARD_CSS = `.uis-card-custom-demo {
  border: 2px solid #a855f7 !important;
  border-radius: 14px !important;
  background: linear-gradient(155deg, rgba(168, 85, 247, 0.16), rgba(15, 23, 42, 0.95)) !important;
  box-shadow: 0 12px 28px rgba(168, 85, 247, 0.22) !important;
}`

export function CustomAssetModal({
  open,
  customPack,
  onClose,
  onSaveButton,
  onSaveIcon,
  onSaveCard,
  onImportPack,
}: CustomAssetModalProps) {
  const [kind, setKind] = useState<'button' | 'icon' | 'card'>('button')
  const [name, setName] = useState('')
  const [source, setSource] = useState('Uiverse')
  const [css, setCss] = useState(DEFAULT_BTN_CSS)
  const [svg, setSvg] = useState(DEFAULT_ICON_SVG)
  const [previewBg, setPreviewBg] = useState<'dark' | 'light'>('dark')
  const [error, setError] = useState<string | null>(null)
  const importFileRef = useRef<HTMLInputElement>(null)

  if (!open) return null

  const slugify = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `custom-${Date.now()}`

  const extractFirstClass = (rawCss: string, fallback: string): string => {
    const match = rawCss.match(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/)
    return match ? match[1] : fallback
  }

  const handleSave = () => {
    const cleanName = name.trim()
    if (!cleanName) {
      setError('Please enter a name for your custom asset.')
      return
    }
    const slug = `${slugify(cleanName)}-${Date.now().toString(36).slice(-4)}`

    if (kind === 'button') {
      if (!css.trim()) {
        setError('Paste scoped CSS for the button style.')
        return
      }
      const detectedClass = extractFirstClass(css, `uis-btn-${slug}`)
      const uniqueClass = `uis-btn-custom-${slug}`
      const rewrittenCss = css.replace(new RegExp(`\\.${detectedClass}\\b`, 'g'), `.${uniqueClass}`)
      onSaveButton({
        id: `btn-custom-${slug}`,
        kind: 'button',
        name: cleanName,
        source: (source as ButtonAsset['source']) || 'Studio',
        tags: ['custom', cleanName.toLowerCase()],
        description: 'User-saved custom button preset.',
        className: uniqueClass,
        innerHtmlTemplate: '<span class="uis-btn-inner">{{ICON}}{{LABEL}}</span>',
        previewHtml: `<button class="${uniqueClass}"><span class="uis-btn-inner">Preview</span></button>`,
        css: rewrittenCss,
        previewBg,
      })
    } else if (kind === 'icon') {
      if (!/<svg[\s>]/i.test(svg)) {
        setError('Paste valid <svg>...</svg> markup.')
        return
      }
      onSaveIcon({
        id: `icon-custom-${slug}`,
        kind: 'icon',
        name: cleanName,
        source: 'Lucide',
        tags: ['custom', cleanName.toLowerCase()],
        svg: svg.trim(),
      })
    } else {
      if (!css.trim()) {
        setError('Paste scoped CSS for the card preset.')
        return
      }
      const detectedClass = extractFirstClass(css, `uis-card-${slug}`)
      const uniqueClass = `uis-card-custom-${slug}`
      const rewrittenCss = css.replace(new RegExp(`\\.${detectedClass}\\b`, 'g'), `.${uniqueClass}`)
      onSaveCard({
        id: `card-custom-${slug}`,
        kind: 'card',
        name: cleanName,
        source: (source as CardAsset['source']) || 'Studio',
        description: 'User-saved custom card preset.',
        className: uniqueClass,
        css: rewrittenCss,
        previewBg,
      })
    }

    setName('')
    setError(null)
    onClose()
  }

  const handleExportPack = () => {
    const json = JSON.stringify(customPack, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ui-swap-studio-custom-assets.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const handleImportPackFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as Partial<CustomAssetPack>
      onImportPack({
        buttons: Array.isArray(parsed.buttons) ? parsed.buttons : [],
        icons: Array.isArray(parsed.icons) ? parsed.icons : [],
        cards: Array.isArray(parsed.cards) ? parsed.cards : [],
      })
      onClose()
    } catch {
      setError('Invalid JSON asset pack file.')
    }
  }

  const totalCustom =
    customPack.buttons.length + customPack.icons.length + customPack.cards.length

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add Custom Asset"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#1F2937] bg-[#111827] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#1F2937] flex items-center justify-between bg-[#0F1623]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                Add Custom Asset / Registry Pack
              </h2>
              <p className="text-[11px] text-slate-400">
                Save snippets from Uiverse.io, shadcn/ui, Lucide, or import a JSON asset pack.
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
          {/* Kind Tabs */}
          <div className="grid grid-cols-3 gap-1.5 bg-[#0B0F19] p-1 rounded-lg border border-[#1F2937]">
            {(['button', 'icon', 'card'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setKind(k)
                  setError(null)
                  if (k === 'button' && css === DEFAULT_CARD_CSS) setCss(DEFAULT_BTN_CSS)
                  if (k === 'card' && css === DEFAULT_BTN_CSS) setCss(DEFAULT_CARD_CSS)
                }}
                className={`py-1.5 rounded-md text-xs font-semibold capitalize transition-colors ${
                  kind === k
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Custom {k}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Asset Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setError(null)
                }}
                placeholder={
                  kind === 'button'
                    ? 'e.g. Electric Cyber Button'
                    : kind === 'icon'
                      ? 'e.g. Diamond Badge'
                      : 'e.g. Purple Aurora Card'
                }
                className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none"
              />
            </div>

            {kind !== 'icon' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Source Tag
                </label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-lg px-3 py-2 text-xs text-slate-100 outline-none"
                >
                  <option>Uiverse</option>
                  <option>shadcn/ui</option>
                  <option>Aceternity</option>
                  <option>Magic UI</option>
                  <option>Flowbite</option>
                  <option>DaisyUI</option>
                  <option>Studio</option>
                </select>
              </div>
            )}
          </div>

          {kind === 'icon' ? (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                SVG Markup
              </label>
              <textarea
                value={svg}
                onChange={(e) => setSvg(e.target.value)}
                rows={5}
                className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-lg p-3 text-xs font-mono text-slate-200 outline-none resize-none"
              />
              <div className="mt-2 p-4 rounded-lg border border-[#1F2937] bg-[#0B0F19] flex items-center gap-3 text-indigo-300">
                <span dangerouslySetInnerHTML={{ __html: svg }} />
                <span className="text-[11px] text-slate-400">Live SVG Preview</span>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-300">
                  CSS Rule (class auto-scoped on save)
                </label>
                <div className="flex items-center gap-1 text-[10px]">
                  <span className="text-slate-500">Preview BG:</span>
                  <button
                    type="button"
                    onClick={() => setPreviewBg('dark')}
                    className={`px-1.5 py-0.5 rounded border ${
                      previewBg === 'dark'
                        ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200'
                        : 'border-[#1F2937] text-slate-400'
                    }`}
                  >
                    Dark
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewBg('light')}
                    className={`px-1.5 py-0.5 rounded border ${
                      previewBg === 'light'
                        ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200'
                        : 'border-[#1F2937] text-slate-400'
                    }`}
                  >
                    Light
                  </button>
                </div>
              </div>
              <textarea
                value={css}
                onChange={(e) => setCss(e.target.value)}
                rows={8}
                className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-indigo-500 rounded-lg p-3 text-xs font-mono text-slate-200 outline-none resize-none"
              />
            </div>
          )}

          {error && (
            <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#1F2937] bg-[#0F1623] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <input
              ref={importFileRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportPackFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importFileRef.current?.click()}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] text-[11px] font-medium text-slate-200"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import JSON Pack</span>
            </button>
            <button
              type="button"
              onClick={handleExportPack}
              disabled={totalCustom === 0}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#1F2937] bg-[#161e2e] hover:bg-[#1e293d] disabled:opacity-40 text-[11px] font-medium text-slate-200"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Pack ({totalCustom})</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-[#1F2937] text-xs font-medium text-slate-300 hover:bg-[#1F2937]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Save to Asset Hub</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

import type { PreservedHook, SlotInfo, SlotKind } from '../types'

const BTN_CLASS_RE = /\b(btn|button|cta|action-btn|btn-primary|btn-secondary|btn-icon)\b/i
const CARD_CLASS_RE = /\b(card|feature-card|pricing-card|stat-card|panel|box|cta-banner)\b/i
const ICON_WRAP_CLASS_RE = /\b(card-icon|brand-icon|logo-badge|icon-box|icon-wrap|icon-circle)\b/i

export function normalizeHtmlDocument(rawHtml: string): string {
  const trimmed = rawHtml.trim()
  if (!trimmed) {
    return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Imported Page</title></head><body></body></html>`
  }
  const hasDocOrHtml = /<!doctype\s+html/i.test(trimmed) || /<html[\s>]/i.test(trimmed)
  if (hasDocOrHtml) {
    return trimmed
  }
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Imported Page</title>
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
      --accent-2: #a855f7;
      --success: #10b981;
      --warning: #f59e0b;
      --danger: #ef4444;
    }
    body {
      font-family: Inter, system-ui, -apple-system, sans-serif;
      background-color: var(--bg);
      color: var(--text);
      padding: 32px;
      line-height: 1.5;
    }
  </style>
</head>
<body>
${trimmed}
</body>
</html>`
}

export function parseHtml(rawHtml: string): Document {
  const parser = new DOMParser()
  return parser.parseFromString(normalizeHtmlDocument(rawHtml), 'text/html')
}

export function serializeDoc(doc: Document): string {
  return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`
}

export function detectSlotKind(el: Element): SlotKind | null {
  const tag = el.tagName.toLowerCase()
  const cls = typeof el.getAttribute('class') === 'string' ? (el.getAttribute('class') ?? '') : ''
  const role = (el.getAttribute('role') ?? '').toLowerCase()

  if (tag === 'button' || role === 'button') return 'button'
  if (tag === 'a' && (BTN_CLASS_RE.test(cls) || el.hasAttribute('data-uis-applied-asset'))) {
    return 'button'
  }
  if (tag === 'svg') return 'icon'
  // Treat padded icon wrapper boxes (e.g. .card-icon, .brand-icon, .logo-badge) as full icon slots
  if (
    (tag === 'div' || tag === 'span') &&
    ICON_WRAP_CLASS_RE.test(cls) &&
    Boolean(el.querySelector('svg'))
  ) {
    return 'icon'
  }
  if (/^h[1-6]$/.test(tag)) return 'heading'
  if (
    (tag === 'div' || tag === 'article' || tag === 'section' || tag === 'aside') &&
    CARD_CLASS_RE.test(cls)
  ) {
    return 'card'
  }
  if (tag === 'span' && /\bbadge\b/i.test(cls)) return 'badge'
  return null
}

/** Ensures every swappable slot has a stable `data-uis-slot-id` and `data-uis-slot-kind`. */
export function ensureSlotTags(html: string): string {
  const doc = parseHtml(html)
  const usedIds = new Set<string>()
  let counter = 1

  const allElements = Array.from(doc.body?.querySelectorAll('*') ?? [])
  for (const el of allElements) {
    if (el.closest('script, style, noscript')) continue
    const kind = detectSlotKind(el)
    if (!kind) {
      el.removeAttribute('data-uis-slot-id')
      el.removeAttribute('data-uis-slot-kind')
      continue
    }

    let slotId = el.getAttribute('data-uis-slot-id')
    if (!slotId || usedIds.has(slotId)) {
      const baseId = el.getAttribute('id')
      if (baseId && !usedIds.has(`${kind}-${baseId}`)) {
        slotId = `${kind}-${baseId}`
      } else {
        while (usedIds.has(`${kind}-${counter}`)) {
          counter += 1
        }
        slotId = `${kind}-${counter}`
        counter += 1
      }
    }
    usedIds.add(slotId)
    el.setAttribute('data-uis-slot-id', slotId)
    el.setAttribute('data-uis-slot-kind', kind)
  }

  return serializeDoc(doc)
}

export function extractCleanText(el: Element): string {
  const clone = el.cloneNode(true) as Element
  clone.querySelectorAll('svg, .uis-shimmer-sheen').forEach((node) => node.remove())
  return (clone.textContent ?? '').replace(/\s+/g, ' ').trim()
}

export function extractPreservedHooks(html: string): PreservedHook[] {
  const tagged = ensureSlotTags(html)
  const doc = parseHtml(tagged)
  const hooks: PreservedHook[] = []

  const elements = Array.from(
    doc.body?.querySelectorAll('[id], [name], [href], [onclick], form, button, a') ?? [],
  )
  const seen = new Set<string>()

  for (const el of elements) {
    const tag = el.tagName.toLowerCase()
    const id = el.getAttribute('id') || undefined
    const name = el.getAttribute('name') || undefined
    const href = el.getAttribute('href') || undefined
    const onclick = el.getAttribute('onclick') || undefined
    const type = el.getAttribute('type') || undefined
    const formAction = el.getAttribute('action') || undefined
    const ariaLabel = el.getAttribute('aria-label') || undefined
    const slotId = el.getAttribute('data-uis-slot-id') || id || `${tag}-${hooks.length + 1}`

    if (!id && !name && !href && !onclick && !formAction) continue
    const key = `${tag}|${id ?? ''}|${name ?? ''}|${href ?? ''}|${onclick ?? ''}|${formAction ?? ''}`
    if (seen.has(key)) continue
    seen.add(key)

    hooks.push({
      slotId,
      tag,
      id,
      name,
      href,
      onclick,
      type,
      formAction,
      ariaLabel,
      originalText: tag === 'form' ? undefined : extractCleanText(el) || undefined,
    })
  }

  return hooks
}

export function getSlotInfoFromElement(el: Element): SlotInfo | null {
  const slotId = el.getAttribute('data-uis-slot-id')
  const kind = (el.getAttribute('data-uis-slot-kind') as SlotKind | null) ?? detectSlotKind(el)
  if (!slotId || !kind) return null

  const dataAttrs: Record<string, string> = {}
  for (const attr of Array.from(el.attributes)) {
    if (attr.name.startsWith('data-') && !attr.name.startsWith('data-uis-')) {
      dataAttrs[attr.name] = attr.value
    }
  }

  const classList = (el.getAttribute('class') ?? '')
    .split(/\s+/)
    .filter(Boolean)

  const htmlEl = el as HTMLElement

  return {
    slotId,
    kind,
    tag: el.tagName.toLowerCase(),
    text: extractCleanText(el),
    classes: classList,
    id: el.getAttribute('id') || undefined,
    name: el.getAttribute('name') || undefined,
    href: el.getAttribute('href') || undefined,
    onclick: el.getAttribute('onclick') || undefined,
    type: el.getAttribute('type') || undefined,
    role: el.getAttribute('role') || undefined,
    ariaLabel: el.getAttribute('aria-label') || undefined,
    title: el.getAttribute('title') || undefined,
    dataAttrs,
    // Preserve parent wrapper icon ID cleanly so Inspector shows it
    appliedAssetId: el.getAttribute('data-uis-applied-asset') || undefined,
    appliedAssetSource: el.getAttribute('data-uis-applied-source') || undefined,
    appliedAssetName: el.getAttribute('data-uis-applied-name') || undefined,
    fontFamily: htmlEl.style?.fontFamily || undefined,
    inlineStyle: el.getAttribute('style') || undefined,
    borderRadius: htmlEl.style?.borderRadius || undefined,
    padding: htmlEl.style?.padding || undefined,
    hasIcon: el.tagName.toLowerCase() === 'svg' || Boolean(el.querySelector('svg')),
  }
}

export function getSlotInfoById(html: string, slotId: string): SlotInfo | null {
  const doc = parseHtml(html)
  const el = doc.querySelector(`[data-uis-slot-id="${CSS.escape(slotId)}"]`)
  if (!el) return null
  return getSlotInfoFromElement(el)
}

/** Strips all studio-internal attributes & preview overlay styles for clean export. */
export function cleanHtmlForExport(html: string): string {
  const doc = parseHtml(html)
  doc.querySelectorAll('#studio-overlay-styles').forEach((el) => el.remove())
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      if (attr.name.startsWith('data-uis-')) {
        el.removeAttribute(attr.name)
      }
    }
  })
  return serializeDoc(doc)
}

/** Strips studio attributes and formats with clean indentation for Dev Code Editor & Export. */
export function cleanAndFormatHtml(html: string, formatter: (raw: string) => string): string {
  return formatter(cleanHtmlForExport(html))
}

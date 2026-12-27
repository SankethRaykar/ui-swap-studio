import type {
  ButtonAsset,
  CardAsset,
  FontAsset,
  IconAsset,
  SwapResult,
  ThemeAsset,
} from '../types'
import { ensureSlotTags, extractCleanText, parseHtml, serializeDoc } from './slotParser'

const STUDIO_STYLE_ID = 'studio-injected-styles'

function getOrCreateStudioStyle(doc: Document): HTMLStyleElement {
  let styleEl = doc.getElementById(STUDIO_STYLE_ID) as HTMLStyleElement | null
  if (!styleEl) {
    styleEl = doc.createElement('style')
    styleEl.id = STUDIO_STYLE_ID
    styleEl.textContent = '/* UI Swap Studio — Scoped Asset Styles */\n'
    doc.head.appendChild(styleEl)
  }
  return styleEl
}

function upsertScopedCss(doc: Document, assetKey: string, cssBlock: string): void {
  const styleEl = getOrCreateStudioStyle(doc)
  const startMarker = `/* @uis-asset:${assetKey} */`
  const endMarker = `/* @end:${assetKey} */`
  const existing = styleEl.textContent ?? ''
  const block = `${startMarker}\n${cssBlock.trim()}\n${endMarker}`

  const regex = new RegExp(
    `\\/\\*\\s*@uis-asset:${escapeRegExp(assetKey)}\\s*\\*\\/[\\s\\S]*?\\/\\*\\s*@end:${escapeRegExp(assetKey)}\\s*\\*\\/`,
    'g',
  )

  if (regex.test(existing)) {
    styleEl.textContent = existing.replace(regex, block)
  } else {
    styleEl.textContent = `${existing.trim()}\n\n${block}\n`
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function ensureGoogleFontLink(doc: Document, fontAsset: FontAsset): void {
  const linkId = `uis-font-${fontAsset.id}`
  if (doc.getElementById(linkId)) return
  const link = doc.createElement('link')
  link.id = linkId
  link.rel = 'stylesheet'
  link.href = fontAsset.googleFontsUrl
  doc.head.appendChild(link)
}

/** Swaps a button slot's visual style while strictly preserving text label and attributes. */
export function swapButtonAsset(
  html: string,
  slotId: string,
  button: ButtonAsset,
): SwapResult {
  const tagged = ensureSlotTags(html)
  const doc = parseHtml(tagged)
  const el = doc.querySelector(`[data-uis-slot-id="${CSS.escape(slotId)}"]`)

  if (!el) {
    return { html: tagged, message: 'Target button slot not found.' }
  }

  const label = extractCleanText(el)
  const existingSvg = el.querySelector('svg')
  const iconMarkup = existingSvg
    ? `<span class="uis-preserved-icon" style="display:inline-flex;align-items:center;flex-shrink:0;">${existingSvg.outerHTML}</span>`
    : ''

  // Remove any previously applied uis-btn-* class while preserving non-button utility classes
  const prevClasses = (el.getAttribute('class') ?? '')
    .split(/\s+/)
    .filter((cls) => cls && !cls.startsWith('uis-btn-') && !/^(btn|btn-primary|btn-secondary|btn-icon)$/i.test(cls))

  // Keep the exact original tag (`button`, `a`, etc.) and all attributes (`id`, `name`, `href`, `onclick`, `type`, `data-*`, `aria-*`).
  el.setAttribute('class', [...prevClasses, button.className].join(' ').trim())
  el.setAttribute('data-uis-applied-asset', button.id)
  el.setAttribute('data-uis-applied-source', button.source)
  el.setAttribute('data-uis-applied-name', button.name)

  // Reset inline radius/padding overrides only if switching to a brand new style
  const safeLabel = label ? `<span>${escapeHtml(label)}</span>` : ''
  el.innerHTML = button.innerHtmlTemplate
    .replace('{{ICON}}', iconMarkup)
    .replace('{{LABEL}}', safeLabel)

  upsertScopedCss(doc, button.id, button.css)

  // Add subtle icon sizing inside buttons once
  upsertScopedCss(
    doc,
    'uis-btn-icon-helper',
    `.uis-preserved-icon svg { width: 16px; height: 16px; display: block; }`,
  )

  return {
    html: ensureSlotTags(serializeDoc(doc)),
    message: `Applied "${button.name}" (${button.source}) to #${el.getAttribute('id') || slotId}. Original attributes & label preserved.`,
    changedSlotId: slotId,
  }
}

/** Swaps an icon slot OR prepends/replaces an icon inside a button slot. */
export function swapIconAsset(
  html: string,
  slotId: string,
  icon: IconAsset,
): SwapResult {
  const tagged = ensureSlotTags(html)
  const doc = parseHtml(tagged)
  const el = doc.querySelector(`[data-uis-slot-id="${CSS.escape(slotId)}"]`)

  if (!el) {
    return { html: tagged, message: 'Target icon slot not found.' }
  }

  const temp = doc.createElement('div')
  temp.innerHTML = icon.svg.trim()
  const newSvg = temp.querySelector('svg')
  if (!newSvg) {
    return { html: tagged, message: 'Invalid icon SVG markup.' }
  }

  const tag = el.tagName.toLowerCase()
  const slotKind = el.getAttribute('data-uis-slot-kind')

  if (tag === 'svg') {
    // Preserve width, height, class, id, aria-label, role, data-*
    const preserveAttrs = ['id', 'class', 'width', 'height', 'aria-label', 'aria-hidden', 'role', 'title']
    for (const attr of preserveAttrs) {
      const val = el.getAttribute(attr)
      if (val !== null) {
        newSvg.setAttribute(attr, val)
      }
    }
    for (const attr of Array.from(el.attributes)) {
      if (attr.name.startsWith('data-') || attr.name.startsWith('style')) {
        newSvg.setAttribute(attr.name, attr.value)
      }
    }
    newSvg.setAttribute('data-uis-applied-asset', icon.id)
    newSvg.setAttribute('data-uis-applied-source', icon.source)
    newSvg.setAttribute('data-uis-applied-name', icon.name)
    el.replaceWith(newSvg)

    return {
      html: ensureSlotTags(serializeDoc(doc)),
      message: `Swapped icon to "${icon.name}" (${icon.source}).`,
      changedSlotId: slotId,
    }
  }

  // Dropped onto a padded icon wrapper (e.g. .card-icon, .brand-icon, .logo-badge)
  if (slotKind === 'icon') {
    const innerSvg = el.querySelector('svg')
    if (innerSvg) {
      const preserveAttrs = ['width', 'height', 'aria-label', 'aria-hidden', 'role', 'title']
      for (const attr of preserveAttrs) {
        const val = innerSvg.getAttribute(attr)
        if (val !== null) newSvg.setAttribute(attr, val)
      }
      innerSvg.replaceWith(newSvg)
    } else {
      el.appendChild(newSvg)
    }
    el.setAttribute('data-uis-applied-asset', icon.id)
    el.setAttribute('data-uis-applied-source', icon.source)
    el.setAttribute('data-uis-applied-name', icon.name)

    return {
      html: ensureSlotTags(serializeDoc(doc)),
      message: `Swapped icon to "${icon.name}" (${icon.source}).`,
      changedSlotId: slotId,
    }
  }

  // Dropped onto a button slot — insert or replace its icon cleanly while preserving label!
  newSvg.setAttribute('width', '16')
  newSvg.setAttribute('height', '16')
  newSvg.setAttribute('aria-hidden', 'true')
  newSvg.style.flexShrink = '0'

  const existingSvg = el.querySelector('svg')
  if (existingSvg) {
    existingSvg.replaceWith(newSvg)
  } else {
    const innerContainer = el.querySelector('.uis-btn-inner, .uis-btn-core')
    const wrapper = doc.createElement('span')
    wrapper.className = 'uis-preserved-icon'
    wrapper.style.display = 'inline-flex'
    wrapper.style.alignItems = 'center'
    wrapper.style.flexShrink = '0'
    wrapper.appendChild(newSvg)

    if (innerContainer) {
      innerContainer.prepend(wrapper)
    } else {
      el.prepend(wrapper)
    }
  }

  return {
    html: ensureSlotTags(serializeDoc(doc)),
    message: `Added "${icon.name}" icon to #${el.getAttribute('id') || slotId}.`,
    changedSlotId: slotId,
  }
}

/** Applies a font asset to a single slot. */
export function applyFontToSlot(
  html: string,
  slotId: string,
  font: FontAsset,
): SwapResult {
  const tagged = ensureSlotTags(html)
  const doc = parseHtml(tagged)
  const el = doc.querySelector(`[data-uis-slot-id="${CSS.escape(slotId)}"]`) as HTMLElement | null

  if (!el) {
    return { html: tagged, message: 'Target text slot not found.' }
  }

  ensureGoogleFontLink(doc, font)
  const isHeading = /^h[1-6]$/i.test(el.tagName)
  el.style.fontFamily = isHeading ? font.headingFamily : font.bodyFamily
  el.setAttribute('data-uis-font-id', font.id)

  return {
    html: ensureSlotTags(serializeDoc(doc)),
    message: `Applied font "${font.name}" to #${el.getAttribute('id') || slotId}.`,
    changedSlotId: slotId,
  }
}

/** Applies a Google Font pairing globally to the active page. */
export function applyFontGlobally(html: string, font: FontAsset): SwapResult {
  const tagged = ensureSlotTags(html)
  const doc = parseHtml(tagged)
  ensureGoogleFontLink(doc, font)

  upsertScopedCss(
    doc,
    'global-font',
    `:root {
  --font-heading: ${font.headingFamily};
  --font-body: ${font.bodyFamily};
}
body {
  font-family: ${font.bodyFamily} !important;
}
h1, h2, h3, h4, h5, h6 {
  font-family: ${font.headingFamily} !important;
}`,
  )

  return {
    html: ensureSlotTags(serializeDoc(doc)),
    message: `Applied "${font.name}" font pairing globally.`,
  }
}

/** Applies a curated color palette / theme by remapping `:root` CSS variables. */
export function applyThemeGlobally(html: string, theme: ThemeAsset): SwapResult {
  const tagged = ensureSlotTags(html)
  const doc = parseHtml(tagged)
  const t = theme.tokens

  const tokenCss = `:root {
  --bg: ${t.bg};
  --surface: ${t.surface};
  --surface-2: ${t.surface2};
  --border: ${t.border};
  --text: ${t.text};
  --text-muted: ${t.textMuted};
  --primary: ${t.primary};
  --primary-text: ${t.primaryText};
  --accent: ${t.accent};
  --accent-2: ${t.accent2};
  --success: ${t.success};
  --warning: ${t.warning};
  --danger: ${t.danger};
}`

  // Replace existing :root variables inside user <style> blocks if present, and also place cleanly in studio style block
  upsertScopedCss(doc, 'global-theme', tokenCss)

  return {
    html: ensureSlotTags(serializeDoc(doc)),
    message: `Applied "${theme.name}" theme palette.`,
  }
}

/** Swaps a card container's styling while keeping all child content intact. */
export function swapCardAsset(
  html: string,
  slotId: string,
  card: CardAsset,
): SwapResult {
  const tagged = ensureSlotTags(html)
  const doc = parseHtml(tagged)
  const el = doc.querySelector(`[data-uis-slot-id="${CSS.escape(slotId)}"]`)

  if (!el) {
    return { html: tagged, message: 'Target card slot not found.' }
  }

  const classes = (el.getAttribute('class') ?? '')
    .split(/\s+/)
    .filter((cls) => cls && !cls.startsWith('uis-card-'))

  el.setAttribute('class', [...classes, card.className].join(' ').trim())
  el.setAttribute('data-uis-applied-asset', card.id)
  el.setAttribute('data-uis-applied-source', card.source)
  el.setAttribute('data-uis-applied-name', card.name)

  upsertScopedCss(doc, card.id, card.css)

  return {
    html: ensureSlotTags(serializeDoc(doc)),
    message: `Applied card preset "${card.name}" (${card.source}).`,
    changedSlotId: slotId,
  }
}

export interface SlotInlineEdits {
  text?: string
  fontFamily?: string
  borderRadius?: string
  padding?: string
  ariaLabel?: string
}

/** Quick inline inspector edits for a selected slot. */
export function updateSlotInline(
  html: string,
  slotId: string,
  edits: SlotInlineEdits,
): SwapResult {
  const tagged = ensureSlotTags(html)
  const doc = parseHtml(tagged)
  const el = doc.querySelector(`[data-uis-slot-id="${CSS.escape(slotId)}"]`) as HTMLElement | null
  if (!el) return { html: tagged, message: 'Slot not found.' }

  if (typeof edits.text === 'string') {
    const labelContainer = el.querySelector('.uis-btn-inner, .uis-btn-core')
    if (labelContainer) {
      const iconWrap = labelContainer.querySelector('.uis-preserved-icon, svg')
      labelContainer.innerHTML = ''
      if (iconWrap) labelContainer.appendChild(iconWrap)
      const span = doc.createElement('span')
      span.textContent = edits.text
      labelContainer.appendChild(span)
    } else if (el.querySelector('svg') && el.tagName.toLowerCase() !== 'svg') {
      const svg = el.querySelector('svg')!
      el.innerHTML = ''
      el.appendChild(svg)
      el.appendChild(doc.createTextNode(` ${edits.text}`))
    } else {
      el.textContent = edits.text
    }
  }

  if (typeof edits.fontFamily === 'string') {
    el.style.fontFamily = edits.fontFamily
  }
  if (typeof edits.borderRadius === 'string') {
    el.style.borderRadius = edits.borderRadius
  }
  if (typeof edits.padding === 'string') {
    el.style.padding = edits.padding
  }
  if (typeof edits.ariaLabel === 'string') {
    if (edits.ariaLabel.trim()) {
      el.setAttribute('aria-label', edits.ariaLabel.trim())
    } else {
      el.removeAttribute('aria-label')
    }
  }

  return {
    html: ensureSlotTags(serializeDoc(doc)),
    message: `Updated #${el.getAttribute('id') || slotId}.`,
    changedSlotId: slotId,
  }
}

/** Resets a single slot back to its original markup from `originalHtml`. */
export function resetSlotToOriginal(
  html: string,
  originalHtml: string,
  slotId: string,
): SwapResult {
  const currentTagged = ensureSlotTags(html)
  const originalTagged = ensureSlotTags(originalHtml)

  const doc = parseHtml(currentTagged)
  const origDoc = parseHtml(originalTagged)

  const currentEl = doc.querySelector(`[data-uis-slot-id="${CSS.escape(slotId)}"]`)
  if (!currentEl) return { html: currentTagged, message: 'Slot not found.' }

  let origEl = origDoc.querySelector(`[data-uis-slot-id="${CSS.escape(slotId)}"]`)
  if (!origEl && currentEl.getAttribute('id')) {
    origEl = origDoc.getElementById(currentEl.getAttribute('id')!)
  }

  if (!origEl) {
    return { html: currentTagged, message: 'No baseline element found to reset this slot.' }
  }

  const clone = doc.importNode(origEl, true)
  currentEl.replaceWith(clone)

  return {
    html: ensureSlotTags(serializeDoc(doc)),
    message: `Reset #${currentEl.getAttribute('id') || slotId} to original starter markup.`,
    changedSlotId: slotId,
  }
}

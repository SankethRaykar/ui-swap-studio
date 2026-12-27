import type {
  OutputMode,
  PreservedHook,
  ReviewFinding,
  ReviewReport,
} from '../types'
import { cleanHtmlForExport, parseHtml, serializeDoc } from './slotParser'

function extractAllStyleText(doc: Document): string {
  return Array.from(doc.querySelectorAll('style'))
    .map((s) => s.textContent ?? '')
    .join('\n')
}

export function runReviewAgent(
  html: string,
  originalHooks: PreservedHook[],
  mode: OutputMode,
): ReviewReport {
  const findings: ReviewFinding[] = []
  let seq = 1
  const push = (f: Omit<ReviewFinding, 'id'>) => {
    findings.push({ ...f, id: `rev-${seq++}` })
  }

  const clean = mode === 'modern' ? cleanHtmlForExport(html) : html
  const doc = parseHtml(clean)
  const styleText = extractAllStyleText(doc)
  const allCssText = `${styleText}\n${Array.from(doc.querySelectorAll('[style]'))
    .map((e) => e.getAttribute('style') ?? '')
    .join(';\n')}`

  // 1. STRUCTURE & HTML VALIDITY
  if (!/^\s*<!doctype\s+html>/i.test(clean)) {
    push({
      category: 'Structure & HTML',
      severity: 'warn',
      title: 'Missing HTML5 DOCTYPE',
      detail: 'Add <!DOCTYPE html> to guarantee predictable standards-mode layout.',
      fixable: true,
      fixActionId: 'doctype',
    })
  } else {
    push({
      category: 'Structure & HTML',
      severity: 'pass',
      title: 'Valid HTML5 DOCTYPE present',
      detail: 'Document declares standard <!DOCTYPE html>.',
    })
  }

  if (!doc.documentElement.getAttribute('lang')) {
    push({
      category: 'Structure & HTML',
      severity: 'warn',
      title: 'Missing <html lang> attribute',
      detail: 'Screen readers and browsers rely on lang="en" (or target locale).',
      fixable: true,
      fixActionId: 'lang',
    })
  } else {
    push({
      category: 'Structure & HTML',
      severity: 'pass',
      title: 'Document language declared',
      detail: `<html lang="${doc.documentElement.getAttribute('lang')}"> is properly set.`,
    })
  }

  if (!doc.querySelector('meta[charset]')) {
    push({
      category: 'Structure & HTML',
      severity: 'warn',
      title: 'Missing <meta charset>',
      detail: 'Add UTF-8 charset declaration to avoid garbled symbols or glyphs.',
      fixable: true,
      fixActionId: 'charset',
    })
  }

  if (!doc.querySelector('meta[name="viewport"]')) {
    push({
      category: 'Structure & HTML',
      severity: 'warn',
      title: 'Missing responsive viewport meta tag',
      detail: 'Mobile devices require <meta name="viewport" content="width=device-width, initial-scale=1.0">.',
      fixable: true,
      fixActionId: 'viewport',
    })
  } else {
    push({
      category: 'Structure & HTML',
      severity: 'pass',
      title: 'Responsive viewport configured',
      detail: 'Viewport meta tag ensures clean tablet & mobile rendering.',
    })
  }

  const titleText = doc.querySelector('title')?.textContent?.trim()
  if (!titleText) {
    push({
      category: 'Structure & HTML',
      severity: 'warn',
      title: 'Empty or missing <title>',
      detail: 'Every page should have a descriptive <title> for SEO and tabs.',
      fixable: true,
      fixActionId: 'title',
    })
  }

  const emptyHrefs = Array.from(doc.querySelectorAll('a[href=""]'))
  if (emptyHrefs.length > 0) {
    push({
      category: 'Structure & HTML',
      severity: 'warn',
      title: `${emptyHrefs.length} empty href="" link(s)`,
      detail: 'Empty href attributes cause unexpected page reloads when clicked.',
      fixable: true,
      fixActionId: 'empty-href',
    })
  }

  const missingButtonTypes = Array.from(doc.querySelectorAll('button:not([type])')).filter(
    (b) => !b.closest('form'),
  )
  if (missingButtonTypes.length > 0) {
    push({
      category: 'Structure & HTML',
      severity: 'warn',
      title: `${missingButtonTypes.length} button(s) missing type attribute`,
      detail: 'Explicitly set type="button" on non-submit buttons for predictable behavior.',
      fixable: true,
      fixActionId: 'button-type',
    })
  }

  // 2. PRESERVED LOGIC & HOOKS
  if (originalHooks.length > 0) {
    const missingIds: string[] = []
    const missingHrefs: string[] = []
    const missingOnclicks: string[] = []
    const missingNames: string[] = []

    for (const hook of originalHooks) {
      if (hook.id && !doc.getElementById(hook.id)) {
        missingIds.push(`#${hook.id}`)
      }
      if (hook.name && !doc.querySelector(`[name="${CSS.escape(hook.name)}"]`)) {
        missingNames.push(hook.name)
      }
      if (hook.href && !doc.querySelector(`a[href="${CSS.escape(hook.href)}"]`)) {
        missingHrefs.push(hook.href)
      }
      if (hook.onclick) {
        const found = Array.from(doc.querySelectorAll('[onclick]')).some(
          (e) => e.getAttribute('onclick') === hook.onclick,
        )
        if (!found) missingOnclicks.push(hook.id ? `#${hook.id}` : hook.tag)
      }
    }

    if (missingIds.length === 0) {
      push({
        category: 'Preserved Hooks',
        severity: 'pass',
        title: 'All original element IDs preserved',
        detail: `${originalHooks.filter((h) => h.id).length} baseline ID hooks remain intact.`,
      })
    } else {
      push({
        category: 'Preserved Hooks',
        severity: 'fail',
        title: `Missing original ID(s): ${missingIds.slice(0, 4).join(', ')}`,
        detail: 'Restoring missing IDs prevents JS selector breakage.',
      })
    }

    if (missingNames.length > 0) {
      push({
        category: 'Preserved Hooks',
        severity: 'fail',
        title: `Missing form name hook(s): ${missingNames.join(', ')}`,
        detail: 'Backend form handlers depend on original name attributes.',
      })
    }

    if (missingHrefs.length === 0 && originalHooks.some((h) => h.href)) {
      push({
        category: 'Preserved Hooks',
        severity: 'pass',
        title: 'All original navigation href links preserved',
        detail: `${originalHooks.filter((h) => h.href).length} original link targets verified.`,
      })
    } else if (missingHrefs.length > 0) {
      push({
        category: 'Preserved Hooks',
        severity: 'fail',
        title: `Missing href target(s): ${missingHrefs.slice(0, 3).join(', ')}`,
        detail: 'Check swapped anchor buttons to ensure links were not dropped.',
      })
    }

    if (missingOnclicks.length === 0 && originalHooks.some((h) => h.onclick)) {
      push({
        category: 'Preserved Hooks',
        severity: 'pass',
        title: 'All inline JS event handlers preserved',
        detail: `${originalHooks.filter((h) => h.onclick).length} onclick handler(s) verified intact.`,
      })
    } else if (missingOnclicks.length > 0) {
      push({
        category: 'Preserved Hooks',
        severity: 'fail',
        title: `Missing onclick handler(s) on ${missingOnclicks.join(', ')}`,
        detail: 'Inline JavaScript action handlers were removed during customization.',
      })
    }
  }

  // 3. ACCESSIBILITY
  const imgsMissingAlt = Array.from(doc.querySelectorAll('img')).filter(
    (img) => !img.hasAttribute('alt'),
  )
  if (imgsMissingAlt.length > 0) {
    push({
      category: 'Accessibility',
      severity: 'fail',
      title: `${imgsMissingAlt.length} image(s) missing alt text`,
      detail: 'Add descriptive alt attributes for screen readers and broken-image fallback.',
      fixable: true,
      fixActionId: 'img-alt',
    })
  } else {
    push({
      category: 'Accessibility',
      severity: 'pass',
      title: 'Image alt text check passed',
      detail: 'No <img> elements are missing alt attributes.',
    })
  }

  const iconOnlyButtons = Array.from(doc.querySelectorAll('button, a')).filter((el) => {
    const hasSvg = Boolean(el.querySelector('svg'))
    const text = (el.textContent ?? '').replace(/\s+/g, '').trim()
    return hasSvg && text.length === 0 && !el.getAttribute('aria-label') && !el.getAttribute('title')
  })

  if (iconOnlyButtons.length > 0) {
    const ids = iconOnlyButtons.map((b) => (b.id ? `#${b.id}` : b.tagName.toLowerCase())).join(', ')
    push({
      category: 'Accessibility',
      severity: 'fail',
      title: `${iconOnlyButtons.length} icon-only control(s) missing aria-label`,
      detail: `Controls (${ids}) have no visible text or aria-label for assistive technology.`,
      selector: ids,
      fixable: true,
      fixActionId: 'icon-aria',
    })
  } else {
    push({
      category: 'Accessibility',
      severity: 'pass',
      title: 'All icon-only controls labeled',
      detail: 'Interactive icon buttons include accessible names.',
    })
  }

  const unlabeledInputs = Array.from(
    doc.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"])'),
  ).filter((input) => {
    if (input.getAttribute('aria-label')) return false
    if (input.id && doc.querySelector(`label[for="${CSS.escape(input.id)}"]`)) return false
    return !input.closest('label')
  })

  if (unlabeledInputs.length > 0) {
    push({
      category: 'Accessibility',
      severity: 'warn',
      title: `${unlabeledInputs.length} form input(s) missing label / aria-label`,
      detail: 'Associate inputs with <label for="..."> or add aria-label.',
      fixable: true,
      fixActionId: 'input-label',
    })
  }

  const h1Count = doc.querySelectorAll('h1').length
  if (h1Count === 0) {
    push({
      category: 'Accessibility',
      severity: 'warn',
      title: 'No <h1> heading found',
      detail: 'Include one primary <h1> heading for clear document structure.',
    })
  } else {
    push({
      category: 'Accessibility',
      severity: 'pass',
      title: 'Primary heading hierarchy present',
      detail: `Detected ${h1Count} <h1> heading element(s).`,
    })
  }

  // 4. LEGACY / FLASH COMPATIBILITY
  const hasBackdropBlur = /backdrop-filter/i.test(allCssText)
  const hasCssVars = /var\(--/i.test(allCssText)
  const hasFlexOrGrid = /display:\s*(?:flex|inline-flex|grid|inline-grid)/i.test(allCssText)
  const hasBoxShadow = /box-shadow\s*:/i.test(allCssText)
  const hasGradient = /linear-gradient|radial-gradient/i.test(allCssText)
  const hasGoogleFontsLink = /fonts\.googleapis\.com/i.test(clean)
  const inlineStyledCount = doc.querySelectorAll('[style]').length

  if (hasBackdropBlur) {
    push({
      category: 'Legacy / Flash Compat',
      severity: mode === 'legacy' ? 'fail' : 'warn',
      title: 'backdrop-filter blur detected',
      detail: 'Unsupported in Flash/legacy HTML renderers. Transpiler strips it automatically.',
    })
  } else {
    push({
      category: 'Legacy / Flash Compat',
      severity: 'pass',
      title: 'No unsupported backdrop-filter blur',
      detail: 'Safe across legacy HTML/Flash engines.',
    })
  }

  if (hasCssVars) {
    push({
      category: 'Legacy / Flash Compat',
      severity: mode === 'legacy' ? 'fail' : 'warn',
      title: 'CSS custom properties var(--*) present',
      detail: 'Legacy engines do not evaluate var(). Switch to Legacy mode to resolve to static hex/px.',
    })
  } else {
    push({
      category: 'Legacy / Flash Compat',
      severity: 'pass',
      title: 'All CSS variables resolved',
      detail: 'Zero unresolved var(--*) references remain.',
    })
  }

  if (hasFlexOrGrid) {
    push({
      category: 'Legacy / Flash Compat',
      severity: mode === 'legacy' ? 'fail' : 'warn',
      title: 'Modern Flexbox / CSS Grid layout detected',
      detail: 'Legacy/Flash mode converts flex/grid containers into flat block/inline-block fallbacks.',
    })
  } else {
    push({
      category: 'Legacy / Flash Compat',
      severity: 'pass',
      title: 'Flat legacy-safe layout flow',
      detail: 'No un-transpiled Flexbox or CSS Grid rules detected.',
    })
  }

  if (hasBoxShadow || hasGradient) {
    push({
      category: 'Legacy / Flash Compat',
      severity: mode === 'legacy' ? 'warn' : 'warn',
      title: 'Modern shadows / gradients detected',
      detail: 'Toggle Legacy / Flash HTML mode to convert gradients to solid colors and simplify shadows.',
    })
  }

  if (hasGoogleFontsLink) {
    push({
      category: 'Legacy / Flash Compat',
      severity: mode === 'legacy' ? 'fail' : 'warn',
      title: 'External Google Fonts stylesheet linked',
      detail: 'Offline/legacy HTML environments should fall back to system-safe font stacks.',
    })
  } else {
    push({
      category: 'Legacy / Flash Compat',
      severity: 'pass',
      title: 'Self-contained typography (no external font links)',
      detail: 'No external Google Fonts dependency.',
    })
  }

  if (mode === 'legacy') {
    if (inlineStyledCount > 0) {
      push({
        category: 'Legacy / Flash Compat',
        severity: 'pass',
        title: `Inline style coverage active (${inlineStyledCount} elements)`,
        detail: 'Styles are self-contained in element style="..." attributes.',
      })
    } else {
      push({
        category: 'Legacy / Flash Compat',
        severity: 'warn',
        title: 'No inline style attributes found',
        detail: 'Run transpiler to inline stylesheet declarations.',
      })
    }
  }

  const passCount = findings.filter((f) => f.severity === 'pass').length
  const warnCount = findings.filter((f) => f.severity === 'warn').length
  const failCount = findings.filter((f) => f.severity === 'fail').length
  const fixableCount = findings.filter((f) => f.fixable).length

  // Score calculation
  const rawScore = 100 - failCount * 14 - warnCount * 4
  const score = Math.max(0, Math.min(100, Math.round(rawScore)))

  return {
    score,
    passCount,
    warnCount,
    failCount,
    fixableCount,
    findings,
    mode,
    checkedAt: Date.now(),
  }
}

/** Deterministic one-click Auto-Fixer for resolvable HTML & Accessibility checks. */
export function autoFixHtml(html: string): { html: string; fixedCount: number; actions: string[] } {
  const doc = parseHtml(html)
  const actions: string[] = []
  let fixedCount = 0

  if (!doc.documentElement.getAttribute('lang')) {
    doc.documentElement.setAttribute('lang', 'en')
    fixedCount += 1
    actions.push('Added lang="en" to <html>')
  }

  if (!doc.querySelector('meta[charset]')) {
    const meta = doc.createElement('meta')
    meta.setAttribute('charset', 'UTF-8')
    doc.head.prepend(meta)
    fixedCount += 1
    actions.push('Added <meta charset="UTF-8">')
  }

  if (!doc.querySelector('meta[name="viewport"]')) {
    const meta = doc.createElement('meta')
    meta.name = 'viewport'
    meta.content = 'width=device-width, initial-scale=1.0'
    doc.head.appendChild(meta)
    fixedCount += 1
    actions.push('Added responsive viewport meta tag')
  }

  if (!doc.querySelector('title')?.textContent?.trim()) {
    let title = doc.querySelector('title')
    if (!title) {
      title = doc.createElement('title')
      doc.head.appendChild(title)
    }
    title.textContent = 'UI Swap Studio Page'
    fixedCount += 1
    actions.push('Added missing <title>')
  }

  doc.querySelectorAll('a[href=""]').forEach((a) => {
    a.setAttribute('href', '#')
    fixedCount += 1
    actions.push('Replaced empty href="" with "#"')
  })

  doc.querySelectorAll('button:not([type])').forEach((btn) => {
    if (!btn.closest('form')) {
      btn.setAttribute('type', 'button')
      fixedCount += 1
      actions.push(`Added type="button" to ${btn.id ? `#${btn.id}` : 'button'}`)
    }
  })

  doc.querySelectorAll('img:not([alt])').forEach((img) => {
    const src = (img.getAttribute('src') ?? '').trim()
    const isDataUri = /^data:/i.test(src)
    const fileLabel = isDataUri
      ? 'Inline image'
      : (src.split('?')[0].split('/').pop()?.split('.')[0]?.replace(/[-_]/g, ' ').trim() || 'Page image')
    img.setAttribute('alt', fileLabel)
    fixedCount += 1
    actions.push(`Added alt="${fileLabel}" to <img>`)
  })

  doc.querySelectorAll('button, a').forEach((el) => {
    const hasSvg = Boolean(el.querySelector('svg'))
    const text = (el.textContent ?? '').replace(/\s+/g, '').trim()
    if (hasSvg && text.length === 0 && !el.getAttribute('aria-label') && !el.getAttribute('title')) {
      const hint = el.id
        ? el.id.replace(/^(btn|nav|icon|link)-?/i, '').replace(/[-_]/g, ' ').trim()
        : el.tagName.toLowerCase() === 'a'
          ? 'Link action'
          : 'Icon button'
      const label = hint.charAt(0).toUpperCase() + hint.slice(1)
      el.setAttribute('aria-label', label || 'Action button')
      fixedCount += 1
      actions.push(`Added aria-label="${label || 'Action button'}" to ${el.id ? `#${el.id}` : el.tagName.toLowerCase()}`)
    }
  })

  doc.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"])').forEach((input) => {
    const hasAria = Boolean(input.getAttribute('aria-label'))
    const hasForLabel = input.id && Boolean(doc.querySelector(`label[for="${CSS.escape(input.id)}"]`))
    if (!hasAria && !hasForLabel && !input.closest('label')) {
      const fallback = input.getAttribute('placeholder') || input.getAttribute('name') || 'Form input'
      input.setAttribute('aria-label', fallback)
      fixedCount += 1
      actions.push(`Added aria-label="${fallback}" to input`)
    }
  })

  const out = serializeDoc(doc)
  return { html: out, fixedCount, actions }
}

/**
 * Optional LLM-powered qualitative review hook.
 * Reads `VITE_GEMINI_API_KEY` from `.env` if the user configures one — never required for core studio usage.
 */
export async function runOptionalLLMReview(
  html: string,
  mode: OutputMode,
): Promise<{ enabled: boolean; summary: string }> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined
  if (!apiKey) {
    return {
      enabled: false,
      summary:
        'Deterministic local review active. Set VITE_GEMINI_API_KEY in .env to enable optional Gemini LLM qualitative audits.',
    }
  }

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a frontend QA reviewer. In 3 concise bullets, critique this ${mode} HTML snippet for accessibility, UX polish, and compatibility:\n\n${html.slice(0, 6000)}`,
                },
              ],
            },
          ],
        }),
      },
    )
    if (!resp.ok) {
      return { enabled: true, summary: `Optional Gemini review failed (${resp.status}).` }
    }
    const data = await resp.json()
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ?? 'No qualitative suggestions returned.'
    return { enabled: true, summary: text }
  } catch (err) {
    return {
      enabled: true,
      summary: `Optional Gemini review error: ${err instanceof Error ? err.message : 'Network error'}`,
    }
  }
}

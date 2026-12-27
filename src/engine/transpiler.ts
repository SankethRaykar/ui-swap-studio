import type { TranspileLogEntry, TranspileReport } from '../types'
import { parseHtml, serializeDoc } from './slotParser'

interface CssRuleEntry {
  selector: string
  declarations: Record<string, string>
  specificity: number
  order: number
}

const UNSUPPORTED_PROPS = new Set([
  'backdrop-filter',
  '-webkit-backdrop-filter',
  'clip-path',
  'mask-image',
  '-webkit-mask-image',
  'mix-blend-mode',
  'animation',
  'animation-name',
  'animation-duration',
  'transition',
  'transform',
  'will-change',
  'aspect-ratio',
])

const MODERN_LAYOUT_PROPS = new Set([
  'grid-template-columns',
  'grid-template-rows',
  'grid-column',
  'grid-row',
  'gap',
  'row-gap',
  'column-gap',
  'place-items',
  'justify-content',
  'align-items',
  'flex-direction',
  'flex-wrap',
])

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

function parseDeclarations(body: string): Record<string, string> {
  const decls: Record<string, string> = {}
  let current = ''
  let parenDepth = 0

  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i]
    if (ch === '(') parenDepth += 1
    else if (ch === ')' && parenDepth > 0) parenDepth -= 1
    if (ch === ';' && parenDepth === 0) {
      pushDecl(current, decls)
      current = ''
    } else {
      current += ch
    }
  }
  pushDecl(current, decls)
  return decls
}

function pushDecl(chunk: string, out: Record<string, string>): void {
  const idx = chunk.indexOf(':')
  if (idx === -1) return
  const prop = chunk.slice(0, idx).trim().toLowerCase()
  const val = chunk.slice(idx + 1).trim()
  if (!prop || !val) return
  out[prop] = val
}

function calculateSpecificity(selector: string, hasImportant: boolean): number {
  let score = hasImportant ? 10000 : 0
  const ids = (selector.match(/#[a-zA-Z0-9_-]+/g) ?? []).length
  const classes = (selector.match(/\.[a-zA-Z0-9_-]+/g) ?? []).length
  const attrs = (selector.match(/\[[^\]]+\]/g) ?? []).length
  const tags = (selector.replace(/[#.][a-zA-Z0-9_-]+|\[[^\]]+\]/g, ' ').match(/\b[a-zA-Z][a-zA-Z0-9-]*\b/g) ?? []).length
  score += ids * 100 + (classes + attrs) * 10 + tags
  return score
}

function resolveVars(
  value: string,
  vars: Record<string, string>,
  onResolve?: (varName: string, resolved: string) => void,
): string {
  let result = value
  for (let pass = 0; pass < 6; pass += 1) {
    if (!result.includes('var(')) break
    const next = result.replace(
      /var\(\s*(--[a-zA-Z0-9_-]+)\s*(?:,\s*([^)]+))?\)/g,
      (full, name: string, fallback?: string) => {
        const mapped = vars[name]
        if (mapped) {
          onResolve?.(name, mapped)
          return mapped
        }
        if (fallback) {
          const cleanFallback = fallback.trim()
          onResolve?.(name, cleanFallback)
          return cleanFallback
        }
        return full
      },
    )
    if (next === result) break
    result = next
  }
  return result
}

function extractFirstColorFromGradient(value: string): string | null {
  const hexMatch = value.match(/#[0-9a-fA-F]{3,8}/)
  if (hexMatch) return hexMatch[0]
  const rgbMatch = value.match(/rgba?\([^)]+\)/i)
  if (rgbMatch) return rgbMatch[0]
  return null
}

function rgbaToSolidFallback(value: string): string | null {
  const match = value.match(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/i)
  if (!match) return null
  const r = Number(match[1])
  const g = Number(match[2])
  const b = Number(match[3])
  const a = Number(match[4])
  if (a >= 0.95) {
    return toHex(r, g, b)
  }
  // Blend gently against dark slate background (#0b0f19) for legacy contrast stability
  const bgR = 11
  const bgG = 15
  const bgB = 25
  const nr = Math.round(r * a + bgR * (1 - a))
  const ng = Math.round(g * a + bgG * (1 - a))
  const nb = Math.round(b * a + bgB * (1 - a))
  return toHex(nr, ng, nb)
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0')
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`
}

function simplifyFontFamily(value: string): { stack: string; changed: boolean } {
  const lower = value.toLowerCase()
  const safeDirect = ['arial', 'helvetica', 'georgia', 'times new roman', 'courier new', 'verdana', 'trebuchet ms']
  const firstFont = value.split(',')[0]?.replace(/['"]/g, '').trim().toLowerCase() ?? ''
  if (safeDirect.includes(firstFont)) {
    return { stack: value, changed: false }
  }
  if (lower.includes('mono') || lower.includes('jetbrains') || lower.includes('consolas') || lower.includes('courier')) {
    return { stack: "'Courier New', Courier, monospace", changed: true }
  }
  if (lower.includes('playfair') || lower.includes('fraunces') || lower.includes('serif') || lower.includes('georgia')) {
    return { stack: "Georgia, 'Times New Roman', serif", changed: true }
  }
  return { stack: 'Arial, Helvetica, sans-serif', changed: true }
}

/**
 * Transpiles modern HTML/CSS into self-contained Legacy / Flash-compatible HTML:
 * - Resolves CSS custom properties (`var(--token)`) to concrete hex/px values
 * - Inlines matching stylesheet rules directly into `style="..."` attributes
 * - Strips unsupported CSS (`backdrop-filter`, `animation`, `clip-path`, etc.)
 * - Converts gradients/rgba/Google Fonts to legacy-safe fallbacks
 * - Produces a structured `TranspileReport` for the Transpiler Log UI
 */
export function transpileToLegacyHtml(sourceHtml: string): TranspileReport {
  const sourceBytes = new Blob([sourceHtml]).size
  const doc = parseHtml(sourceHtml)
  const logs: TranspileLogEntry[] = []
  let logSeq = 1
  const pushLog = (entry: Omit<TranspileLogEntry, 'id'>) => {
    if (logs.length < 250) {
      logs.push({ ...entry, id: `tr-${logSeq++}` })
    }
  }

  // Remove preview-only studio attributes & overlay styles
  doc.querySelectorAll('#studio-overlay-styles').forEach((n) => n.remove())
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      if (attr.name.startsWith('data-uis-')) {
        el.removeAttribute(attr.name)
      }
    }
  })

  // Collect raw CSS from all <style> tags
  const styleTags = Array.from(doc.querySelectorAll('style'))
  let combinedCss = ''
  for (const tag of styleTags) {
    combinedCss += `\n${tag.textContent ?? ''}`
    tag.remove()
  }

  // Strip Google Fonts & preconnect links for strict offline/legacy HTML
  let googleFontsSimplified = 0
  doc.querySelectorAll('link[rel="stylesheet"], link[rel="preconnect"]').forEach((link) => {
    const href = link.getAttribute('href') ?? ''
    if (href.includes('fonts.googleapis.com') || href.includes('fonts.gstatic.com')) {
      if (href.includes('fonts.googleapis.com')) {
        googleFontsSimplified += 1
        pushLog({
          type: 'font',
          property: 'link[href]',
          from: href,
          to: 'removed (safe web font stack)',
          note: 'Removed external Google Fonts stylesheet for Flash/Legacy self-contained output.',
        })
      }
      link.remove()
    }
  })

  // Parse CSS blocks manually (supports nested @media and @keyframes)
  const cleanCss = stripCssComments(combinedCss)
  const cssVars: Record<string, string> = {}
  const rules: CssRuleEntry[] = []
  let mediaRulesLogged = 0
  let keyframesRemoved = 0
  let ruleOrder = 0

  let cursor = 0
  while (cursor < cleanCss.length) {
    const openBrace = cleanCss.indexOf('{', cursor)
    if (openBrace === -1) break
    const prelude = cleanCss.slice(cursor, openBrace).trim()
    let depth = 1
    let idx = openBrace + 1
    while (idx < cleanCss.length && depth > 0) {
      if (cleanCss[idx] === '{') depth += 1
      else if (cleanCss[idx] === '}') depth -= 1
      idx += 1
    }
    const body = cleanCss.slice(openBrace + 1, idx - 1).trim()
    cursor = idx

    if (!prelude) continue

    if (prelude.startsWith('@keyframes') || prelude.startsWith('@-webkit-keyframes')) {
      keyframesRemoved += 1
      pushLog({
        type: 'strip',
        selector: prelude,
        note: 'Removed CSS @keyframes animation block (unsupported in Legacy/Flash engines).',
      })
      continue
    }

    if (prelude.startsWith('@media')) {
      mediaRulesLogged += 1
      pushLog({
        type: 'layout',
        selector: prelude,
        note: 'Skipped responsive @media block in flat Legacy/Flash mode.',
      })
      continue
    }

    if (prelude.startsWith('@')) {
      continue
    }

    const decls = parseDeclarations(body)
    const selectors = prelude.split(',').map((s) => s.trim()).filter(Boolean)

    for (const sel of selectors) {
      if (sel === ':root' || sel === 'html') {
        for (const [prop, val] of Object.entries(decls)) {
          if (prop.startsWith('--')) {
            cssVars[prop] = val.replace(/\s*!important\s*/i, '').trim()
          }
        }
        if (sel === ':root') continue
      }

      // Skip hover/active/pseudo-element rules from inline application
      if (/:(hover|active|focus|before|after|visited)\b|::/.test(sel)) {
        continue
      }

      rules.push({
        selector: sel,
        declarations: decls,
        specificity: calculateSpecificity(sel, false),
        order: ruleOrder++,
      })
    }
  }

  let cssVariablesResolved = 0
  let propertiesStripped = 0
  let propertiesConverted = 0
  let inlineDeclarationsWritten = 0
  const resolvedVarPairs = new Set<string>()

  // Accumulate resolved declarations per DOM Element
  const elementStyles = new Map<Element, Map<string, { value: string; score: number; order: number }>>()

  const setElStyle = (el: Element, prop: string, rawVal: string, baseSpec: number, order: number) => {
    const isImportant = /!important\s*$/i.test(rawVal)
    const score = baseSpec + (isImportant ? 10000 : 0)
    const value = rawVal.replace(/\s*!important\s*$/i, '').trim()

    let map = elementStyles.get(el)
    if (!map) {
      map = new Map()
      elementStyles.set(el, map)
    }
    const prev = map.get(prop)
    if (!prev || score > prev.score || (score === prev.score && order >= prev.order)) {
      map.set(prop, { value, score, order })
    }
  }

  for (const rule of rules) {
    let matchedElements: Element[] = []
    try {
      matchedElements = Array.from(doc.querySelectorAll(rule.selector))
    } catch {
      continue
    }
    if (matchedElements.length === 0) continue

    for (const [prop, rawVal] of Object.entries(rule.declarations)) {
      if (prop.startsWith('--')) continue
      const resolvedVal = resolveVars(rawVal, cssVars, (varName, to) => {
        cssVariablesResolved += 1
        const key = `${varName}->${to}`
        if (!resolvedVarPairs.has(key)) {
          resolvedVarPairs.add(key)
          pushLog({
            type: 'var',
            selector: rule.selector,
            property: prop,
            from: `var(${varName})`,
            to,
            note: `Resolved CSS variable ${varName} to static value.`,
          })
        }
      })

      for (const el of matchedElements) {
        setElStyle(el, prop, resolvedVal, rule.specificity, rule.order)
      }
    }
  }

  // Merge any pre-existing inline style="" attributes (highest priority except !important)
  doc.querySelectorAll('[style]').forEach((el) => {
    const inlineDecls = parseDeclarations(el.getAttribute('style') ?? '')
    for (const [prop, rawVal] of Object.entries(inlineDecls)) {
      if (prop.startsWith('--')) continue
      const resolvedVal = resolveVars(rawVal, cssVars, (varName, to) => {
        cssVariablesResolved += 1
        const key = `${varName}->${to}`
        if (!resolvedVarPairs.has(key)) {
          resolvedVarPairs.add(key)
          pushLog({
            type: 'var',
            selector: el.tagName.toLowerCase(),
            property: prop,
            from: `var(${varName})`,
            to,
            note: `Resolved inline CSS variable ${varName}.`,
          })
        }
      })
      setElStyle(el, prop, resolvedVal, 1000, 999999)
    }
  })

  // Apply Flash/Legacy compatibility conversions and write clean inline style="..."
  const strippedLogged = new Set<string>()
  const convertedLogged = new Set<string>()

  elementStyles.forEach((declMap, el) => {
    const tag = el.tagName.toLowerCase()
    const idOrTag = el.id ? `#${el.id}` : tag
    const finalPairs: Record<string, string> = {}

    declMap.forEach(({ value }, prop) => {
      if (UNSUPPORTED_PROPS.has(prop)) {
        propertiesStripped += 1
        const key = `${prop}|${idOrTag}`
        if (!strippedLogged.has(key)) {
          strippedLogged.add(key)
          pushLog({
            type: 'strip',
            selector: idOrTag,
            property: prop,
            from: value,
            note: `Stripped unsupported property "${prop}" for Flash/Legacy compatibility.`,
          })
        }
        return
      }

      if (prop === 'filter' && /blur|drop-shadow|brightness|saturate/i.test(value)) {
        propertiesStripped += 1
        pushLog({
          type: 'strip',
          selector: idOrTag,
          property: prop,
          from: value,
          note: 'Stripped modern CSS filter effect.',
        })
        return
      }

      if (prop === 'box-shadow') {
        if (value !== 'none') {
          propertiesStripped += 1
          const key = `shadow|${idOrTag}`
          if (!strippedLogged.has(key)) {
            strippedLogged.add(key)
            pushLog({
              type: 'strip',
              selector: idOrTag,
              property: 'box-shadow',
              from: value,
              note: 'Removed box-shadow for legacy flat rendering.',
            })
          }
          // Preserve a crisp hairline border if none exists
          if (!declMap.has('border') && !declMap.has('border-top')) {
            finalPairs['border'] = '1px solid #334155'
          }
        }
        return
      }

      if ((prop === 'background' || prop === 'background-image') && /gradient\(/i.test(value)) {
        const solid = extractFirstColorFromGradient(value)
        if (solid) {
          const finalColor = solid.toLowerCase().startsWith('rgba(')
            ? (rgbaToSolidFallback(solid) ?? solid)
            : solid
          finalPairs['background-color'] = finalColor
          propertiesConverted += 1
          const key = `grad|${idOrTag}|${finalColor}`
          if (!convertedLogged.has(key)) {
            convertedLogged.add(key)
            pushLog({
              type: 'convert',
              selector: idOrTag,
              property: 'background',
              from: 'linear-gradient(...)',
              to: finalColor,
              note: 'Converted CSS gradient to solid background-color fallback.',
            })
          }
        }
        return
      }

      if (prop === 'display' && (value === 'grid' || value === 'inline-grid')) {
        finalPairs['display'] = 'block'
        propertiesConverted += 1
        pushLog({
          type: 'layout',
          selector: idOrTag,
          property: 'display',
          from: value,
          to: 'block',
          note: 'Converted CSS Grid container to flat block fallback.',
        })
        return
      }

      if (prop === 'display' && (value === 'flex' || value === 'inline-flex')) {
        finalPairs['display'] = value === 'inline-flex' ? 'inline-block' : 'block'
        propertiesConverted += 1
        const key = `flex|${idOrTag}`
        if (!convertedLogged.has(key)) {
          convertedLogged.add(key)
          pushLog({
            type: 'layout',
            selector: idOrTag,
            property: 'display',
            from: value,
            to: finalPairs['display'],
            note: `Downgraded ${value} to ${finalPairs['display']} for legacy compatibility.`,
          })
        }
        return
      }

      if (MODERN_LAYOUT_PROPS.has(prop)) {
        if (prop === 'gap' || prop === 'row-gap' || prop === 'column-gap') {
          propertiesStripped += 1
          const key = `gap|${idOrTag}`
          if (!strippedLogged.has(key)) {
            strippedLogged.add(key)
            pushLog({
              type: 'layout',
              selector: idOrTag,
              property: prop,
              from: value,
              note: 'Stripped modern flex/grid gap property.',
            })
          }
        }
        return
      }

      if (prop === 'font-family') {
        const simplified = simplifyFontFamily(value)
        finalPairs['font-family'] = simplified.stack
        if (simplified.changed) {
          googleFontsSimplified += 1
          const key = `font|${value}`
          if (!convertedLogged.has(key)) {
            convertedLogged.add(key)
            pushLog({
              type: 'font',
              selector: idOrTag,
              property: 'font-family',
              from: value,
              to: simplified.stack,
              note: 'Mapped custom font to web-safe legacy typography stack.',
            })
          }
        }
        return
      }

      if (/rgba\(/i.test(value)) {
        const solid = rgbaToSolidFallback(value)
        if (solid) {
          finalPairs[prop] = solid
          propertiesConverted += 1
          const key = `rgba|${prop}|${solid}`
          if (!convertedLogged.has(key)) {
            convertedLogged.add(key)
            pushLog({
              type: 'convert',
              selector: idOrTag,
              property: prop,
              from: value,
              to: solid,
              note: 'Blended rgba() alpha color to solid hex fallback.',
            })
          }
          return
        }
      }

      if (prop === 'position' && value === 'sticky') {
        finalPairs['position'] = 'static'
        propertiesConverted += 1
        pushLog({
          type: 'layout',
          selector: idOrTag,
          property: 'position',
          from: 'sticky',
          to: 'static',
          note: 'Converted position: sticky to static for legacy engines.',
        })
        return
      }

      finalPairs[prop] = value
    })

    // Ensure buttons & cards in legacy mode maintain readable spacing when flex was removed
    if (tag === 'a' || tag === 'button') {
      if (!finalPairs['vertical-align']) finalPairs['vertical-align'] = 'middle'
    }
    if (el.classList.contains('card') && !finalPairs['margin-bottom']) {
      finalPairs['margin-bottom'] = '16px'
    }

    const styleString = Object.entries(finalPairs)
      .map(([k, v]) => {
        inlineDeclarationsWritten += 1
        return `${k}: ${v}`
      })
      .join('; ')

    if (styleString) {
      el.setAttribute('style', styleString)
    } else {
      el.removeAttribute('style')
    }
  })

  // Strip unused shimmer sheen helper spans created by Magic UI button in strict legacy mode
  doc.querySelectorAll('.uis-shimmer-sheen').forEach((n) => n.remove())

  // Add a tiny legacy reset style comment to clarify self-contained output
  const metaComment = doc.createComment(
    ` Transpiled by UI Swap Studio — Flash/Legacy Compatibility Mode (inlined ${inlineDeclarationsWritten} style declarations, resolved ${cssVariablesResolved} CSS vars, stripped ${propertiesStripped} unsupported props) `,
  )
  doc.documentElement.insertBefore(metaComment, doc.head)

  const html = serializeDoc(doc)
  const outputBytes = new Blob([html]).size

  // Calculate compatibility score based on remaining risky patterns in final output
  let compatScore = 100
  if (/backdrop-filter/i.test(html)) compatScore -= 20
  if (/var\(--/i.test(html)) compatScore -= 15
  if (/display:\s*(?:flex|grid)/i.test(html)) compatScore -= 15
  if (/@keyframes/i.test(html)) compatScore -= 10
  if (/fonts\.googleapis\.com/i.test(html)) compatScore -= 10
  if (/linear-gradient\(/i.test(html)) compatScore -= 10

  return {
    html,
    inlineDeclarationsWritten,
    cssVariablesResolved,
    propertiesStripped,
    propertiesConverted,
    googleFontsSimplified,
    mediaRulesLogged,
    keyframesRemoved,
    sourceBytes,
    outputBytes,
    compatibilityScore: Math.max(0, compatScore),
    logs,
  }
}

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
])

const INLINE_TAGS = new Set([
  'a',
  'abbr',
  'b',
  'code',
  'em',
  'i',
  'label',
  'mark',
  'small',
  'span',
  'strong',
  'sub',
  'sup',
  'time',
])

/**
 * Lightweight, deterministic HTML formatter so exported HTML and the Dev Code Editor
 * stay clean and readable without external dependencies.
 * Preserves content inside `<style>`, `<script>`, `<pre>`, and `<textarea>` verbatim.
 */
export function formatHtml(rawHtml: string): string {
  const input = rawHtml.trim()
  if (!input) return ''

  // Protect raw-text blocks (<style>, <script>, <pre>, <textarea>, <!-- comments -->)
  const protectedBlocks: string[] = []
  const placeholderPrefix = '__UIS_PROTECTED_'

  const shielded = input.replace(
    /<!--[\s\S]*?-->|<(style|script|pre|textarea|svg)\b[^>]*>[\s\S]*?<\/\1>/gi,
    (match) => {
      const idx = protectedBlocks.length
      protectedBlocks.push(match)
      return `${placeholderPrefix}${idx}__`
    },
  )

  // Tokenize into tags and text nodes
  const tokens = shielded.match(/<[^>]+>|[^<]+/g) ?? []
  const lines: string[] = []
  let indent = 0
  const pad = () => '  '.repeat(Math.max(0, indent))

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]
    if (!token.trim()) continue

    // Protected placeholder
    if (token.includes(placeholderPrefix)) {
      const trimmed = token.trim()
      const replaced = trimmed.replace(
        new RegExp(`${placeholderPrefix}(\\d+)__`, 'g'),
        (_, n: string) => protectedBlocks[Number(n)] ?? '',
      )
      // Keep <svg> icons compact on one line
      if (/^<svg\b/i.test(replaced)) {
        lines.push(`${pad()}${replaced.replace(/\s*\n\s*/g, ' ').trim()}`)
        continue
      }
      // Check if placeholder is a <style>/<script> block to indent neatly
      if (/^<(style|script)\b/i.test(replaced)) {
        const tagMatch = replaced.match(/^(<(?:style|script)\b[^>]*>)([\s\S]*?)(<\/(?:style|script)>)$/i)
        if (tagMatch) {
          lines.push(`${pad()}${tagMatch[1]}`)
          const inner = tagMatch[2].trim()
          if (inner) {
            const innerLines = inner.split('\n').map((l) => l.trimEnd())
            for (const l of innerLines) {
              lines.push(l ? `${pad()}  ${l.trim()}` : '')
            }
          }
          lines.push(`${pad()}${tagMatch[3]}`)
          continue
        }
      }
      lines.push(`${pad()}${replaced}`)
      continue
    }

    if (token.startsWith('<!')) {
      lines.push(token.trim())
      continue
    }

    // Closing tag
    if (token.startsWith('</')) {
      const tagName = token.match(/^<\/([a-zA-Z0-9-]+)/)?.[1]?.toLowerCase() ?? ''
      if (tagName === 'head' || tagName === 'body' || tagName === 'html') {
        indent = Math.max(0, indent - 1)
      } else if (!INLINE_TAGS.has(tagName)) {
        indent = Math.max(0, indent - 1)
      }
      lines.push(`${pad()}${token.trim()}`)
      continue
    }

    // Opening or self-closing tag
    if (token.startsWith('<')) {
      const tagName = token.match(/^<([a-zA-Z0-9-]+)/)?.[1]?.toLowerCase() ?? ''
      const isSelfClosing = token.endsWith('/>') || VOID_TAGS.has(tagName)

      // Keep short leaf elements (like <h1>Text</h1>, <title>...</title>, <p>Short</p>) on one line
      const nextText = tokens[i + 1]
      const afterClose = tokens[i + 2]
      if (
        !isSelfClosing &&
        nextText &&
        !nextText.startsWith('<') &&
        !nextText.includes(placeholderPrefix) &&
        afterClose &&
        afterClose.toLowerCase() === `</${tagName}>` &&
        nextText.trim().length <= 80 &&
        !nextText.includes('\n')
      ) {
        lines.push(`${pad()}${token.trim()}${nextText.trim()}${afterClose.trim()}`)
        i += 2
        continue
      }

      lines.push(`${pad()}${token.trim()}`)

      if (!isSelfClosing && !INLINE_TAGS.has(tagName)) {
        indent += 1
      }
      continue
    }

    // Plain text node
    const normalized = token.replace(/\s+/g, ' ').trim()
    if (normalized) {
      lines.push(`${pad()}${normalized}`)
    }
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n')
}

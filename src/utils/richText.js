// Lesson bodies come from the API either as simple HTML or as Markdown-like text
// ("## Heading", "1. item", "- item", **bold**, `code`). This turns both into
// safe HTML: only a small list of tags/attributes is kept, scripts and
// event handlers are dropped, and links are limited to http(s)/mailto.

const ALLOWED_TAGS = new Set(['P', 'BR', 'H2', 'H3', 'H4', 'STRONG', 'B', 'EM', 'I', 'U', 'UL', 'OL', 'LI', 'CODE', 'PRE', 'BLOCKQUOTE', 'A', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'HR', 'SPAN', 'DIV'])

const escapeHtml = text => text.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const inline = text => escapeHtml(text)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')

function markdownToHtml(source) {
  const out = []
  let list = null // 'ul' | 'ol'
  let para = []
  let code = null
  const flushPara = () => { if (para.length) { out.push(`<p>${para.map(inline).join('<br>')}</p>`); para = [] } }
  const closeList = () => { if (list) { out.push(`</${list}>`); list = null } }

  for (const raw of source.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd()
    if (code !== null) {
      if (line.trim().startsWith('```')) { out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`); code = null } else code.push(raw)
      continue
    }
    if (line.trim().startsWith('```')) { flushPara(); closeList(); code = []; continue }
    const heading = line.match(/^(#{1,4})\s+(.*)$/)
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/)
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/)
    if (!line.trim()) { flushPara(); closeList(); continue }
    if (heading) {
      flushPara(); closeList()
      const level = Math.min(4, Math.max(2, heading[1].length + 1))
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`)
    } else if (bullet || numbered) {
      flushPara()
      const type = bullet ? 'ul' : 'ol'
      if (list !== type) { closeList(); out.push(`<${type}>`); list = type }
      out.push(`<li>${inline((bullet || numbered)[1])}</li>`)
    } else if (line.startsWith('> ')) {
      flushPara(); closeList()
      out.push(`<blockquote>${inline(line.slice(2))}</blockquote>`)
    } else {
      closeList()
      para.push(line.trim())
    }
  }
  if (code !== null) out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`)
  flushPara(); closeList()
  return out.join('')
}

function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html')
  const root = doc.body.firstElementChild
  const clean = node => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.COMMENT_NODE) { child.remove(); continue }
      if (child.nodeType !== Node.ELEMENT_NODE) continue
      if (!ALLOWED_TAGS.has(child.tagName)) {
        // Drop dangerous elements entirely; unwrap harmless unknown ones.
        if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'FORM', 'INPUT', 'TEXTAREA', 'BUTTON', 'svg', 'SVG', 'MATH', 'TEMPLATE'].includes(child.tagName)) child.remove()
        else { clean(child); child.replaceWith(...child.childNodes) }
        continue
      }
      for (const attr of [...child.attributes]) {
        const keep = child.tagName === 'A' && attr.name === 'href'
        if (!keep) child.removeAttribute(attr.name)
      }
      if (child.tagName === 'A') {
        const href = child.getAttribute('href') || ''
        let ok = false
        try { ok = ['http:', 'https:', 'mailto:'].includes(new URL(href, window.location.origin).protocol) } catch { ok = false }
        if (ok) { child.setAttribute('target', '_blank'); child.setAttribute('rel', 'noopener noreferrer') } else child.removeAttribute('href')
      }
      clean(child)
    }
  }
  clean(root)
  return root.innerHTML
}

export function renderLessonBody(text) {
  if (!text || typeof text !== 'string') return ''
  const looksLikeHtml = /^\s*<([a-z][a-z0-9]*)\b[^>]*>/i.test(text)
  return sanitizeHtml(looksLikeHtml ? text : markdownToHtml(text))
}

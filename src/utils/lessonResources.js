export function lessonResources(lesson) {
  if (!lesson || lesson.isLocked) return []
  const links = new Map()
  function add(value, name = '', type = '') {
    if (typeof value !== 'string' || !value.trim() || value.trim().startsWith('#')) return
    try {
      const url = new URL(value.trim(), window.location.origin)
      if (['https:', 'http:'].includes(url.protocol)) {
        const existing = links.get(url.href)
        const isPdf = type === 'application/pdf' || /\.pdf$/i.test(name) || /\.pdf$/i.test(url.pathname)
        links.set(url.href, { href: url.href, name: name || existing?.name || '', isPdf: isPdf || !!existing?.isPdf })
      }
    } catch {
      // Ignore malformed links without hiding the other resources.
    }
  }
  add(lesson.external_url)
  add(lesson.file_url, lesson.metadata?.document?.name, lesson.metadata?.document?.type)
  add(lesson.metadata?.resource_url)
  if (['file', 'url'].includes(lesson.content_type)) add(lesson.video_url || lesson.videoUrl)
  for (const file of Object.values(lesson.metadata?.attachments || {})) {
    if (file?.downloadable !== false) add(file?.url, file?.name, file?.type)
  }
  return [...links.values()]
}

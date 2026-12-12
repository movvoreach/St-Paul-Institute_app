export function resolveVideoSource(value, base = globalThis.location?.origin) {
  try {
    const source = value.trim()
    const url = base ? new URL(source, base) : new URL(source)
    if (!['https:', 'http:'].includes(url.protocol)) return { type: 'invalid', url: '' }
    const host = url.hostname.toLowerCase()
    const youtubeHosts = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com']
    if (host === 'youtu.be' || youtubeHosts.includes(host)) {
      const id = host === 'youtu.be' ? url.pathname.split('/')[1]
        : url.pathname === '/watch' ? url.searchParams.get('v')
          : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]
      if (!/^[\w-]{11}$/.test(id || '')) return { type: 'invalid', url: '' }
      const embed = new URL(`https://www.youtube.com/embed/${id}`)
      embed.searchParams.set('playsinline', '1')
      embed.searchParams.set('rel', '0')
      return { type: 'embed', url: embed.href, original: url.href }
    }
    return { type: 'file', url: url.href, original: url.href }
  } catch { return { type: 'invalid', url: '' } }
}

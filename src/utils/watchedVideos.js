import { reactive } from 'vue'

// How much of each video this student has watched, kept on this device: { "user:lesson": { videoId: percent } }
const cache = reactive({})
const keyFor = (user, lesson) => `${user}:${lesson}`

export function loadWatched(user, lessonIds) {
  for (const id of lessonIds) {
    const key = keyFor(user, id)
    if (cache[key]) continue
    let stored = null
    try { stored = JSON.parse(localStorage.getItem('spi-watched:' + key)) } catch {}
    cache[key] = stored && typeof stored === 'object' ? stored : {}
  }
}

export const watchedPercent = (user, lesson, videoId) => Number(cache[keyFor(user, lesson)]?.[videoId]) || 0

export function setWatched(user, lesson, videoId, percent) {
  if (percent <= watchedPercent(user, lesson, videoId)) return
  const key = keyFor(user, lesson)
  cache[key] = { ...cache[key], [videoId]: percent }
  try { localStorage.setItem('spi-watched:' + key, JSON.stringify(cache[key])) } catch {}
}

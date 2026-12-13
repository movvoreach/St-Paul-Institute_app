<template>
  <div class="space-y-2">
    <div class="aspect-video overflow-hidden rounded-2xl bg-black shadow-[0_12px_32px_-20px_rgba(15,23,42,.55)] ring-1 ring-black/5">
      <iframe v-if="source.type === 'embed'" ref="embedRef" :key="source.url" :src="embedUrl"
        :title="title" class="h-full w-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      <video v-else-if="source.type === 'file'" :key="source.url" ref="videoRef"
        :src="source.url" class="h-full w-full object-contain" controls playsinline preload="metadata"
        @error="handleError" @loadeddata="playbackError = ''" @timeupdate="handleTimeUpdate" @ended="handleTimeUpdate"></video>
      <div v-else class="flex h-full items-center justify-center p-6 text-center text-sm text-slate-300">
        This lesson needs a valid YouTube link or a direct video file URL.
      </div>
    </div>
    <p v-if="playbackError" role="alert" class="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{{ playbackError }}</p>
    <div v-if="source.original" class="flex justify-end text-xs">
      <a :href="source.original" target="_blank" rel="noopener noreferrer" class="font-semibold text-[#0568a0] hover:underline">Open video ↗</a>
    </div>
  </div>
</template>
<script setup>
import { computed, ref, watch, onUnmounted } from 'vue'
import { watchCoverage } from '@/utils/watchCoverage'
import { resolveVideoSource } from '@/utils/videoSource'
const props = defineProps({ src: { type: String, required: true }, title: { type: String, default: 'Lesson video' } })
const emit = defineEmits(['progress'])
const videoRef = ref(null)
const playbackError = ref('')
const source = computed(() => resolveVideoSource(props.src, window.location.origin))
const embedRef = ref(null)
const embedUrl = computed(() => {
  const url = new URL(source.value.url)
  url.searchParams.set('enablejsapi', '1')
  url.searchParams.set('origin', window.location.origin)
  return url.href
})
let timer
let player
function stopTracking() {
  clearInterval(timer)
  player?.destroy()
  player = null
}
onUnmounted(stopTracking)
watch(embedRef, frame => {
  stopTracking()
  if (!frame) return
  if (!window.YT?.Player && !document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    document.head.append(script)
  }
  const coverage = watchCoverage()
  let prev = null
  let attempts = 0
  timer = setInterval(() => {
    if (!window.YT?.Player) {
      if (++attempts >= 60) {
        clearInterval(timer)
        playbackError.value = 'YouTube progress tracking unavailable. Reload to retry.'
      }
      return
    }
    if (!player) player = new window.YT.Player(frame)
    if (!player.getPlayerState) return
    const now = player.getCurrentTime()
    const playing = player.getPlayerState() === 1
    const elapsed = performance.now()
    if (prev && now > prev.time && now - prev.time <= Math.min(2, (elapsed - prev.at) / 1000 * player.getPlaybackRate() + 0.3)) {
      emit('progress', coverage(prev.time, now, player.getDuration()))
    }
    prev = playing ? { time: now, at: elapsed } : null
  }, 250)
})
watch(() => props.src, () => { playbackError.value = '' })
function handleError() {
  const code = videoRef.value?.error?.code
  playbackError.value = code === 2 ? 'The video could not be downloaded. Check your connection or open the video link.'
    : code === 3 ? 'Your browser could not decode this video. Try an MP4 encoded with H.264.'
      : 'This URL is unavailable or is not a supported video file. Try opening the video link.'
}
function handleTimeUpdate() {
  const video = videoRef.value
  if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return
  const played = video.played
  let seconds = 0
  for (let i = 0; i < played.length; i++) seconds += played.end(i) - played.start(i)
  emit('progress', Math.min(100, seconds / video.duration * 100))
}
</script>

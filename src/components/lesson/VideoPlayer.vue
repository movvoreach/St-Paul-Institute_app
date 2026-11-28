<template>
  <div class="space-y-2">
    <div class="aspect-video overflow-hidden rounded-xl bg-slate-950">
      <iframe v-if="source.type === 'embed'" :key="source.url" :src="source.url"
        :title="title" class="h-full w-full border-0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      <video v-else-if="source.type === 'file'" :key="source.url" ref="videoRef"
        :src="source.url" class="h-full w-full object-contain" controls playsinline preload="metadata"
        @error="handleError" @loadeddata="playbackError = ''" @timeupdate="handleTimeUpdate" @ended="$emit('ended')"></video>
      <div v-else class="flex h-full items-center justify-center p-6 text-center text-sm text-slate-300">
        This lesson needs a valid YouTube link or a direct video file URL.
      </div>
    </div>
    <p v-if="playbackError" role="alert" class="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{{ playbackError }}</p>
    <div v-if="source.original" class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
      <span v-if="source.type === 'embed'">When you finish watching, mark this lesson complete below.</span>
      <span v-else>Use the player controls to adjust playback speed or enter fullscreen.</span>
      <a :href="source.original" target="_blank" rel="noopener noreferrer" class="font-semibold text-[#0568a0] hover:underline">Open video ↗</a>
    </div>
  </div>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { resolveVideoSource } from '@/utils/videoSource'
const props = defineProps({ src: { type: String, required: true }, title: { type: String, default: 'Lesson video' } })
const emit = defineEmits(['ended', 'progress'])
const videoRef = ref(null)
const playbackError = ref('')
const source = computed(() => resolveVideoSource(props.src, window.location.origin))
watch(() => props.src, () => { playbackError.value = '' })
function handleError() {
  const code = videoRef.value?.error?.code
  playbackError.value = code === 2 ? 'The video could not be downloaded. Check your connection or open the video link.'
    : code === 3 ? 'Your browser could not decode this video. Try an MP4 encoded with H.264.'
      : 'This URL is unavailable or is not a supported video file. Try opening the video link.'
}
function handleTimeUpdate() {
  const video = videoRef.value
  if (video && Number.isFinite(video.duration) && video.duration > 0) emit('progress', video.currentTime / video.duration * 100)
}
</script>

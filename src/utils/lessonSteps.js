import { BookOpen, ClipboardList, FileText, NotebookPen, Paperclip, Video } from 'lucide-vue-next'
import { tr } from '@/utils/tr'
import { lessonResources } from '@/utils/lessonResources'

/** "Lesson 1.2: Subnets" -> "Subnets". The page adds its own number, so the typed one is dropped. */
export const plainTitle = title => {
  const text = (title || '').trim()
  return text.replace(/^(?:lesson\s*[\d.]+\s*[:.\-]?|\d+[.)])\s*/i, '') || text
}

/** Every video of a lesson in playing order: the main one, then the extra ones added by the teacher. */
export function lessonVideos(lesson) {
  if (!lesson || lesson.isLocked || ['file', 'url'].includes(lesson.content_type)) return []
  const main = lesson.videoUrl || lesson.video_url
  const extra = Array.isArray(lesson.metadata?.videos) ? lesson.metadata.videos : []
  const list = [
    ...(main ? [{ url: main, title: lesson.metadata?.video?.title, minutes: lesson.duration_minutes, uploaded: !!lesson.metadata?.video?.stream_url }] : []),
    ...extra.filter(video => video?.url),
  ]
  return list.map((video, index) => ({
    url: video.url,
    // Uploaded files get a new signed address each time, so they need a fixed id.
    id: video.uploaded ? 'upload' : video.url,
    title: video.title?.trim() || (index ? `${plainTitle(lesson.title)} (${index + 1})` : plainTitle(lesson.title)),
    minutes: Number(video.minutes) || 0,
  }))
}

/** The numbered steps of a lesson: videos, quiz/assignment, reading, files, notes. */
export function lessonSteps(lesson) {
  if (!lesson || lesson.isLocked) return []
  const steps = lessonVideos(lesson).map((video, index) => ({
    key: index ? `Video-${index + 1}` : 'Video', type: 'video', video,
    kind: tr('Watch', 'មើលវីដេអូ'), title: video.title, icon: Video,
    duration: video.minutes ? `${video.minutes} ${tr('min', 'នាទី')}` : '',
  }))
  const title = plainTitle(lesson.title)
  if (['quiz', 'assignment'].includes(lesson.content_type)) {
    steps.push({ key: 'Work', type: 'work', kind: lesson.content_type === 'quiz' ? tr('Quiz', 'តេស្ត') : tr('Assignment', 'កិច្ចការ'), title, icon: ClipboardList })
  }
  if (lesson.summary?.trim() || lesson.content?.trim() || lesson.body?.trim()) {
    steps.push({ key: 'Overview', type: 'read', kind: tr('Read', 'អានមេរៀន'), title, icon: BookOpen })
  }
  const files = lessonResources(lesson)
  if (files.length) {
    const pdf = files.some(file => file.isPdf)
    steps.push({ key: 'Resources', type: 'files', pdf, kind: pdf && files.length === 1 ? 'PDF' : tr('Resources', 'ឯកសារ'), title, icon: pdf ? FileText : Paperclip })
  }
  steps.push({ key: 'Notes', type: 'notes', kind: tr('My notes', 'កំណត់ចំណាំរបស់ខ្ញុំ'), title, icon: NotebookPen })
  return steps
}

/** Lessons grouped by module, in course order. */
export function groupByModule(lessons) {
  const groups = new Map()
  for (const lesson of lessons) {
    const title = lesson.module_title || lesson.moduleTitle || ''
    const key = lesson.course_module_id ?? lesson.module_number ?? title
    if (!groups.has(key)) groups.set(key, { key, title, lessons: [] })
    groups.get(key).lessons.push(lesson)
  }
  return [...groups.values()]
}

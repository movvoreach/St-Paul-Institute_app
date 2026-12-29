import { tr } from '@/utils/tr'

const TYPE_LABELS = {
  video: ['Video', 'វីដេអូ'], lesson: ['Lesson', 'មេរៀន'], page: ['Reading', 'អត្ថបទ'], text: ['Reading', 'អត្ថបទ'], file: ['File', 'ឯកសារ'],
  url: ['Link', 'តំណភ្ជាប់'], quiz: ['Quiz', 'តេស្ត'], assignment: ['Assignment', 'កិច្ចការ'], forum: ['Forum', 'វេទិកា'],
}
export const lessonTypeLabel = type => tr(TYPE_LABELS[type] || TYPE_LABELS.lesson)

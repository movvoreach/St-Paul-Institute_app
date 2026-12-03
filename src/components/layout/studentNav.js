import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  LayoutDashboardIcon, LibraryIcon, CompassIcon, HelpCircleIcon, FileCheckIcon,
  AwardIcon, TrendingUpIcon, SettingsIcon,
} from 'lucide-vue-next'
import { useLangStore } from '@/stores/lang'

// One list of student-portal links, shared by the top bar and the mobile drawer.
// `primary` links show in the desktop top bar; the rest live in the avatar menu.
export function useStudentNav() {
  const route = useRoute()
  const lang = useLangStore()
  const km = computed(() => lang.isKhmer)

  const items = computed(() => [
    { name: km.value ? 'ផ្ទាំងគ្រប់គ្រង' : 'Dashboard', href: '/student/dashboard', icon: LayoutDashboardIcon, primary: true },
    { name: km.value ? 'ការសិក្សារបស់ខ្ញុំ' : 'My learning', href: '/student/courses', icon: LibraryIcon, primary: true },
    { name: km.value ? 'ស្វែងរកវគ្គសិក្សា' : 'Explore', href: '/courses', icon: CompassIcon, primary: true },
    { name: km.value ? 'កម្រងសំណួរ' : 'Quizzes', href: '/student/quizzes', icon: HelpCircleIcon, primary: true },
    { name: km.value ? 'កិច្ចការ' : 'Assignments', href: '/student/assignments', icon: FileCheckIcon, primary: true },
    { name: km.value ? 'វឌ្ឍនភាព' : 'Progress', href: '/student/progress', icon: TrendingUpIcon },
    { name: km.value ? 'វិញ្ញាបនបត្រ' : 'Certificates', href: '/student/certificates', icon: AwardIcon },
    { name: km.value ? 'ការកំណត់' : 'Settings', href: '/student/profile', icon: SettingsIcon },
  ])

  const isActive = href => {
    const p = route.path
    if (href === '/courses') return p === '/courses' || p.startsWith('/courses/')
    if (href === '/student/courses') return p.startsWith('/student/courses') || p.startsWith('/student/learning/')
    if (href === '/student/quizzes') return p === href || p.startsWith('/student/quiz/')
    if (href === '/student/assignments') return p === href || p.startsWith('/student/homework/')
    return p === href
  }

  return { items, isActive, km }
}

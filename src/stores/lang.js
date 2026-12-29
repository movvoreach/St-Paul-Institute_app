import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useLangStore = defineStore('lang', () => {
  const savedLang = () => { try { return localStorage.getItem('learncore_lang') } catch { return null } }
  const currentLang = ref(savedLang() === 'en' ? 'en' : 'km')
  document.documentElement.lang = currentLang.value

  const translations = {
    km: {
      brand: 'វិទ្យាស្ថាន សន្តប៉ូល',
      brandSubtitle: 'ប្រព័ន្ធ LMS',
      badge: 'វិទ្យាស្ថាន សន្តប៉ូល - ប្រព័ន្ធ LMS សិក្សាអនឡាញ',
      heroTitle1: 'រៀនបច្ចេកវិទ្យា។',
      heroTitle2: 'កសាងអនាគត។',
      heroSubtitle: 'បង្កើនចំណេះដឹង និងជំនាញបច្ចេកវិទ្យាព័ត៌មានតាមរយៈវគ្គសិក្សាដែលមានរចនាសម្ព័ន្ធច្បាស់លាស់ មេរៀនអនុវត្តជាក់ស្តែង និងការប្រឡងតេស្តសមត្ថភាព។',
      exploreCourses: 'ស្វែងរកវគ្គសិក្សា',
      continueLearning: 'បន្តការសិក្សា',
      studentPortal: 'ច្រកចូលនិស្សិត',
      completionRate: 'អត្រាបញ្ចប់ការសិក្សា',
      techModules: 'ម៉ូឌុលសិក្សា',
      engineerRating: 'ការវាយតម្លៃ',
      
      home: 'ទំព័រដើម',
      courses: 'វគ្គសិក្សា',
      learningPaths: 'ផ្លូវសិក្សា',
      ecosystem: 'ប្រព័ន្ធសិក្សា',
      dashboard: 'ផ្ទាំងគ្រប់គ្រង',
      logout: 'ចាកចេញ',
      login: 'ចូលប្រព័ន្ធ',
      register: 'ចុះឈ្មោះ',

      welcomeBack: 'សូមស្វាគមន៍មកវិញ',
      activeStudySession: 'វគ្គសិក្សាកំពុងដំណើរការ',
      overallProgress: 'វឌ្ឍនភាពសរុប',
      coursesCompleted: 'វគ្គសិក្សាបានបញ្ចប់',
      hoursLearned: 'ម៉ោងសិក្សាសរុប',
      certificatesEarned: 'វិញ្ញាបនបត្រទទួលបាន',
      inProgress: 'កំពុងសិក្សា',
      weeklyActivity: 'សកម្មភាពសិក្សាប្រចាំសប្តាហ៍',

      myCourses: 'វគ្គសិក្សារបស់ខ្ញុំ',
      explore: 'ស្វែងរកវគ្គសិក្សា',
      quizzes: 'តេស្ត & ប្រឡង',
      certificates: 'វិញ្ញាបនបត្រ',
      progress: 'វឌ្ឍនភាពសិក្សា',
      notifications: 'ការជូនដំណឹង',
      settings: 'ការកំណត់',
      accountSecurity: 'គណនី & សុវត្ថិភាព',
      signOut: 'ចាកចេញ',

      cambodiaBadge: 'វិទ្យាស្ថាន សន្តប៉ូល (SPI)'
    },
    en: {
      brand: 'St. Paul Institute',
      brandSubtitle: 'Learning System',
      badge: 'ST. PAUL INSTITUTE - ONLINE LEARNING LMS',
      heroTitle1: 'Learn Technology.',
      heroTitle2: 'Build the Future.',
      heroSubtitle: 'Master modern technologies through structured courses, interactive lessons, hands-on practice, and verified credentials.',
      exploreCourses: 'Explore Courses',
      continueLearning: 'Continue Learning',
      studentPortal: 'Student Portal',
      completionRate: 'Course Completion',
      techModules: 'Learning Modules',
      engineerRating: 'Rating',

      home: 'Home',
      courses: 'Courses',
      learningPaths: 'Learning Paths',
      ecosystem: 'Ecosystem',
      dashboard: 'Dashboard',
      logout: 'Logout',
      login: 'Sign In',
      register: 'Get Started',

      welcomeBack: 'Welcome back',
      activeStudySession: 'ACTIVE STUDY SESSION',
      overallProgress: 'OVERALL PROGRESS',
      coursesCompleted: 'COURSES COMPLETED',
      hoursLearned: 'HOURS LEARNED',
      certificatesEarned: 'CERTIFICATES EARNED',
      inProgress: 'IN PROGRESS',
      weeklyActivity: 'Weekly Learning Activity',

      myCourses: 'My Courses',
      explore: 'Explore Courses',
      quizzes: 'Quizzes & Exams',
      certificates: 'Certificates',
      progress: 'Progress & Activity',
      notifications: 'Notifications',
      settings: 'Settings',
      accountSecurity: 'Account & Security',
      signOut: 'Sign Out',

      cambodiaBadge: 'St. Paul Institute (SPI)'
    }
  }

  const isKhmer = computed(() => currentLang.value === 'km')

  const t = (key) => {
    const langObj = translations[currentLang.value] || translations.km
    return langObj[key] || key
  }

  const setLang = (lang) => {
    currentLang.value = lang
    document.documentElement.lang = lang
    try { localStorage.setItem('learncore_lang', lang) } catch { /* storage unavailable */ }
  }

  const toggleLang = () => {
    setLang(currentLang.value === 'km' ? 'en' : 'km')
  }

  return {
    currentLang,
    isKhmer,
    t,
    setLang,
    toggleLang
  }
})

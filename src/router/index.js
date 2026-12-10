import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/utils/auth'

const routes = [
  {
    path: '/',
    component: () => import('@/layouts/PublicLayout.vue'),
    children: [
      { path: '', name: 'Home', component: () => import('@/pages/public/Home.vue') },
      { path: 'courses', name: 'PublicCourses', component: () => import('@/pages/public/Courses.vue') },
      { path: 'courses/:id', name: 'PublicCourseDetail', component: () => import('@/pages/public/CourseDetail.vue') },
      { path: 'course/:id', redirect: to => `/courses/${to.params.id}` }
    ]
  },
  {
    path: '/',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      { path: 'login', name: 'Login', component: () => import('@/pages/auth/Login.vue'), meta: { guestOnly: true } },
      { path: 'register', name: 'Register', component: () => import('@/pages/auth/Register.vue'), meta: { guestOnly: true } },
      { path: 'forgot-password', name: 'ForgotPassword', component: () => import('@/pages/auth/ForgotPassword.vue'), meta: { guestOnly: true } },
      { path: 'reset-password', name: 'ResetPassword', component: () => import('@/pages/auth/ResetPassword.vue'), meta: { guestOnly: true } }
    ]
  },
  {
    path: '/student',
    component: () => import('@/layouts/StudentLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: 'dashboard', name: 'StudentDashboard', component: () => import('@/pages/student/Dashboard.vue') },
      { path: 'courses', name: 'StudentCourses', component: () => import('@/pages/student/MyCourses.vue') },
      { path: 'courses/:id', name: 'StudentCourseDetail', component: () => import('@/pages/public/CourseDetail.vue') }, // Reusing public view for now or can create specific one
      { path: 'learning/:courseId/:lessonId', name: 'Learning', component: () => import('@/pages/student/Learning.vue') },
      { path: 'quizzes', name: 'StudentQuizzes', component: () => import('@/pages/student/Assessments.vue'), props: { type: 'quiz' } },
      { path: 'assignments', name: 'StudentAssignments', component: () => import('@/pages/student/Assessments.vue'), props: { type: 'assignment' } },
      { path: 'quiz/:quizId', name: 'Quiz', component: () => import('@/pages/student/Quiz.vue') },
      { path: 'homework/:homeworkId', name: 'Homework', component: () => import('@/pages/student/Homework.vue') },
      { path: 'progress', name: 'Progress', component: () => import('@/pages/student/Progress.vue') },
      { path: 'results', name: 'StudentResults', component: () => import('@/pages/student/Results.vue') },
      { path: 'certificates', name: 'Certificates', component: () => import('@/pages/student/Certificates.vue') },
      { path: 'profile', name: 'Profile', component: () => import('@/pages/student/Profile.vue') },
      { path: 'discussions', name: 'Discussions', component: () => import('@/pages/student/Discussions.vue') },
      { path: 'discussions/:id', name: 'DiscussionDetail', component: () => import('@/pages/student/DiscussionDetail.vue') },
      { path: 'calendar', name: 'StudentCalendar', component: () => import('@/pages/student/Calendar.vue') },
      { path: 'notifications', name: 'Notifications', component: () => import('@/pages/student/Notifications.vue') },
      { path: '', redirect: '/student/dashboard' }
    ]
  },
  // Unknown links (e.g. /about) go back to the home page instead of a blank screen.
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

router.beforeEach((to, from, next) => {
  const token = getToken()
  const isAuthenticated = !!token

  if (to.meta.requiresAuth && !isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else if (to.meta.guestOnly && isAuthenticated) {
    next({ name: 'StudentDashboard' })
  } else {
    next()
  }
})

export default router

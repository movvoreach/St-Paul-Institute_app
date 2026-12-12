import { createRouter, createWebHistory } from 'vue-router'
import { getToken, getUser } from '@/utils/auth'

const routes = [
  {
    path: '/',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      { path: '', name: 'Home', redirect: () => getToken() ? '/student/dashboard' : '/login' },
      { path: 'login', name: 'Login', component: () => import('@/pages/auth/Login.vue'), meta: { guestOnly: true } },
      { path: 'register', redirect: '/login' },
      { path: 'forgot-password', name: 'ForgotPassword', component: () => import('@/pages/auth/ForgotPassword.vue'), meta: { guestOnly: true } },
      { path: 'reset-password', name: 'ResetPassword', component: () => import('@/pages/auth/ResetPassword.vue'), meta: { guestOnly: true } },
      { path: 'change-password', name: 'ChangePassword', component: () => import('@/pages/auth/ChangePassword.vue'), meta: { requiresAuth: true } },
      { path: 'courses', redirect: to => getToken() ? '/student/courses' : { name: 'Login', query: { redirect: to.fullPath } } },
      { path: 'courses/:id', redirect: to => getToken() ? `/student/courses/${to.params.id}` : { name: 'Login', query: { redirect: to.fullPath } } },
      { path: 'course/:id', redirect: to => getToken() ? `/student/courses/${to.params.id}` : { name: 'Login', query: { redirect: to.fullPath } } },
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

  // Signed in with an emailed temporary password: nothing else opens until they choose their own.
  const mustChange = isAuthenticated && !!getUser()?.must_change_password

  if (to.meta.requiresAuth && !isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else if (mustChange && to.name !== 'ChangePassword') {
    next({ name: 'ChangePassword' })
  } else if (!mustChange && to.name === 'ChangePassword') {
    next({ name: 'StudentDashboard' })
  } else if (to.meta.guestOnly && isAuthenticated) {
    next({ name: 'StudentDashboard' })
  } else {
    next()
  }
})

export default router

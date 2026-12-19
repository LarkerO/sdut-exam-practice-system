import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { pendingRoute, routeLoadError } from '@/services/route-loading'

const studyPages = {
  '/memory': () => import('../views/MemoryView.vue'),
  '/practice': () => import('../views/PracticeView.vue'),
  '/view': () => import('../views/AllQuestionsView.vue'),
}
export function preloadStudyPage(path: string) {
  const loader = studyPages[path as keyof typeof studyPages]
  if (loader) void loader().catch(() => {})
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/memory',
      name: 'memory',
      component: studyPages['/memory'],
    },
    {
      path: '/practice',
      name: 'practice',
      component: studyPages['/practice'],
    },
    {
      path: '/practice/history',
      name: 'practiceHistory',
      component: () => import('../views/PracticeHistoryView.vue'),
    },
    {
      path: '/view',
      name: 'view',
      component: studyPages['/view'],
    },
    {
      path: '/view/history',
      name: 'viewHistory',
      component: () => import('../views/ViewHistoryView.vue'),
    },
    {
      path: '/view/:pid',
      name: 'viewQuestion',
      component: studyPages['/view'],
      props: true,
    },
    {
      path: '/recitation',
      name: 'recitation',
      component: () => import('../views/RecitationView.vue'),
    },
    {
      path: '/search',
      name: 'search',
      component: () => import('../views/SearchView.vue'),
    },
    {
      path: '/test',
      name: 'test',
      component: () => import('../views/TestView.vue'),
    },
    {
      path: '/star',
      name: 'star',
      component: () => import('../views/StarView.vue'),
    },
    {
      path: '/stat',
      name: 'stat',
      component: () => import('../views/StatView.vue'),
    },
    {
      path: '/peers',
      name: 'peers',
      component: () => import('../views/PeersView.vue'),
    },
    {
      path: '/export',
      name: 'export',
      component: () => import('../views/ExportView.vue'),
    },
    {
      path: '/privacy',
      name: 'privacy',
      component: () => import('../views/PrivacyView.vue'),
    },
    {
      path: '/privacy/personal-information',
      name: 'personalInformation',
      component: () => import('../views/PersonalInformationView.vue'),
    },
    {
      path: '/faq',
      name: 'faq',
      component: () => import('../views/FAQView.vue'),
    },
    {
      path: '/auth/callback',
      name: 'authCallback',
      component: () => import('../views/AuthCallbackView.vue'),
    },
    {
      path: '/advanced',
      name: 'advanced',
      component: () => import('../views/AdvancedView.vue'),
    },
    {
      path: '/admin',
      redirect: '/admin/subjects',
    },
    {
      path: '/admin/subjects',
      name: 'adminSubjects',
      component: () => import('../views/AdminView.vue'),
    },
    {
      path: '/admin/users',
      name: 'adminUsers',
      component: () => import('../views/AdminView.vue'),
    },
    {
      path: '/admin/crawl',
      name: 'adminCrawl',
      component: () => import('../views/AdminView.vue'),
    },
    {
      path: '/admin/oj',
      name: 'adminOj',
      component: () => import('../views/AdminView.vue'),
    },
    {
      path: '/about',
      name: 'adout',
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'notFound',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],
})

router.beforeEach((to) => {
  routeLoadError.value = ''
  pendingRoute.value = to.fullPath
})
router.afterEach((to) => {
  if (pendingRoute.value === to.fullPath) pendingRoute.value = null
})
router.onError((_error, to) => {
  if (pendingRoute.value !== to.fullPath) return
  pendingRoute.value = null
  routeLoadError.value =
    '页面加载失败，请检查网络后重试；若刚更新版本，请刷新页面。'
})

export default router

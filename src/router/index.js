import { createRouter, createWebHistory } from 'vue-router'
import layoutView from '@/views/layout/index.vue'
import homeView from '@/views/home/index.vue'
import blogView from '@/views/blog/index.vue'
import messageBoardView from '@/views/message-board/index.vue'
import profileView from '@/views/profile/index.vue'
import loginAdminView from '@/views/login-admin/index.vue'
import articleNewView from '@/views/blog-edit/index.vue'
import notFoundView from '@/views/not-found/index.vue'
import blogDraftsView from '@/views/blog-drafts/index.vue'
import loginWaitView from '@/views/login-wait/index.vue'
import blogDetailView from '@/views/blog-detail/index.vue'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: '',
      component: layoutView,
      children: [
        { path: '', name: '', component: homeView },
        { path: 'blog', name: 'blog', component: blogView },
        { path: 'messageBoard', name: 'messageBoard', component: messageBoardView },
        { path: 'blog/drafts', name: 'blogDrafts', component: blogDraftsView },
      ],
    },
    { path: '/profile', name: 'profile', component: profileView },
    { path: '/login/admin', name: 'loginAdmin', component: loginAdminView },
    { path: '/article/new', name: 'articleNew', component: articleNewView },
    { path: '/article/edit/:id', name: 'articleEdit', component: articleNewView },
    { path: '/login/wait', name: 'loginWait', component: loginWaitView },
    { path: '/blog/:id', name: 'blogDetail', component: blogDetailView },
    { path: '/404', name: '404', component: notFoundView },
    // 兜底路由：所有未匹配到的地址都展示 404 页面，避免出现空白页
    { path: '/:pathMatch(.*)*', name: 'notFound', component: notFoundView },
  ],
})

router.beforeEach((to, from, next) => {
  const blockPages = ['/article/new', '/blog/drafts']
  const userStore = useUserStore()
  if (blockPages.includes(to.path) && !userStore.isAdmin()) {
    next({ name: '404', replace: true })
    return
  }
  next()
})

export default router

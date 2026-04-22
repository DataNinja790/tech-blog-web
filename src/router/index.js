import { createRouter, createWebHistory } from 'vue-router'
import layoutView from '@/views/layout/index.vue'
import homeView from '@/views/home/index.vue'
import blogView from '@/views/blog/index.vue'
import messageBoardView from '@/views/messageBoard/index.vue'
import profileView from '@/views/profile/index.vue'
import loginAdminView from '@/views/loginAdmin/index.vue'
import articleNewView from '@/views/blogEdit/index.vue'
import notFoundView from '@/views/notFound/index.vue'
import blogDraftsView from '@/views/blogDrafts/index.vue'
import loginWaitView from '@/views/loginWait/index.vue'
import blogDetailView from '@/views/blogDetail/index.vue'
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
        { path: 'profile', name: 'profile', component: profileView },
        { path: 'blog/drafts', name: 'blogDrafts', component: blogDraftsView },
      ],
    },
    { path: '/login/admin', name: 'loginAdmin', component: loginAdminView },
    { path: '/article/new', name: 'articleNew', component: articleNewView },
    { path: '/article/edit/:id', name: 'articleEdit', component: articleNewView },
    { path: '/login/wait', name: 'loginWait', component: loginWaitView },
    { path: '/blog/:id', name: 'blogDetail', component: blogDetailView },
    { path: '/404', name: '404', component: notFoundView },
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

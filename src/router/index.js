import { createRouter, createWebHistory } from 'vue-router'
import layoutView from '@/views/layout/index.vue'
import homeView from '@/views/home/index.vue'
import blogView from '@/views/blog/index.vue'
import aboutView from '@/views/about/index.vue'
import profileView from '@/views/profile/index.vue'
import loginView from '@/views/login/index.vue'
import loginAdminView from '@/views/loginAdmin/index.vue'
import articleNewView from '@/views/blogEdit/index.vue'
import notFoundView from '@/views/notFound/index.vue'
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
        { path: 'about', name: 'about', component: aboutView },
        { path: 'profile', name: 'profile', component: profileView },
      ],
    },
    { path: '/login', name: 'login', component: loginView },
    { path: '/login/admin', name: 'loginAdmin', component: loginAdminView },
    { path: '/article/new', name: 'articleNew', component: articleNewView },
    { path: '/404', name: '404', component: notFoundView },
  ],
})

router.beforeEach((to, from, next) => {
  const blockPages = ['/article/new']
  const userStore = useUserStore()
  if (blockPages.includes(to.path) && !userStore.isAdmin()) {
    next({ name: '404', replace: true })
    return
  }
  next()
})

export default router

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/display.css'
import { useUserStore } from '@/stores/user'
import { useMouseStore } from '@/stores/mouseStore'
import { IS_LOGIN_SESSION_KEY } from '@/utils/constants'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const app = createApp(App)

// 全局注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 刷新用户信息以及token
app.use(createPinia())
const userStore = useUserStore()
sessionStorage.setItem(IS_LOGIN_SESSION_KEY, true)
try {
  await userStore.refreshUserInfo()
} catch (error) {}
sessionStorage.removeItem(IS_LOGIN_SESSION_KEY)

app.config.errorHandler = (err) => {
  console.error('统一捕获异常：', err)
  console.log('出异常')
}
window.addEventListener('unhandledrejection', (event) => {
  console.error('未处理的错误：', event.reason)
  console.log('出异常')
})

app.use(ElementPlus)
app.use(router)
app.mount('#app')
const mouseStore = useMouseStore()
window.addEventListener(
  'click',
  (e) => {
    if (e.clientX === mouseStore.mouse.x && e.clientY === mouseStore.mouse.y) {
      mouseStore.setMouseTrusted(true)
    } else {
      mouseStore.setMouseTrusted(false)
    }
  },
  true,
)
document.addEventListener('mousemove', (event) => {
  mouseStore.setMouse(event.clientX, event.clientY)
})

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/display.css'
import { useUserStore } from '@/stores/user'
import { IS_LOGIN_SESSION_KEY } from '@/utils/constants'

const app = createApp(App)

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

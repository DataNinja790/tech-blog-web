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
import { config } from 'md-editor-v3'

// 文章渲染安全策略：
// 关闭 markdown-it 的原始 HTML 解析，文章里写的 <div>、<script>、onclick 等一律转义成文本，
// 代码块（```js / ```html）本来就只做文本展示，这样"代码块之外没有任何 HTML/JS 会被执行"。
config({
  markdownItConfig: (md) => md.set({ html: false }),
})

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
const clickHandler = (e) => {
  if(e.target.tagName === 'INPUT' && e.target.type === 'file'){
    mouseStore.setMouseTrusted(true)
  }
  else if (e.clientX === mouseStore.mouse.x && e.clientY === mouseStore.mouse.y) {
    mouseStore.setMouseTrusted(true)
  } else {
    mouseStore.setMouseTrusted(false)
  }
}
const moveHandler = (event) => {
  mouseStore.setMouse(event.clientX, event.clientY)
}
// 注册
window.addEventListener('click', clickHandler, true)
document.addEventListener('mousemove', moveHandler)

// 页面卸载时清除监听
window.addEventListener('beforeunload', () => {
  window.removeEventListener('click', clickHandler, true)
  document.removeEventListener('mousemove', moveHandler)
})

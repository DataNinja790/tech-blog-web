import axios from 'axios'
import { IS_LOGIN_SESSION_KEY, LOGIN_EXPIRED, DOMAIN_NAME } from '@/utils/constants'
import { errorMessage } from '@/utils/message'
import { ERROR_SYSTEM, LOGIN_REQUIRED } from '@/utils/constants'
import { useUserStore } from '@/stores/user'
import { openLoginDialog } from '@/stores/login'
import qs from 'qs' // 需要安装 qs 库: npm install qs

// 是否刷新中
let isRefreshing = false
// 重发请求的队列
const retryQueue = {
  queue: [],
  // 添加请求到重试队列
  addReyryRequest(config) {
    return new Promise((resolve) => {
      this.queue.push({
        config,
        resolve,
      })
    })
  },

  // 重试队列中的请求
  async retryRequest() {
    if (this.queue.length === 0) return
    for (const item of this.queue) {
      const retryResult = await request(item.config)
      item.resolve(retryResult)
    }
  },

  // 清空重试队列
  clearRetryQueue() {
    this.queue = []
  },
}

// 创建axios实例
const request = axios.create({
  baseURL: `${DOMAIN_NAME}`,
  timeout: 600000,
  validateStatus: (status) => status >= 200 && status < 400,
})
request.defaults.withCredentials = true
// 配置 Axios 使用 qs 库进行参数序列化，并关闭数组的 [] 格式
request.defaults.paramsSerializer = (params) => {
  return qs.stringify(params, { arrayFormat: 'repeat' })
}

// 请求拦截器，添加accessToken
request.interceptors.request.use((config) => {
  const userStore = useUserStore()
  if (userStore.isLogin()) {
    const accessToken = userStore.getAccessToken()
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    console.log('✓ 成功响应，返回:', response.data)
    return response.data
  },
  async (error) => {
    const userStore = useUserStore()
    console.log('✗ 错误响应，状态码:', error.response?.status)

    // 不需要打印提示信息的情况
    const currentUrl = window.location.href
    if (
      currentUrl === 'http://localhost:5173/404' ||
      sessionStorage.getItem(IS_LOGIN_SESSION_KEY) != null
    ) {
      return Promise.reject(error)
    }

    // 处理服务器响应异常
    if (error.response) {
      // 未登录或登录失效，需要刷新token并重发请求
      if (error.response.status === 401) {
        try {
          console.log('检测到401，需要刷新token：', isRefreshing)
          if (!userStore.isLogin()) {
            errorMessage(LOGIN_REQUIRED)
            // 弹登录窗口
            openLoginDialog()
            return Promise.reject(error)
          } else if (!isRefreshing) {
            isRefreshing = true
            // 刷新token
            await userStore.refreshUserInfo()
            console.log('token刷新成功')
            // 刷新成功，重试队列中的请求
            await retryQueue.retryRequest()
            console.log('重试队列中的请求成功')
            // 重试当前请求
            const retryResult = await request(error.config)
            console.log('重试当前请求成功', retryResult)
            // 返回重试结果
            return retryResult
          } else if (error.config.url.includes('/refresh')) {
            // 刷新token的请求失败了，直接返回错误
            return Promise.reject(error)
          } else {
            // 已经在刷新token，将当前请求加入重试队列
            return retryQueue.addReyryRequest(error.config)
          }
        } catch (refreshError) {
          if (!userStore.isLogin()) {
            console.error('刷新token失败:', refreshError)
            // 刷新失败，清除登录状态
            userStore.logout()
            // 提示用户登录过期
            errorMessage(LOGIN_EXPIRED)
            // 弹登录窗口
            openLoginDialog()
          }
          return Promise.reject(error)
        } finally {
          // 刷新完成，重置状态
          isRefreshing = false
          retryQueue.clearRetryQueue()
        }
      } else {
        // 其它HTTP错误
        errorMessage(error.response.data?.msg || ERROR_SYSTEM)
        return Promise.reject(error)
      }
    }

    // 网络错误或其他未知错误
    console.log('网络错误或未知错误:', error)
    errorMessage(ERROR_SYSTEM)
    return Promise.reject(error)
  },
)

export default request

import axios from 'axios'
import {
  IS_LOGIN_SESSION_KEY,
  LOGIN_EXPIRED,
  DOMAIN_NAME,
  LOCALHOST,
  DEV_URL,
} from '@/utils/constants'
import { errorMessage } from '@/utils/message'
import { ERROR_SYSTEM, LOGIN_REQUIRED } from '@/utils/constants'
import { useUserStore } from '@/stores/user'
import { openLoginDialog } from '@/stores/login'
import { verifyGpuChallenge, solveGpuChallenge } from '@/utils/security'
import { getChallenge } from '@/api/security'
import qs from 'qs' // 需要安装 qs 库: npm install qs

// 是否刷新中
let isRefreshing = false

const serviceUrl = LOCALHOST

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
  baseURL: `${serviceUrl}`,
  timeout: 600000,
  validateStatus: (status) => status >= 200 && status < 400,
})

const baseRequest = axios.create({
  baseURL: `${serviceUrl}`,
  timeout: 600000,
  validateStatus: (status) => status >= 200 && status < 400,
})

baseRequest.interceptors.response.use((response) => {
  return response.data
})

request.defaults.withCredentials = true
// 配置 Axios 使用 qs 库进行参数序列化，并关闭数组的 [] 格式
request.defaults.paramsSerializer = (params) => {
  return qs.stringify(params, { arrayFormat: 'repeat' })
}

// 请求拦截器，添加accessToken
request.interceptors.request.use(async (config) => {
  const userStore = useUserStore()
  if (userStore.isLogin()) {
    const accessToken = userStore.getAccessToken()
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  const result = await getChallenge()
  console.log('题目是：', result)
  const pass = solveGpuChallenge(result.data.seed, result.data.difficulty)
  console.log('解密结果是：', pass)
  config.headers['x-nonce-x'] = pass.nonceX
  config.headers['x-nonce-y'] = pass.nonceY
  config.headers['x-seed'] = result.data.seed
  config.headers['x-tcpinfo-rtt'] = 0
  return config
})

// 响应拦截器
request.interceptors.response.use(
  // 成功拦截
  (response) => {
    return response.data
  },
  // 失败拦截
  async (error) => {
    const userStore = useUserStore()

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
      if (error.response.status === 401 && !error.config.url.startsWith('/api/login')) {
        try {
          if (!userStore.isLogin()) {
            console.log('refresh', error.config)
            errorMessage(LOGIN_REQUIRED)
            // 弹登录窗口
            openLoginDialog()
            return Promise.reject(error)
          } else if (!isRefreshing) {
            isRefreshing = true
            try {
              // 刷新token
              await userStore.refreshUserInfo()
            } catch (refreshError) {
              console.log('刷新失败，url：', error.config.url, userStore.toString())
              // 刷新失败，清除登录状态
              userStore.logout()
              // 刷新的接口，不要求提示用户登录
              if (error.config.type === 'refresh') {
                return Promise.reject(error)
              }
              // 提示用户登录过期
              errorMessage(LOGIN_EXPIRED)
              // 弹登录窗口
              openLoginDialog()
              return Promise.reject(error)
            }
            // 刷新成功，重试队列中的请求
            await retryQueue.retryRequest()
            // 重试当前请求
            const retryResult = await request(error.config)
            // 返回重试结果
            return retryResult
          } else if (error.config.url.includes('/refresh')) {
            // 刷新token的请求失败了，直接返回错误
            return Promise.reject(error)
          } else {
            // 已经在刷新token，将当前请求加入重试队列
            return retryQueue.addReyryRequest(error.config)
          }
        } finally {
          // 刷新完成，重置状态
          retryQueue.clearRetryQueue()
          isRefreshing = false
        }
      } else {
        // 其它HTTP错误
        errorMessage(error.response.data?.msg || ERROR_SYSTEM)
        return Promise.reject(error)
      }
    }

    // 网络错误或其他未知错误
    errorMessage(ERROR_SYSTEM)
    return Promise.reject(error)
  },
)

export default request
export { baseRequest }

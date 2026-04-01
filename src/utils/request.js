import axios from 'axios'
import { IS_LOGIN_SESSION_KEY, LOGIN_EXPIRED } from '@/utils/constants'
import { errorMessage } from '@/utils/message'
import { ERROR_SYSTEM } from '@/utils/constants'
import { useUserStore } from '@/stores/user'

let refreshPromise = null

// 刷新Token
const refreshToken = async () => {
  console.log('开始刷新accessToken')
  try {
    const userStore = useUserStore()
    await userStore.refreshUserInfo()

    if (userStore.isLogin()) {
      console.log('✓ accessToken刷新成功')
      return true
    } else {
      // 刷新失败，清除登录信息
      console.log('✗ 刷新后未登录，登出')
      userStore.logout()
      errorMessage(LOGIN_EXPIRED)
      return Promise.reject(new Error(LOGIN_EXPIRED))
    }
  } catch (err) {
    console.error('✗ accessToken刷新异常', err)
    const userStore = useUserStore()
    userStore.logout()
    errorMessage(LOGIN_EXPIRED)
    return Promise.reject(err)
  } finally {
    refreshPromise = null
  }
}

// 创建axios实例
const request = axios.create({
  baseURL: 'http://localhost:5173',
  timeout: 600000,
  validateStatus: (status) => status >= 200 && status < 300,
})

request.defaults.withCredentials = true

// 创建一个不含拦截器的axios实例，用于在错误拦截器中重发请求，避免无限循环
const retryRequest = axios.create({
  baseURL: 'http://localhost:5173',
  timeout: 600000,
  validateStatus: (status) => status >= 200 && status < 300,
})

retryRequest.defaults.withCredentials = true

// 只给retryRequest添加请求拦截器（添加token）
retryRequest.interceptors.request.use((config) => {
  const userStore = useUserStore()
  if (userStore.isLogin()) {
    const accessToken = userStore.getAccessToken()
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// 给retryRequest添加响应拦截器，只处理数据提取
retryRequest.interceptors.response.use(
  (response) => {
    console.log('✓ 重试请求成功，返回:', response.data)
    return response.data
  },
  (error) => {
    console.error('✗ 重试请求失败:', error.response?.status)
    return Promise.reject(error)
  },
)

// axios的响应 response拦截器
request.interceptors.response.use(
  (response) => {
    console.log('✓ 成功响应，返回:', response.data)
    return response.data
  },
  async (error) => {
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
      if (error.response.status === 401) {
        // 未登录或登录失效，需要刷新token
        console.log('检测到401，需要刷新token')

        // 确保只有一个刷新token的请求在进行
        if (!refreshPromise) {
          console.log('第一个401请求，发起刷新')
          refreshPromise = refreshToken()
        } else {
          console.log('已有刷新请求进行，等待...')
        }

        try {
          // 等待刷新完成
          await refreshPromise
          console.log('刷新完成，使用retryRequest重新发送原始请求')

          // 使用 retryRequest 重发，以避免Axios对返回Promise的特殊处理
          const result = await retryRequest(error.config)
          console.log('✓ 重试成功，返回业务数据:', result)
          return result
        } catch (err) {
          console.error('✗ 刷新失败或重试失败')
          return Promise.reject(err)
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

// 请求拦截器 - 添加token
request.interceptors.request.use((config) => {
  const userStore = useUserStore()
  if (userStore.isLogin()) {
    const accessToken = userStore.getAccessToken()
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

export default request

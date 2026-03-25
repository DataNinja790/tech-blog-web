import axios from 'axios'
import { errorMessage } from '@/utils/message'
import { ERROR_SYSTEM } from '@/utils/constants'
import { useUserStore } from '@/stores/user'

// 创建axios实例
const request = axios.create({
  baseURL: 'http://127.0.0.1:8080',
  timeout: 600000,
  validatestateStatus: (status) => status === 200,
})

// axios的响应 response拦截器
request.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    if (error.response) {
      errorMessage(error.response.data.msg)
    } else {
      errorMessage(ERROR_SYSTEM)
    }
    return new Promise(() => {})
  },
)

request.interceptors.request.use((config) => {
  const userStore = useUserStore()
  console.log('发送请求')
  if (userStore.isLogin) {
    const accessToken = userStore.getAccessToken()
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

export default request

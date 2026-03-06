import axios from 'axios'
import qs from 'qs'

// 创建axios实例
const request = axios.create({
  baseURL: 'http://127.0.0.1:8080',
  timeout: 600000,
})

// axios的响应 response拦截器
request.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    return Promise.reject(error)
  },
)

// 序列化参数，使数组变成tagIds=6&tagIds=7这种格式
request.defaults.paramsSerializer = function (params) {
  return qs.stringify(params, { arrayFormat: 'repeat' })
}

export default request

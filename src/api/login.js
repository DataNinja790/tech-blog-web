import request from '@/utils/request'

// 管理员用户登录
export const loginAdminApi = async (loginForm) => request.post('/api/login/admin', loginForm)

// 刷新用户信息，获取新accessToken以及refreshToken
export const refreshAccessTokenApi = async () => request.get('/api/login/refresh')

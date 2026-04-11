import request from '@/utils/request'

// 管理员用户登录
export const loginAdminApi = async (loginForm) => request.post('/api/login/admin', loginForm)

// 刷新用户信息，获取新accessToken以及refreshToken
export const refreshAccessTokenApi = async () => request.get('/api/login/refresh')

// 前往gitee授权登录
export const toGiteeLoginApi = async () => request.get('/api/login/gitee')

// 登录gitee授权登录，后端接口，直接获取用户信息
export const loginGiteeApi = async (code) => request.post(`/api/login/gitee?code=${code}`)

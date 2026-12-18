import request from '@/utils/request'

// 管理员用户登录
export const loginAdminApi = async (loginForm) => request.post('/login/admin', loginForm)

// 登录gitee授权登录，后端接口，直接获取用户信息
export const loginGiteeApi = async (code) => request.post(`/login/gitee?code=${code}`)

// 登录github授权登录，后端接口，直接获取用户信息
export const loginGithubApi = async (code) => request.post(`/login/github?code=${code}`)

// 登录qq授权登录，后端接口，直接获取用户信息
export const loginQQApi = async (code) => request.post(`/login/qq?code=${code}`)

// 刷新用户信息，获取新accessToken以及refreshToken
export const refreshAccessTokenApi = async () => request.get('/login/refresh')

// 前往gitee授权登录
export const toGiteeLoginApi = async () => request.get('/gitee')

// 前往github授权登录
export const toGithubLoginApi = async () => request.get('/github')

// 前往qq授权登录
export const toQQLoginApi = async () => request.get('/qq')

// 退出登录
export const logoutApi = async () => request.post('/logout')

// 修改管理员密码
export const updateAdminPasswordApi = async (passwordForm) =>
  request.put('/user/admin/password', passwordForm)

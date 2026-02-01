import request from '@/utils/request'

// 管理员用户登录
export const loginAdminApi = (loginForm) => request.post('/login/admin', loginForm)

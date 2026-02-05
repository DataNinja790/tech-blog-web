import request from '@/utils/request'

// 文件上传
export const uploadApi = (formData) => request.post('/user/upload', formData)

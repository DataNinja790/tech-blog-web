import request from '@/utils/request'

// 文件上传
export const uploadApi = (formData) => request.post('/user/upload', formData)

// 文章保存
export const savePostApi = (postForm) => request.post('/admin/post', postForm)

// 获取文章
export const getPostApi = (id) => request.get('/admin/post', { params: { id: id } })

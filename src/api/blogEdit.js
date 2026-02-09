import request from '@/utils/request'

// 文件上传
export const uploadApi = async (formData) => request.post('/user/upload', formData)

// 博客保存
export const savePostApi = async (postForm) => request.post('/admin/post', postForm)

// 获取博客
export const getPostApi = async (id) => request.get('/admin/post', { params: { id: id } })

// 获取全部标签
export const listAllTagsApi = async () => request.get('/user/tag/list')

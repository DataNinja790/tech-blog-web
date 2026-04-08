import request from '@/utils/request'

// 文件上传
export const uploadApi = async (formData) => await request.post('/api/oss/upload', formData)

// 博客保存
export const saveArticleApi = async (articleForm) =>
  await request.post('/api/article/save', articleForm)

// 获取博客
export const getArticleApi = async (id) => await request.get(`/api/article/detail/${id}`)

// 获取全部标签
export const listAllTagsApi = async () => await request.get('/api/tag/list')

// 发布文章
export const publishArticleApi = async (articleForm) =>
  await request.post('/api/article/publish', articleForm)

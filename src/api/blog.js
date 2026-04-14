import request from '@/utils/request'

// 获取文章列表
export const getArticlePageListApi = async (query) =>
  request.get('/api/article/list', {
    params: {
      page: query.value.page,
      pageSize: query.value.pageSize,
      title: query.value.title,
      tagIds: query.value.tagIds,
      status: query.value.status,
    },
  })

// 删除文章
export const deleteArticleApi = async (id) => await request.delete(`/api/article/${id}`)

// 文章点赞收藏
export const likeOrControllArticleApi = async (actionInfo) =>
  await request.post(`/api/article/action`, actionInfo)

// 文件上传
export const uploadApi = async (formData) => await request.post('/api/oss/upload', formData)

// 博客保存
export const saveArticleApi = async (articleForm) =>
  await request.post('/api/article/save', articleForm)

// 获取博客详情
export const getArticleApi = async (id) => await request.get(`/api/article/detail/${id}`)

// 获取全部标签
export const listAllTagsApi = async () => await request.get('/api/tag/list')

// 发布文章
export const publishArticleApi = async (articleForm) =>
  await request.post('/api/article/publish', articleForm)

// 发布评论
export const submitCommentApi = async (commentInfo) =>
  await request.post('/api/article/action/comment', commentInfo)

// 获取所有父评论
export const getFatherCommentsApi = async (articleId) =>
  await request.get(`/api/article/action/comments/father/${articleId}`)

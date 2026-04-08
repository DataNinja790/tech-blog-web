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
  await request.post(`/apo/article/action`, actionInfo)

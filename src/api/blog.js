import request from '@/utils/request'

// 获取文章列表
export const getArticlePageListApi = async (query) =>
  request.get('/api/article/list', {
    params: {
      page: query.page,
      pageSize: query.pageSize,
      title: query.title,
      tagIds: query.tagIds,
    },
  })

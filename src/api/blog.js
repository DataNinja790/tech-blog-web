import request from '@/utils/request'

// 获取文章列表
export const getArticlePageListApi = async (query) =>
  request.get('/api/article/list', {
    params: {
      page: query.value.page,
      pageSize: query.value.pageSize,
      title: query.value.title,
      tagIds: query.value.tagIds,
    },
  })

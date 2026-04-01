import request from '@/utils/request'

// 获取文章列表
export const getArticlePageListApi = async (query) =>
  request.get('/api/article/list', {
    params: {
      page: 1,
      pageSize: 100,
      title: '',
      //tagIds: query.tagIds,
    },
    //paramsSerializer: (params) => qs.stringify(params, { arrayFormat: 'repeat' }),
  })

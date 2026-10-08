import request from '@/utils/request'
import { LIKE_TYPE, COLLECT_TYPE } from '@/utils/constants'

// 获取文章列表
export const getArticlePageListApi = async (query) =>
  request.get('/article/list', {
    params: {
      page: query.value.page,
      pageSize: query.value.pageSize,
      title: query.value.title,
      tagIds: query.value.tagIds,
      status: query.value.status,
    },
  })

// 删除文章
export const deleteArticleApi = async (id) => await request.delete(`/article/${id}`)

// 文章点赞收藏
export const likeOrControllArticleApi = async (actionInfo) =>
  await request.post(`/article/action`, actionInfo)

// 文件上传
export const uploadApi = async (formData) => await request.post('/oss/upload', formData)

// 博客保存
export const saveArticleApi = async (articleForm) =>
  await request.post('/article/save', articleForm)

// 获取博客详情
export const getArticleApi = async (id) => await request.get(`/article/detail/${id}`)

// 获取全部标签
export const listAllTagsApi = async () => await request.get('/tag/list')

// 发布文章
export const publishArticleApi = async (articleForm) =>
  await request.post('/article/publish', articleForm)

// 发布评论
export const submitCommentApi = async (commentInfo) => await request.post('/comment', commentInfo)

// 获取所有父评论
export const getFatherCommentsApi = async (articleId) =>
  await request.get(`/comment/father/${articleId}`)

// 获取指定父评论的子评论列表
export const getChildCommentsApi = async (articleId, fatherCommentIds) =>
  await request.get('/comment/child', {
    params: {
      articleId: articleId,
      fatherCommentIds: fatherCommentIds,
    },
  })

// 获取用户点赞的博客列表
export const getUserLikeListApi = async () =>
  await request.get('/user/article/action', {
    params: {
      actionType: LIKE_TYPE,
    },
    // 本次请求是刷新请求，刷新失败后不重试也不提示
    type: 'refresh',
  })

// 获取用户收藏的博客列表
export const getUserCollectListApi = async () =>
  await request.get('/user/article/action', {
    params: {
      actionType: COLLECT_TYPE,
    },
    type: 'refresh',
  })

// 生成已发布的文章的副本，用来编辑
export const generateArticleApi = async (articleId) =>
  await request.post(`/article/generate/${articleId}`)

// 获取最近发布的5篇文章
export const getTop5ArticleListApi = async () => await request.get('/article/Top5')

// 获取指定文章下指定用户的评论列表
export const getUserCommentsApi = async (articleId) =>
  await request.get('/comment/user', {
    params: {
      articleId: articleId,
    },
    type: 'refresh',
  })

// 修改评论内容
export const updateCommentApi = async (commentId, content) =>
  await request.put('/comment', {
    commentId: commentId,
    newCommentContent: content,
  })

// 删除评论
export const deleteCommentApi = async (commentId) => await request.delete(`/comment/${commentId}`)

// 获取当前用户操作（点赞或收藏）过的文章列表
export const getUserArticleBriefListApi = async (actionType) =>
  await request.get('/article/action/current/operated', {
    params: {
      actionType: actionType,
    }
  })

// 获取当前用户评论过的文章列表
export const getUserArticleCommentedListApi = async () =>
  await request.get('/article/action/current/comment/article')

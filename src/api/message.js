import request from '@/utils/request'

// 发布留言
export const publishMessageApi = (message) =>
  request.post('/api/user/message', message, {
    headers: {
      'Content-Type': 'text/plain;charset=UTF-8', // 关键：强制指定文本类型和编码
    },
  })

// 获取所有留言
export const listAllMessageApi = () => request.get('/api/user/message/list')

// 删除指定id的留言
export const deleteByMessageIdApi = (id) =>
  request.delete('/api/user/message', {
    params: {
      id: id,
    },
  })

import request from '@/utils/request'

// 新增标签
export const addTagApi = async (tagName) =>
  request.post('/api/tag', tagName, {
    headers: {
      'Content-Type': 'text/plain',
    },
  })

// 修改标签
export const updateTagApi = async (tagForm) => request.put(`/api/tag`, tagForm)

// 删除标签
export const deleteTagApi = async (id) => request.delete(`/api/tag/${id}`)

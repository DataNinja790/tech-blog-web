import request from '@/utils/request'

// 新增标签
export const addTagApi = async (tagName) =>
  request.post('/tag', tagName, {
    headers: {
      'Content-Type': 'text/plain',
    },
  })

// 修改标签
export const updateTagApi = async (tagForm) => request.put(`/tag`, tagForm)

// 删除标签
export const deleteTagApi = async (id) => request.delete(`/tag/${id}`)

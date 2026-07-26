import { ElMessage, ElNotification } from 'element-plus'

export const successMessage = (msg) => {
  ElMessage({
    message: msg,
    type: 'success',
    plain: true,
    duration: 1100,
    grouping: true,
  })
}
export const errorMessage = (msg) => {
  ElMessage.error({
    message: msg,
    type: 'error',
    plain: true,
    duration: 1100,
    grouping: true,
  })
}

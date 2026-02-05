import { ElMessage } from 'element-plus'

export const successMessage = (msg) => {
  ElMessage({
    message: msg,
    type: 'success',
  })
}
export const errorMessage = (msg) => {
  ElMessage.error(msg)
}

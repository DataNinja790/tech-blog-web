import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useLoginStore = defineStore('login', () => {
  // 控制弹窗显示的状态
  const isLoginVisible = ref(false)

  // 修改状态的方法
  const setLoginVisible = (val) => {
    isLoginVisible.value = val
  }

  return { isLoginVisible, setLoginVisible }
})

export const openLoginDialog = () => {
  const loginStore = useLoginStore()
  loginStore.setLoginVisible(true)
}

export const closeLoginDialog = () => {
  const loginStore = useLoginStore()
  loginStore.setLoginVisible(false)
}

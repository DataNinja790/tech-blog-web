import { defineStore } from 'pinia'
import avatarImg from '@/assets/20190830212859_lfkps.jpg'

export const useUserStore = defineStore('user', {
  // 全局状态
  state: () => ({
    isLogin: false,
    nickname: '',
    avatar: avatarImg,
  }),

  // 可以修改状态的方法
  actions: {
    // 登录时保存用户信息
    login(userInfo) {
      this.isLogin = true
      this.nickname = userInfo.nickname
      this.avatar = userInfo.avatar
      // 同时保存到 localStorage，刷新页面不丢失
      localStorage.setItem('userInfo', JSON.stringify(userInfo))
    },

    // 退出登录
    logout() {
      this.isLogin = false
      this.nickname = ''
      this.avatar = ''
      localStorage.removeItem('userInfo')
    },

    // 初始化用户信息（刷新页面时恢复）
    initUserInfo() {
      const userInfo = localStorage.getItem('userInfo')
      if (userInfo) {
        const info = JSON.parse(userInfo)
        this.isLogin = true
        this.nickname = info.nickname
        this.avatar = info.avatar
      }
    },
  },
})

import { defineStore } from 'pinia'
import { LOCAL_STORAGE_KEY } from '@/utils/constants'
import avatarImg from '@/assets/default-avatar.jpg'

export const useUserStore = defineStore('user', {
  // 全局状态
  state: () => ({
    isLogin: false,
    nickname: '',
    avatar: avatarImg,
    role: '',
    accessToken: '',
  }),

  // 可以修改状态的方法
  actions: {
    // 登录时保存用户信息
    login(userInfo) {
      // 保存信息
      this.isLogin = true
      this.nickname = userInfo.nickname
      this.avatar = userInfo.avatar
      this.role = userInfo.role
      this.accessToken = userInfo.jwt
      // 同时保存到 localStorage，刷新页面不丢失
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(userInfo))
    },

    isAdmin() {
      return this.role == 'ADMIN'
    },

    getAccessToken() {
      return this.accessToken
    },

    // 退出登录
    logout() {
      this.isLogin = false
      this.nickname = ''
      this.avatar = avatarImg
      this.role = ''
      this.accessToken = ''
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
        this.role = info.role
        this.accessToken = info.jwt
      } else {
        this.logout()
      }
    },
  },
})

import { defineStore } from 'pinia'
import avatarImg from '@/assets/default-avatar.jpg'
import { refreshAccessTokenApi } from '@/api/login'

export const useUserStore = defineStore('user', {
  // 全局状态
  state: () => ({
    nickname: '',
    avatar: avatarImg,
    role: '',
    accessToken: '',
  }),

  // 可以修改状态的方法
  actions: {
    toString() {
      return this.nickname + ' ' + this.avatar + ' ' + this.role + ' ' + this.accessToken
    },

    isLogin() {
      if (this.nickname != null && this.nickname !== '') {
        return true
      }
      return false
    },

    // 登录时保存用户信息
    login(userInfo) {
      // 保存信息
      this.nickname = userInfo.nickname
      this.avatar = userInfo.avatar
      this.role = userInfo.role
      this.accessToken = userInfo.accessToken
    },

    isAdmin() {
      return this.role == 'ADMIN'
    },

    getAccessToken() {
      return this.accessToken
    },

    // 退出登录
    logout() {
      this.nickname = ''
      this.avatar = avatarImg
      this.role = ''
      this.accessToken = ''
    },

    // 刷新用户信息
    async refreshUserInfo() {
      const result = await refreshAccessTokenApi()
      const user = result.data
      if (user) {
        this.nickname = user.nickname
        this.avatar = user.avatar
        this.role = user.role
        this.accessToken = user.accessToken
      } else {
        this.logout()
      }
    },
  },
})

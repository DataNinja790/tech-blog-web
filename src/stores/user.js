import { defineStore } from 'pinia'
import avatarImg from '@/assets/default-avatar.jpg'
import { refreshAccessTokenApi, logoutApi } from '@/api/login'
import { getUserLikeListApi, getUserCollectListApi } from '@/api/blog'

export const useUserStore = defineStore('user', {
  // 全局状态
  state: () => ({
    nickname: '',
    avatar: avatarImg,
    role: '',
    accessToken: '',
    likeList: [], // 用户点赞的博客列表
    collectList: [], // 用户收藏的博客列表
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
    async logout() {
      this.nickname = ''
      this.avatar = avatarImg
      this.role = ''
      this.accessToken = ''
      this.likeList = []
      this.collectList = []
      await logoutApi()
    },

    // 刷新用户信息
    async refreshUserInfo() {
      const result = await refreshAccessTokenApi()
      const user = result.data
      if (user) {
        this.setUserInfo(user)
      } else {
        this.logout()
      }
    },

    // 设置用户信息
    setUserInfo(userInfo) {
      this.nickname = userInfo.nickname
      this.avatar = userInfo.avatar
      this.role = userInfo.role
      this.accessToken = userInfo.accessToken
      this.updateLikeList()
      this.updateCollectList()
    },

    // 判断用户是否点赞了某篇博客
    isArticleLiked(articleId) {
      if (!this.isLogin()) {
        return false
      }
      return this.likeList.some((id) => id === articleId)
    },

    // 判断用户是否收藏了某篇博客
    isArticleCollected(articleId) {
      if (!this.isLogin()) {
        console.log('用户未登录，无法判断收藏状态')
        return false
      }
      return this.collectList.some((id) => id === articleId)
    },

    // 更新点赞列表
    async updateLikeList() {
      try {
        // 如果没有登录，就不刷新
        if (!this.isLogin()) {
          return
        }
        const result = await getUserLikeListApi()
        this.likeList = result.data || []
      } catch (error) {
        console.error('获取用户点赞列表失败:', this.toString())
        this.likeList = []
      }
    },

    // 更新收藏列表
    async updateCollectList() {
      try {
        // 如果没有登录，就不刷新
        if (!this.isLogin()) {
          return
        }
        const result = await getUserCollectListApi()
        this.collectList = result.data || []
        console.log('更新收藏列表:', this.collectList)
      } catch (error) {
        console.error('获取用户收藏列表失败:', error)
        this.collectList = []
      }
    },
  },
})

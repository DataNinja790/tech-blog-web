<script setup>
  import { ref, onMounted } from 'vue'
  import { getUserArticleBriefListApi } from '@/api/blog'
  import { useUserStore } from '@/stores/user'
  import { LIKE_TYPE, COLLECT_TYPE } from '@/utils/constants'

  // 获取用户信息
  const userStore = useUserStore()
  // 点赞文章列表
  const articleLikedList = ref([])
  // 收藏文章列表
  const articleCollectedList = ref([])

  // 获取用户文章列表
  const getUserArticleList = async (actionType) => {
    if (!userStore.isLogin()) {
      return
    }
    const res = await getUserArticleBriefListApi(actionType)
    if (res.code === 200) {
      switch (actionType) {
        case LIKE_TYPE:
          articleLikedList.value = res.data.articleList
          break
        case COLLECT_TYPE:
          articleCollectedList.value = res.data.articleList
          break
      }
    }
  }

  onMounted(() => {
    getUserArticleList(LIKE_TYPE)
    getUserArticleList(COLLECT_TYPE)
  })
</script>

<template>
  <div class="user-page">
    <!-- 左上角返回主页按钮 -->
    <button class="back-home-btn" @click="goHome">
      ← 返回首页
    </button>
    <div class="page-content">
      个人主页页面
    </div>
  </div>
</template>

<style scoped>
.user-page {
  position: relative;
  padding-top: 60px;
}
.back-home-btn {
  position: absolute;
  top: 20px;
  left: 20px;
  padding: 6px 14px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s;
}
.back-home-btn:hover {
  background: #f5f5f5;
  border-color: #999;
}
</style>
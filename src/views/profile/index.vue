<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getUserArticleBriefListApi, getUserArticleCommentedListApi } from '@/api/blog'
import { useUserStore } from '@/stores/user'
import { LIKE_TYPE, COLLECT_TYPE } from '@/utils/constants'

const router = useRouter()
const userStore = useUserStore()

const activeTab = ref('like')

const articleLikedList = ref([])
const articleCollectedList = ref([])
const articleCommentedList = ref([])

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

const getUserArticleCommentedList = async () => {
  if (!userStore.isLogin()) {
    return
  }
  const res = await getUserArticleCommentedListApi()
  if (res.code === 200) {
    articleCommentedList.value = res.data.articleList
  }
}

const goHome = () => {
  router.push('/')
}

const goArticleDetail = (id) => {
  router.push(`/blog/${id}`)
}

const switchTab = (tab) => {
  activeTab.value = tab
}

onMounted(() => {
  getUserArticleList(LIKE_TYPE)
  getUserArticleList(COLLECT_TYPE)
  getUserArticleCommentedList()
})
</script>

<template>
  <div class="user-page">
    <button class="back-home-btn" @click="goHome">
      ← 返回首页
    </button>

    <div class="page-content">
      <!-- 用户信息区 -->
      <div class="user-info">
        <img class="avatar" :src="userStore.avatar" alt="头像" />
        <div class="nickname">{{ userStore.nickname }}</div>
      </div>

      <!-- 标签切换区 -->
      <div class="tab-bar">
        <div class="tab-item" :class="{ active: activeTab === 'like' }" @click="switchTab('like')">
          点赞过的文章
        </div>
        <div class="tab-item" :class="{ active: activeTab === 'comment' }" @click="switchTab('comment')">
          评论过的文章
        </div>
        <div class="tab-item" :class="{ active: activeTab === 'collect' }" @click="switchTab('collect')">
          收藏过的文章
        </div>
      </div>

      <!-- 文章列表区 -->
      <div class="article-lists">
        <!-- 点赞 -->
        <template v-if="activeTab === 'like'">
          <div v-for="item in articleLikedList" :key="item.id" class="article-card" @click="goArticleDetail(item.id)">
            <div class="card-left">
              <h4 class="card-title">{{ item.title }}</h4>
              <p class="card-summary">{{ item.summary }}</p>
              <div class="card-meta">
                <span>点赞 {{ item.likeCount ?? 0 }}</span>
                <span>评论 {{ item.commentCount ?? 0 }}</span>
                <span>收藏 {{ item.collectCount ?? 0 }}</span>
                <span v-if="item.publishedTime">{{ item.publishedTime }}</span>
              </div>
            </div>
            <img v-if="item.cover" class="card-cover" :src="item.cover" alt="封面" />
          </div>
          <p v-if="articleLikedList.length === 0" class="empty-tip">还没有点赞过文章~</p>
        </template>

        <!-- 收藏 -->
        <template v-if="activeTab === 'collect'">
          <div v-for="item in articleCollectedList" :key="item.id" class="article-card"
            @click="goArticleDetail(item.id)">
            <div class="card-left">
              <h4 class="card-title">{{ item.title }}</h4>
              <p class="card-summary">{{ item.summary }}</p>
              <div class="card-meta">
                <span>点赞 {{ item.likeCount ?? 0 }}</span>
                <span>评论 {{ item.commentCount ?? 0 }}</span>
                <span>收藏 {{ item.collectCount ?? 0 }}</span>
                <span v-if="item.publishedTime">{{ item.publishedTime }}</span>
              </div>
            </div>
            <img v-if="item.cover" class="card-cover" :src="item.cover" alt="封面" />
          </div>
          <p v-if="articleCollectedList.length === 0" class="empty-tip">还没有收藏过文章~</p>
        </template>

        <!-- 评论 -->
        <template v-if="activeTab === 'comment'">
          <div v-for="item in articleCommentedList" :key="item.id" class="article-card" @click="goArticleDetail(item.id)">
            <div class="card-left">
              <h4 class="card-title">{{ item.title }}</h4>
              <p class="card-summary">{{ item.summary }}</p>
              <div class="card-meta">
                <span>点赞 {{ item.likeCount ?? 0 }}</span>
                <span>评论 {{ item.commentCount ?? 0 }}</span>
                <span>收藏 {{ item.collectCount ?? 0 }}</span>
                <span v-if="item.publishedTime">{{ item.publishedTime }}</span>
              </div>
            </div>
            <img v-if="item.cover" class="card-cover" :src="item.cover" alt="封面" />
          </div>
          <p v-if="articleCommentedList.length === 0" class="empty-tip">还没有评论过文章~</p>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ===== 页面整体 ===== */
.user-page {
  position: relative;
  padding-top: 50px;
  min-height: 100vh;
  background: #fafafa;
}

/* ===== 返回按钮 ===== */
.back-home-btn {
  position: fixed;
  top: 14px;
  left: 14px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 14px;
  font-size: 13px;
  font-weight: 500;
  color: #409eff;
  background: #fff;
  border: 1px solid #d9ecff;
  border-radius: 18px;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.12);
  z-index: 10;
}
.back-home-btn:hover {
  color: #fff;
  background: #409eff;
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.35);
  transform: translateX(-3px);
}
.back-home-btn:active {
  transform: translateX(-3px) scale(0.97);
}

/* ===== 内容容器 ===== */
.page-content {
  max-width: 760px;
  margin: 0 auto;
  padding: 16px;
}

/* ===== 用户信息区 ===== */
.user-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 0 20px;
}
.avatar {
  width: 76px;
  height: 76px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}
.nickname {
  margin-top: 10px;
  font-size: 17px;
  font-weight: 600;
  color: #333;
}

/* ===== 标签切换区 ===== */
.tab-bar {
  display: flex;
  justify-content: center;
  gap: 32px;
  border-bottom: 1px solid #eee;
  margin-bottom: 18px;
}
.tab-item {
  padding: 8px 2px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
  position: relative;
  transition: color 0.2s;
}
.tab-item:hover {
  color: #409eff;
}
.tab-item.active {
  color: #409eff;
  font-weight: 600;
}
.tab-item.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: #409eff;
  border-radius: 2px;
}

/* ===== 文章列表区 ===== */
.article-lists {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.article-card {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  background: #fff;
  border-radius: 8px;
  padding: 12px;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.06);
}
.article-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);
}

.card-left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #222;
  margin: 0 0 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.card-summary {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  margin: 0 0 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 11px;
  color: #999;
}
.card-cover {
  width: 120px;
  height: 80px;
  object-fit: cover;
  border-radius: 6px;
  flex-shrink: 0;
}
.empty-tip {
  text-align: center;
  color: #bbb;
  font-size: 13px;
  padding: 16px 0;
}

/* ===== 移动端适配 ===== */
@media (max-width: 768px) {
  .user-page {
    padding-top: 46px;
  }
  .back-home-btn {
    top: 10px;
    left: 10px;
    padding: 5px 12px;
    font-size: 12px;
  }
  .page-content {
    padding: 12px;
  }
  .user-info {
    padding: 6px 0 16px;
  }
  .avatar {
    width: 64px;
    height: 64px;
  }
  .nickname {
    font-size: 15px;
    margin-top: 8px;
  }

  .tab-bar {
    gap: 24px;
    margin-bottom: 14px;
  }
  .tab-item {
    font-size: 13px;
    padding: 7px 2px;
  }

  .article-card {
    padding: 10px;
    gap: 10px;
  }
  .card-title {
    font-size: 14px;
  }
  .card-summary {
    font-size: 12px;
    -webkit-line-clamp: 2;
  }
  .card-meta {
    gap: 8px;
    font-size: 10px;
  }
  .card-cover {
    width: 90px;
    height: 64px;
  }
}
</style>
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Edit } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { getArticlePageListApi, deleteArticleApi } from '@/api/blog'
import { successMessage, errorMessage } from '@/utils/message'

// 路由对象
const router = useRouter()

// 用户信息
const userStore = useUserStore()

// 文章列表
const articleList = ref([])

// 总数
const total = ref(0)

// 是否加载中
const loading = ref(true)

// 搜索表单
const query = ref({
  page: 1,
  pageSize: 100,
  title: '',
  tagIds: [],
  status: 0,
})

// 获取文章列表的方法
const getArticlePageList = async () => {
  try {
    const result = await getArticlePageListApi(query)
    if (result.code === 200) {
      articleList.value = result.data.articleList
      total.value = result.data.total
    } else {
      errorMessage(result.msg)
    }
  } finally {
    loading.value = false
  }
}

// 获取文章id，并调整到编辑页面
const edit = (id) => {
  router.push(`/article/edit/${id}`)
}

// 删除文章
const deleteArticle = async (id) => {
  try {
    await ElMessageBox.confirm('删除后不可恢复，确定删除这篇草稿吗？', '删除草稿', {
      distinguishCancelAndClose: true,
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
  } catch {
    // 取消或关闭弹窗，不做任何处理
    return
  }
  const result = await deleteArticleApi(id)
  if (result.code === 200) {
    successMessage('草稿删除成功')
    await getArticlePageList()
  } else {
    errorMessage(result.msg)
  }
}

// 获取文章列表
getArticlePageList()
</script>

<template>
  <div class="drafts-page">
    <section class="drafts-card">
      <header class="drafts-header">
        <div class="drafts-title">
          <h1>草稿箱</h1>
          <span v-if="!loading" class="drafts-count">{{ total }}</span>
        </div>
        <p class="drafts-sub">未发布的文章都会保存在这里，点击卡片继续编辑</p>
      </header>

      <!-- 加载骨架 -->
      <div v-if="loading" class="skeleton-list">
        <div v-for="n in 3" :key="n" class="skeleton-item"></div>
      </div>

      <template v-else>
        <div v-for="article in articleList" :key="article.id" class="article-card" @click="edit(article.id)">
          <div class="card-content">
            <h3 class="card-title">{{ article.title || '未命名草稿' }}</h3>
            <p v-if="article.summary" class="card-description">{{ article.summary }}</p>

            <div class="card-footer">
              <span class="draft-badge">草稿</span>
              <button type="button" class="delete-btn" @click.stop="deleteArticle(article.id)">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2">
                  </path>
                </svg>
                删除
              </button>
            </div>
          </div>

          <!-- 封面：有才渲染 -->
          <div v-if="article.cover" class="card-image-wrapper">
            <img :src="article.cover" :alt="article.title" class="card-image" loading="lazy" />
          </div>
        </div>

        <div v-if="articleList.length === 0" class="empty-state">
          <el-empty description="还没有草稿，去写一篇吧" :image-size="90" />
        </div>
      </template>
    </section>

    <!-- 管理员编写文章按钮 -->
    <div v-if="userStore.isAdmin()" class="fixed-button-container">
      <router-link to="/article/new" title="写文章">
        <el-button type="primary" :icon="Edit" circle class="enlarged-edit-button" />
      </router-link>
    </div>
  </div>
</template>

<style scoped>
/* ====================== 页面容器 ====================== */
.drafts-page {
  max-width: 820px;
  margin: 0 auto;
  padding: 32px 20px 100px;
  box-sizing: border-box;
  /* 内容较少时把页脚顶到视口底部，避免下方出现大片空白 */
  min-height: calc(100vh - 180px);
  min-height: calc(100dvh - 180px);
}

.drafts-card {
  background: #ffffff;
  border: 1px solid #eef2f7;
  border-radius: 16px;
  padding: 26px 28px 10px;
  box-shadow: 0 10px 30px -22px rgba(15, 23, 42, 0.35);
}

/* ====================== 头部 ====================== */
.drafts-header {
  margin-bottom: 18px;
}

.drafts-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.drafts-title h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #111827;
  letter-spacing: 0.2px;
}

.drafts-count {
  min-width: 24px;
  height: 22px;
  padding: 0 7px;
  border-radius: 999px;
  background: #eff6ff;
  color: #2563eb;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.drafts-sub {
  margin: 6px 0 0;
  font-size: 13px;
  color: #94a3b8;
}

/* ====================== 草稿卡片 ====================== */
.article-card {
  display: flex;
  align-items: stretch;
  gap: 18px;
  padding: 18px;
  margin-bottom: 14px;
  background: #ffffff;
  border: 1px solid #eef2f7;
  border-radius: 14px;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.article-card:last-of-type {
  margin-bottom: 8px;
}

.article-card:hover {
  transform: translateY(-2px);
  border-color: #dbeafe;
  box-shadow: 0 14px 30px -18px rgba(37, 99, 235, 0.5);
}

.article-card:hover .card-title {
  color: #2563eb;
}

.card-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.45;
  color: #1f2937;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.18s ease;
}

.card-description {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: #6b7280;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* 底部：草稿标记 + 删除 */
.card-footer {
  margin-top: auto;
  padding-top: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.draft-badge {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
  color: #b45309;
  background: #fef3c7;
  border-radius: 6px;
  padding: 3px 8px;
}

.delete-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #9ca3af;
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.delete-btn:hover {
  color: #ef4444;
  background: #fef2f2;
}

.delete-btn .icon {
  width: 14px;
  height: 14px;
  flex: 0 0 14px;
}

/* 封面：固定尺寸，所有草稿卡片保持一致 */
.card-image-wrapper {
  flex-shrink: 0;
  width: 132px;
  height: 92px;
  align-self: flex-start;
  border-radius: 10px;
  overflow: hidden;
  background-color: #f3f4f6;
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.3s ease;
}

.article-card:hover .card-image {
  transform: scale(1.05);
}

/* ====================== 空状态 / 骨架屏 ====================== */
.empty-state {
  padding: 20px 0 28px;
}

.skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-bottom: 8px;
}

.skeleton-item {
  height: 96px;
  border-radius: 14px;
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
}

@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

/* ====================== 悬浮写文章按钮 ====================== */
.fixed-button-container {
  position: fixed;
  right: 24px;
  bottom: calc(24px + env(safe-area-inset-bottom));
  z-index: 1000;
}

.enlarged-edit-button {
  width: 54px !important;
  height: 54px !important;
  box-shadow: 0 12px 26px -10px rgba(37, 99, 235, 0.65);
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease;
}

.enlarged-edit-button :deep(svg),
.enlarged-edit-button :deep(.el-icon) {
  width: 20px !important;
  height: 20px !important;
}

.enlarged-edit-button:hover {
  transform: translateY(-4px) scale(1.04);
  box-shadow: 0 16px 32px -10px rgba(37, 99, 235, 0.7);
}

/* ====================== 手机端适配 ====================== */
@media (max-width: 768px) {
  .drafts-page {
    padding: 14px 12px 92px;
  }

  .drafts-card {
    padding: 18px 14px 6px;
    border-radius: 14px;
  }

  .drafts-title h1 {
    font-size: 18px;
  }

  .drafts-sub {
    font-size: 12px;
    line-height: 1.5;
  }

  .article-card {
    padding: 14px;
    gap: 12px;
    border-radius: 12px;
    margin-bottom: 12px;
  }

  .card-title {
    font-size: 15px;
  }

  .card-description {
    font-size: 12px;
    line-height: 1.55;
  }

  .card-image-wrapper {
    width: 92px;
    height: 68px;
    border-radius: 8px;
  }

  .draft-badge {
    font-size: 10px;
    padding: 2px 7px;
  }

  .fixed-button-container {
    right: 16px;
    bottom: calc(16px + env(safe-area-inset-bottom));
  }

  .enlarged-edit-button {
    width: 50px !important;
    height: 50px !important;
  }

  .el-empty {
    padding: 24px 0;
  }
}

@media (max-width: 400px) {
  .card-image-wrapper {
    width: 76px;
    height: 56px;
  }
}
</style>

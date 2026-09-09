<script setup>
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import { Edit } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { getArticlePageListApi, deleteArticleApi } from '@/api/blog'
import { ref } from 'vue'
import { successMessage, errorMessage } from '@/utils/message'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'

// 路由对象
const router = useRouter()

// 用户信息
const userStore = useUserStore()

// 文章列表
const articleList = ref([])

// 搜索表单
const query = ref({
  page: 1,
  pageSize: 100,
  title: '',
  tagIds: [],
  status: 0,
})

// 总条数
const total = ref(0);

// 获取文章列表的方法
const getArticlePageList = async () => {
  const result = await getArticlePageListApi(query);
  if (result.code === 200) {
    articleList.value = result.data.articleList
    total.value = result.data.total
  } else {
    errorMessage(result.msg)
  }
}

// 获取文章id，并调整到编辑页面
const edit = (id) => {
  router.push(`/article/edit/${id}`);
}

// 删除文章
const deleteArticle = async (id) => {
  // 掉转了选择按钮的文本，让“否”跟明显，防止用户误操作删除了文章。
  ElMessageBox.confirm(
    '是否删除该博客？',
    '删除',
    {
      distinguishCancelAndClose: true,
      confirmButtonText: '是',
      cancelButtonText: '否',
      type: 'error',
    }
  ).then(async () => {
    // 用户选择了“是”，执行删除操作
    const result = await deleteArticleApi(id);
    if (result.code === 200) {
      successMessage('文章删除成功');
      getArticlePageList();
    } else {
      errorMessage(result.msg);
    }
  }).catch()
}

// 获取文章列表
getArticlePageList()
</script>

<template>
  <!-- 草稿箱文章列表 -->
  <div class="right-column">
    <h3>文章草稿列表</h3>
    <div v-for="article in articleList" :key="article.id" class="article-card" @click="edit(article.id)">
      <!-- 左侧内容区域 -->
      <div class="card-content">
        <!-- 文本区域 -->
        <div class="text-wrapper">
          <h3 class="card-title">
            {{ article.title }}
          </h3>
          <p class="card-description" v-if="article.summary">
            {{ article.summary }}
          </p>
        </div>

        <!-- 底部互动栏：已修改，只保留删除按钮 -->
        <div class="card-actions" @click.stop="deleteArticle(article.id)">
          <div class="action-item delete-btn">
            <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            <span>删除</span>
          </div>
        </div>
      </div>

      <!-- 右侧图片区域 -->
      <div v-if="article.cover" class="card-image-wrapper">
        <img :src="article.cover" :alt="article.title" class="card-image" />
      </div>
    </div>
    <div v-if="articleList.length === 0" class="empty-state">暂无文章</div>
  </div>

  <!-- 管理员编写文章按钮 -->
  <div v-if="userStore.isAdmin()">
    <div class="fixed-button-container">
      <router-link to="/article/new">
        <el-button type="primary" :icon="Edit" circle class="enlarged-edit-button" />
      </router-link>
    </div>
  </div>
</template>

<style scoped>
/* --- 右侧文章列表样式 --- */
.right-column {
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  margin-top: 40px;
  margin-bottom: 40px;
}

.right-column>h3 {
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 16px;
}

.article-card {
  display: flex;
  justify-content: space-between;
  align-items: stretch;
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  height: 110px;
}

.card-content {
  flex: 1;
  padding-right: 20px;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.card-content:has(+ .card-image-wrapper:empty),
.article-card:not(:has(.card-image-wrapper)) .card-content {
  padding-right: 0;
}

.text-wrapper {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-right: 20px;
}

.article-card:not(:has(.card-image-wrapper)) .text-wrapper {
  margin-right: 0;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-description {
  font-size: 13px;
  color: #6b7280;
  margin: 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* --- 底部操作栏样式修改 --- */
.card-actions {
  display: flex;
  gap: 12px;
  margin-top: auto;
  padding-top: 8px;
  justify-content: flex-start;
  /* 强制左对齐 */
}

.action-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  padding: 4px 8px;
  border-radius: 4px;
}

/* 删除按钮特定样式 */
.delete-btn {
  color: #9ca3af;
  /* 默认灰色 */
}

.delete-btn:hover {
  color: #ef4444;
  /* 悬停变红 */
  background-color: #fee2e2;
  /* 浅红背景 */
}

.icon {
  width: 14px;
  height: 14px;
}

.card-image-wrapper {
  flex-shrink: 0;
  width: 140px;
  height: 90px;
  border-radius: 6px;
  overflow: hidden;
  background-color: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

@media (max-width: 640px) {
  .article-card {
    flex-direction: column;
    height: auto;
    gap: 10px;
  }

  .card-content {
    height: auto;
  }

  .text-wrapper {
    margin-right: 0;
  }

  .card-actions {
    margin-top: 10px;
    padding-top: 0;
  }

  .card-image-wrapper {
    width: 100%;
    height: 140px;
  }

  .right-column {
    margin-left: 10px;
    margin-right: 10px;
    margin-top: 20px;
    margin-bottom: 20px;
  }
}

.empty-state {
  text-align: center;
  color: #999;
  padding: 40px 0;
  font-size: 14px;
}

/* 悬浮按钮样式 */
.fixed-button-container {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
}

.fixed-button-container {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
}
.enlarged-edit-button {
  width: 56px !important;
  height: 56px !important;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25);
  /* 延长过渡时间，动作更平缓 */
  transition: all 0.3s ease-out;
}
.enlarged-edit-button :deep(svg),
.enlarged-edit-button :deep(.el-icon) {
  width: 20px !important;
  height: 20px !important;
}
.enlarged-edit-button:hover {
  /* 上浮幅度大幅减小 */
  transform: translateY(-6px) scale(1.02);
  /* 阴影柔和加深，不会突然大片阴影 */
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
}
</style>
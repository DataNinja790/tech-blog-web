<script setup>
import '@vueup/vue-quill/dist/vue-quill.snow.css';
import { Edit } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { getArticlePageListApi } from '@/api/blog'
import { successMessage, errorMessage } from '@/utils/message'
import { ERROR_SYSTEM } from '@/utils/constants'
import { ref, reactive, onMounted, nextTick } from 'vue'

const userStore = useUserStore() // 用户信息

// 分页条件
const query = ref({
  page: 1,
  pageSize: 10,
  title: '',
  tagIds: []
})

// 文章总数
const total = ref(0);

// 文章列表
const articleList = ref([])

// 获取文章列表的方法
const getArticlePageList = async () => {
  try {
    const result = await getArticlePageListApi(query.value)
    console.log(result)
    if (result.code == 200) {
      articleList.value = result.data.list
      total.value = result.data.total
    }
    else {
      errorMessage(result.msg)
    }
  }
  catch (err) {
    errorMessage(ERROR_SYSTEM)
  }
}

// 获取文章列表
getArticlePageList()
</script>

<template>
  <div class="main-content">
    <div class="left-column">
      <h3>左侧栏</h3>
      <p>这里是左侧栏的内容...</p>
    </div>

    <div class="divider"></div>

    <div class="right-column">
      <h3>文章</h3>
      <p v-for="article in articleList" :key="article.id">
        <el-card class="compact-card">
          <el-text class="article-title" size="large">{{ article.title }}</el-text>
          <div class="article-content" v-html="article.content"></div>
        </el-card>
      </p>
    </div>
  </div>

  <div v-if="userStore.isAdmin()">
    <div class="fixed-button-container">
      <router-link to="/article/new">
        <el-button type="primary" :icon="Edit" circle class="enlarged-edit-button" />
      </router-link>
    </div>
  </div>

  <el-backtop :right="100" :bottom="100" />
</template>

<style scoped>
/* 卡片紧凑样式 */
.compact-card {
  padding: 12px !important;
  /* 减少内边距 */
  margin-bottom: 16px;
}

/* 标题样式 */
.article-title {
  display: block;
  margin-bottom: 8px !important;
  line-height: 1.3;
  font-weight: 600;
}

/* 重置 v-html 内容的样式 */
.article-content {
  line-height: 1.6;
  color: #333;
}

.article-content>>>* {
  /* 重置所有子元素的 margin 和 padding */
  margin-top: 0;
  margin-bottom: 8px;
  padding: 0;
}

/* 针对特定标签的样式调整 */
.article-content p {
  margin-bottom: 8px !important;
  line-height: 1.6;
}

.article-content img {
  max-width: 100%;
  height: auto;
  margin: 8px 0;
}

.article-content ul,
.article-content ol {
  padding-left: 20px;
  margin: 8px 0;
}

.article-content li {
  margin-bottom: 4px;
}

/* 外层容器 - 滚动区域 */
.container {
  height: 100vh;
  overflow: auto;
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏样式 */
.navbar {
  position: sticky;
  top: 0;
  background: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  border-bottom: 1px solid #ddd;
  z-index: 100;
}

.logo {
  font-weight: bold;
  font-size: 1.2em;
}

.nav-links span {
  margin: 0 10px;
  cursor: pointer;
}

.nav-links .active {
  border-bottom: 2px solid blue;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  margin-left: 10px;
}

/* 主内容区样式 */
.main-content {
  display: flex;
  flex: 1;
  padding: 0 20px;
  margin-bottom: 60px;
  /* 为底部提示信息留出空间 */
  position: relative;
  /* 添加相对定位 */
}

.left-column {
  width: 20%;
  padding: 20px;
  border-radius: 4px;
}

.divider {
  width: 1px;
  background: #ddd;
  margin: 0 20px;
}

.right-column {
  flex: 1;
  padding: 20px;
  background: white;
  border-radius: 4px;
}

/* 放大后的按钮容器 */
.fixed-button-container {
  position: fixed;
  bottom: 20px;
  /* 距离底部40px */
  right: 20px;
  /* 距离右侧40px */
  z-index: 1000;
}

/* 真正放大4倍的按钮样式 */
.enlarged-edit-button {
  width: 64px !important;
  /* 64 * 2 */
  height: 64px !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

/* 直接控制图标元素（穿透 scoped 样式） */
.enlarged-edit-button :deep(svg),
.enlarged-edit-button :deep(.el-icon) {
  width: 23px !important;
  /* 图标宽度 */
  height: 23px !important;
  /* 图标高度 */

  /* 如果是字体图标，用 font-size */
  /* font-size: 112px !important; */
}

/* 悬停效果 */
.enlarged-edit-button:hover {
  transform: translateY(-15px) scale(1.05);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.4);
}
</style>
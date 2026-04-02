<script setup>
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import { Edit, Search } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { getArticlePageListApi } from '@/api/blog'
import { ref } from 'vue'
import { errorMessage } from '@/utils/message'
import { ERROR_SYSTEM } from '@/utils/constants'
import { listAllTagsApi } from '@/api/blogEdit'

// 用户信息
const userStore = useUserStore()
// 文章列表
const articleList = ref([])
// 搜索建议列表
const restaurants = ref([])
// 所有标签
const tagAllList = ref([])

// 搜索表单
const query = ref({
  page: 1, // 分页页
  pageSize: 100, // 分页大小
  title: '', // 文章标题（模糊搜索）
  tagIds: [], // 标签ID列表
})

// 总条数
const total = ref(0);

// 获取所有标签
const listAllTags = async () => {
  try {
    const result = await listAllTagsApi()
    if (result.code == 200) {
      if (result.data) {
        tagAllList.value = result.data
        // 添加是否被选中的属性，默认为false
        for (let i = 0; i < tagAllList.value.length; i++) {
          tagAllList.value[i].isChecked = false
        }
      }
    } else {
      errorMessage(ERROR_SYSTEM)
    }
  } catch (err) {
    console.log(err)
    errorMessage(ERROR_SYSTEM)
  }
}

// 选择标签时触发的方法（点了哪一个标签就把那个标签的选中状态调反）
const onChange = async (index) => {
  // 修改标签的选中状态
  tagAllList.value[index].isChecked = !tagAllList.value[index].isChecked
  // 重新构建查询条件中的标签id列表
  query.value.tagIds = []
  for (let item of tagAllList.value) {
    if (item.isChecked) {
      query.value.tagIds.push(item.id)
    }
  }
  // 重新获取文章列表
  await getArticlePageList()
}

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

// 搜索建议方法，是element-ui的autocomplete组件要求的格式
const querySearch = (queryString, cb) => {
  const results = queryString ? restaurants.value.filter(createFilter(queryString)) : restaurants.value
  cb(results)
}

// 搜索建议过滤函数，是element-ui的autocomplete组件要求的格式
const createFilter = (queryString) => {
  return (restaurant) => {
    return (restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0)
  }
}

// 获取搜索字条建议的方法
const loadAll = () => {
  return [
    { value: 'vue', link: 'https://github.com/vuejs/vue' },
    { value: 'element', link: 'https://github.com/ElemeFE/element' },
    { value: 'cooking', link: 'https://github.com/ElemeFE/cooking' },
    { value: 'mint-ui', link: 'https://github.com/ElemeFE/mint-ui' },
    { value: 'vuex', link: 'https://github.com/vuejs/vuex' },
    { value: 'vue-router', link: 'https://github.com/vuejs/vue-router' },
    { value: 'babel', link: 'https://github.com/babel/babel' },
  ]
}

// 搜索建议被选中时的处理函数
const handleSelect = (item) => {
  console.log(item)
}

// 获取文章列表
getArticlePageList()
// 获取所有标签
listAllTags()
// 加载搜索字条建议
restaurants.value = loadAll()
</script>

<template>
  <div class="main-content">
    <!-- 左侧栏 -->
    <div class="left-column">
      <!-- 搜索区域 -->
      <div class="search-group">
        <div class="demo-title">搜索</div>
        <div class="search-box">
          <el-autocomplete v-model="query.title" :fetch-suggestions="querySearch" clearable class="w-50"
            :trigger-on-focus="false" placeholder="文章标题" @select="handleSelect" />
          <el-button :icon="Search" circle @click="getArticlePageList" />
        </div>
      </div>
      <!-- 标签区域 -->
      <div class="tags-group">
        <el-text class="mx-1">标签</el-text>
        <div class="tag-list">
          <el-check-tag v-for="(v, index) in tagAllList" :key="v.id" style="margin-right: 5px; margin-bottom: 5px"
            :checked="v.isChecked" type="success" @change="onChange(index)">
            {{ v.tagName }}
          </el-check-tag>
        </div>
      </div>
    </div>
    <!-- 分割线 -->
    <div class="divider"></div>
    <!-- 右侧文章列表 -->
    <div class="right-column">
      <h3>文章列表</h3>
      <div v-for="article in articleList" :key="article.id" class="article-card">
        <!-- 左侧内容区域 -->
        <div class="card-content">
          <!-- 将标题和摘要包裹起来，防止它们被分开 -->
          <div class="text-wrapper">
            <h3 class="card-title">
              {{ article.title }}
            </h3>
            <p class="card-description" v-if="article.summary">
              {{ article.summary }}
            </p>
          </div>
          <!-- 底部互动栏 -->
          <div class="card-actions">
            <div class="action-item">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path
                  d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3">
                </path>
              </svg>
              <span>{{ article.likeCount }}</span>
            </div>
            <div class="action-item">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
              <span>{{ article.commentCount }}</span>
            </div>
            <div class="action-item">
              <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon
                  points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2">
                </polygon>
              </svg>
              <span>{{ article.collectCount }}</span>
            </div>
          </div>
        </div>
        <!-- 右侧图片区域：增加 v-if 判断，只有存在 cover 时才渲染 -->
        <div v-if="article.cover" class="card-image-wrapper">
          <img :src="article.cover" :alt="article.title" class="card-image" />
        </div>
      </div>
      <div v-if="articleList.length === 0" class="empty-state">暂无文章</div>
    </div>
  </div>
  <!-- 管理员编写文章按钮 -->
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
/* --- 左侧栏视觉升级 --- */
.left-column {
  /* 1. 宽度加大：从220px调整为260px，更宽敞大气 */
  width: 260px;
  flex-shrink: 0;
  /* 2. 内边距加大：增加呼吸感 */
  padding: 30px;
  /* 3. 背景色：使用纯白背景提升质感 */
  background-color: #ffffff;
  /* 4. 边框圆角：稍微加大一点圆角 */
  border-radius: 16px;
  /* 5. 阴影：增加阴影深度，让卡片浮起来，显得更“大” */
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 4px 6px -2px rgba(0, 0, 0, 0.1);
  /* 6. 边框：增加一道浅灰色边框，增强轮廓感 */
  border: 1px solid #e5e7eb;
  /* 7. 位置：增加右侧间距，与右侧内容分离 */
  margin-right: 20px;
}

/* 搜索区域分组 */
.search-group {
  margin-bottom: 40px;
  /* 增加底部间距，避免拥挤 */
}

.demo-title {
  /* 字体加大加粗，提升标题感 */
  font-size: 1rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 15px;
}

/* 搜索框和按钮的组合样式 */
.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  /* --- 样式调整：移除内部阴影和边框 --- */
  box-shadow: none;
  border-radius: 10px;
  overflow: hidden;
  background-color: white;
  border: 1px solid #e5e7eb;
  /* 保留外层边框 */
}

/* 搜索输入框样式 */
.search-box .el-autocomplete {
  width: 100%;
}

.search-box .el-input__wrapper {
  /* --- 样式调整：清除内部阴影和右侧边框 --- */
  box-shadow: none !important;
  border-radius: 0;
  border-right: none;
  /* 移除右侧边框，与容器融合 */
}

.search-box .el-input__inner {
  border: none;
  height: 40px;
  /* --- 样式调整：减小高度 --- */
  /* --- 样式调整：减小字体和内边距 --- */
  font-size: 14px;
  padding: 0 10px;
}

/* 标签区域分组 */
.tags-group {
  display: flex;
  flex-direction: column;
  gap: 15px;
  /* 增加标签组的间距 */
}

.tags-group .el-text {
  font-weight: 700;
  /* 字体更粗 */
  color: #111827;
  font-size: 1rem;
  /* 字号加大 */
}

/* 标签列表容器 */
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  /* --- 样式调整：减小标签间距 --- */
}

/* 优化 CheckTag 的样式 */
.tag-list .el-check-tag {
  margin: 0 !important;
  /* --- 样式调整：减小内边距，恢复常规大小 --- */
  padding: 4px 10px;
  /* --- 样式调整：减小圆角 --- */
  border-radius: 12px;
  /* --- 样式调整：减小字体 --- */
  font-size: 13px;
  font-weight: 500;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid #e5e7eb;
  /* --- 样式调整：减小边框 --- */
  min-height: 24px;
  /* --- 样式调整：减小最小高度 --- */
}

/* 未选中状态 */
.tag-list .el-check-tag:not(.is-checked) {
  background-color: #f9fafb;
  color: #4b5563;
  /* --- 样式调整：移除阴影，保持扁平 --- */
  box-shadow: none;
}

.tag-list .el-check-tag:not(.is-checked):hover {
  border-color: #3b82f6;
  color: #3b82f6;
  /* --- 样式调整：移除悬停阴影 --- */
  box-shadow: none;
}

/* 选中状态 */
.tag-list .el-check-tag.is-checked {
  background-color: #3b82f6 !important;
  border-color: #2563eb !important;
  color: white !important;
  /* --- 样式调整：移除阴影 --- */
  box-shadow: none;
  font-weight: 600;
  /* --- 样式调整：移除缩放，保持大小稳定 --- */
  transform: none;
}

/* --- 原有右侧样式保持不变，仅做微调以适应新布局 --- */
.main-content {
  display: flex;
  flex: 1;
  padding: 30px 0;
  position: relative;
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto;
}

.divider {
  /* 隐藏默认分割线，因为我们已经通过 left-column 的背景和阴影实现了视觉分隔 */
  display: none;
}

.right-column {
  flex: 1;
  padding: 20px;
  background: white;
  min-width: 0;
  border-radius: 12px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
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

.card-content {
  flex: 1;
  padding-right: 0;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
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

.card-actions {
  display: flex;
  gap: 12px;
  margin-top: auto;
  padding-top: 8px;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 3px;
  color: #9ca3af;
  font-size: 12px;
  cursor: pointer;
  transition: color 0.2s;
}

.action-item:hover {
  color: #3b82f6;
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

.enlarged-edit-button {
  width: 56px !important;
  height: 56px !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.enlarged-edit-button :deep(svg),
.enlarged-edit-button :deep(.el-icon) {
  width: 20px !important;
  height: 20px !important;
}

.enlarged-edit-button:hover {
  transform: translateY(-15px) scale(1.05);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.4);
}
</style>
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
  page: 1,        // 分页页
  pageSize: 100,  // 分页大小
  title: '',      // 文章标题（模糊搜索）
  tagIds: []      // 标签ID列表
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
        // 添加是否被选中的属性，默认为falsea
        for (let i = 0; i < tagAllList.value.length; i++) {
          tagAllList.value[i].isChecked = false
        }
      }
    }
    else {
      errorMessage(ERROR_SYSTEM)
    }
  }
  catch (err) {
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
  }
  else {
    errorMessage(result.msg)
  }
}

// 搜索建议方法，是element-ui的autocomplete组件要求的格式
const querySearch = (queryString, cb) => {
  const results = queryString
    ? restaurants.value.filter(createFilter(queryString))
    : restaurants.value
  cb(results)
}
// 搜索建议过滤函数，是element-ui的autocomplete组件要求的格式
const createFilter = (queryString) => {
  return (restaurant) => {
    return (
      restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0
    )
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

// 加载搜索建议字条
restaurants.value = loadAll()
</script>

<template>
  <div class="main-content">

    <!-- 左侧栏 -->
    <div class="left-column">
      <!-- 搜索输入框 -->
      <div class="demo-title">搜索</div>
      <el-autocomplete v-model="query.title" :fetch-suggestions="querySearch" clearable class="w-50"
        :trigger-on-focus="false" placeholder="文章标题" @select="handleSelect" />
      <!-- 搜索按钮 -->
      <el-button :icon="Search" circle @click="getArticlePageList" />
      <!-- 标签列表 -->
      <el-text class="mx-1">标签</el-text>
      <div v-for="(v, index) in tagAllList" :key="v.id">
        <el-check-tag style="margin-right: 5px; margin-bottom: 5px" :checked="v.isChecked" type="success"
          @change="onChange(index)">
          {{ v.tagName }}
        </el-check-tag>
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

      <div v-if="articleList.length === 0" class="empty-state">
        暂无文章
      </div>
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
/* --- 核心修改：卡片布局 --- */
.article-card {
  display: flex;
  justify-content: space-between;
  align-items: stretch;
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  height: 110px;
}

/* --- 核心修改：左侧内容区 --- */
.card-content {
  flex: 1;
  /* 默认右边距，给图片留空间 */
  padding-right: 20px;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

/* 【新增】当右侧没有图片时（wrapper 为空），左侧内容占满全宽 */
.card-content:has(+ .card-image-wrapper:empty),
/* 兼容不支持 :has 的浏览器逻辑：如果父容器 .article-card 里没有 .card-image-wrapper，则调整 padding */
.article-card:not(:has(.card-image-wrapper)) .card-content {
  padding-right: 0;
}

/* 注意：如果浏览器不支持 :has，可以使用下面的 JS 方案或者纯 CSS 方案 B（见下方注释） */
/* 纯 CSS 方案 B (更通用): 利用 flex-grow 让 content 自动撑开，但需要移除固定的 padding-right */
/* 这里为了简单起见，我们直接修改 .card-content 的 padding-right 为 0，并依靠 margin-left 来间隔图片 */


/* 修正后的通用布局策略 */
.card-content {
  flex: 1;
  padding-right: 0;
  /* 移除固定 padding */
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.text-wrapper {
  display: flex;
  flex-direction: column;
  gap: 6px;
  /* 确保文字区域在有图片时，右侧留出间隙 */
  margin-right: 20px;
}

/* 当没有图片时，移除文字区域的右边距，让它占满 */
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

/* --- 核心修改：底部互动栏 --- */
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

/* 图片区域 */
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
  /* 图片在左边内容的右侧，不需要额外的 margin，因为 flex 布局会自动排列 */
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
    /* 移动端重置边距 */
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

/* --- 布局样式 --- */
.main-content {
  display: flex;
  flex: 1;
  padding: 0 20px;
  margin-bottom: 60px;
  position: relative;
  max-width: 1000px;
  margin-left: auto;
  margin-right: auto;
}

.left-column {
  width: 140px;
  flex-shrink: 0;
  padding: 20px 0;
}

.divider {
  width: 1px;
  background: #ddd;
  margin: 0 15px;
  flex-shrink: 0;
}

.right-column {
  flex: 1;
  padding: 20px;
  background: white;
  min-width: 0;
}

.right-column>h3 {
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 16px;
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

.demo-block {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.demo-title {
  font-size: 0.875rem;
  color: var(--el-text-color-secondary);
  min-height: 2.5em;
  display: flex;
  align-items: center;
}

@media screen and (max-width: 768px) {
  .demo-autocomplete {
    gap: 1rem;
  }

  .demo-block {
    width: 100%;
  }
}
</style>
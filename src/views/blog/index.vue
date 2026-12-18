<script setup>
import '@vueup/vue-quill/dist/vue-quill.snow.css'
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { listAllTagsApi, generateArticleApi } from '@/api/blog'
import { addTagApi, updateTagApi, deleteTagApi } from '@/api/tag'
import { Search, Plus } from '@element-plus/icons-vue'
import { successMessage, errorMessage } from '@/utils/message'
import { ERROR_SYSTEM, LIKE_TYPE, COLLECT_TYPE } from '@/utils/constants'
import { getArticlePageListApi, likeOrControllArticleApi, deleteArticleApi } from '@/api/blog'

// 用户信息
const userStore = useUserStore()
// 文章列表
const articleList = ref([])
// 搜索建议列表
const restaurants = ref([])
// 所有标签
const tagAllList = ref([])
// 路由实例
const router = useRouter()

// 搜索表单
const query = ref({
  page: 1,        // 分页页
  pageSize: 100,  // 分页大小
  title: '',      // 文章标题（模糊搜索）
  tagIds: [],     // 标签ID列表
  status: 1,      // 文章状态（1表示已发布）
})

// 总条数
const total = ref(0);

// 是否已选中标签（用于展示“清空”按钮）
const hasCheckedTag = computed(() => tagAllList.value.some((tag) => tag.isChecked))

// 清空标签筛选
const clearTags = async () => {
  tagAllList.value.forEach((tag) => {
    tag.isChecked = false
  })
  query.value.tagIds = []
  await getArticlePageList()
}

// 控制弹窗的显示隐藏
const tagDialogVisible = ref(false)
// 记录当前被右键点击的标签信息
const currentEditTag = ref(null)

// 添加标签的输入框内容
const newTagName = ref('')
// 添加标签的弹窗的显示隐藏
const addTagDialogVisible = ref(false)

// 监听标签的右键点击事件
const onTagRightClick = (tag) => {
  console.log("权限：", userStore.isAdmin())
  if (!userStore.isAdmin()) {
    // 非管理员不响应右键点击事件
    return
  }
  // 深拷贝一份数据，防止直接修改影响原列表
  currentEditTag.value = { ...tag }
  // 打开弹窗
  tagDialogVisible.value = true
}

// 点击弹窗里的删除按钮
const handleTagDelete = async () => {
  if (!userStore.isAdmin()) {
    return;
  }
  // 这里暂时只做打印，后续你可以接真实的删除API
  const result = await deleteTagApi(currentEditTag.value.id)
  if (result.code === 200) {
    successMessage('标签删除成功')
    tagDialogVisible.value = false
  } else {
    errorMessage(result.msg)
  }
  // 重新获取标签列表
  listAllTags()
}

// 点击弹窗里的修改按钮
const handleTagUpdate = async () => {
  if (!userStore.isAdmin()) {
    return;
  }
  // 这里暂时只做打印，后续你可以接真实的修改API
  const result = await updateTagApi(currentEditTag.value)
  if (result.code === 200) {
    successMessage('标签修改成功')
    tagDialogVisible.value = false
    currentEditTag.value = null
  } else {
    errorMessage(result.msg)
  }
  // 重新获取标签列表
  listAllTags()
}

// 添加标签
const addTag = async () => {
  const result = await addTagApi(newTagName.value)
  if (result.code === 200) {
    successMessage('标签添加成功')
    newTagName.value = ''
    // 重新获取标签列表
    listAllTags()
    addTagDialogVisible.value = false
  } else {
    errorMessage(result.msg)
  }
}

// 获取所有标签
const listAllTags = async () => {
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
  return result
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
  return result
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
    { value: 'element', link: 'https://github.com/vuejs/element' },
    { value: 'cooking', link: 'https://github.com/vuejs/cooking' },
    { value: 'mint-ui', link: 'https://github.com/vuejs/mint-ui' },
    { value: 'vuex', link: 'https://github.com/vuejs/vuex' },
    { value: 'vue-router', link: 'https://github.com/vuejs/vue-router' },
    { value: 'babel', link: 'https://github.com/babel/babel' },
  ]
}

// 搜索建议被选中时的处理函数
const handleSelect = (item) => {
  console.log(item)
}

// 点赞或收藏文章的方法，actionType为0表示点赞，1表示收藏
const likeOrControllArticle = async (articleId, actionType) => {
  const actionInfo = {
    articleId: articleId,
    actionType: actionType
  }
  const result = await likeOrControllArticleApi(actionInfo)
  if (result.code == 200) {
    if (actionType === LIKE_TYPE) {
      successMessage("点赞成功")
    } else if (actionType === COLLECT_TYPE) {
      successMessage("收藏成功")
    }
    // 刷新文章列表
    await getArticlePageList()
    if (actionType === LIKE_TYPE) {
      // 获取用户点赞列表
      await userStore.updateLikeList()
    } else if (actionType === COLLECT_TYPE) {
      // 获取用户收藏列表
      await userStore.updateCollectList()
    }
  }
}

// 编辑已发布文章
const handleEdit = async (articleId) => {
  const result = await generateArticleApi(articleId)
  if (result.code === 200) {
    router.push(`/article/edit/${result.data}`)
  } else {
    errorMessage("编辑失败")
  }
}

// 删除文章
const handleDelete = async (articleId) => {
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
    const result = await deleteArticleApi(articleId);
    if (result.code === 200) {
      successMessage('文章删除成功');
      await getArticlePageList();
    } else {
      errorMessage(result.msg);
    }
  }).catch()
}


onMounted(async () => {
  // 获取文章列表
  await getArticlePageList()
  // 获取所有标签
  await listAllTags()
  // 获取用户点赞列表
  userStore.updateLikeList()
  // 获取用户收藏列表
  userStore.updateCollectList()
  // 加载搜索字条建议
  restaurants.value = loadAll()
});
</script>

<template>
  <!-- 标签管理弹窗 -->
  <el-dialog v-model="tagDialogVisible" title="标签管理" width="400px">
    <div style="margin-top: 10px;">
      <el-input v-model="currentEditTag.tagName" placeholder="请输入标签名称" />
    </div>
    <template #footer>
      <div style="display: flex; justify-content: flex-end; gap: 10px; width: 100%;">
        <el-button type="danger" @click="handleTagDelete">删除</el-button>
        <el-button type="primary" @click="handleTagUpdate">修改</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 新增标签弹窗 -->
  <el-dialog v-model="addTagDialogVisible" title="添加标签" width="400px">
    <div style="margin-top: 10px;">
      <el-input v-model="newTagName" placeholder="请输入标签名称" />
    </div>
    <template #footer>
      <div style="display: flex; justify-content: flex-end; gap: 10px; width: 100%;">
        <el-button type="primary" @click="addTag">确定</el-button>
      </div>
    </template>
  </el-dialog>

  <div class="main-content">
    <!-- 左侧栏：包含搜索与标签，手机端会自动排列在上方 -->
    <div class="left-column">
      <!-- 搜索区域 -->
      <div class="search-group">
        <div class="group-title">搜索</div>
        <div class="search-box">
          <el-autocomplete v-model="query.title" :fetch-suggestions="querySearch" clearable class="w-50"
            :trigger-on-focus="false" placeholder="文章标题" @select="handleSelect" />
          <el-button :icon="Search" circle @click="getArticlePageList" />
        </div>
      </div>
      <!-- 标签选择区域 -->
      <div class="tags-group">
        <div class="tags-header">
          <span class="group-title">标签</span>
          <div class="tags-actions">
            <button v-if="hasCheckedTag" type="button" class="clear-tag-btn" @click="clearTags">清空</button>
            <button v-if="userStore.isAdmin()" type="button" class="add-tag-btn" @click="addTagDialogVisible = true"
              title="添加标签">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"
                stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
          </div>
        </div>
        <div class="tag-list">
          <el-check-tag v-for="(v, index) in tagAllList" :key="v.id" :checked="v.isChecked" type="success"
            @change="onChange(index)" @contextmenu.prevent="onTagRightClick(v)">
            {{ v.tagName }}
          </el-check-tag>
        </div>
      </div>

    </div>
    <!-- 分割线 -->
    <div class="divider"></div>

    <!-- 右侧文章列表 -->
    <div class="right-column">
      <div class="list-header">
        <h3>文章列表</h3>
        <span class="list-count">共 {{ total }} 篇</span>
      </div>
      <div v-for="article in articleList" :key="article.id" class="article-card"
        @click="router.push(`/blog/${article.id}`)">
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
          <div class="card-footer">
            <div class="card-stats">
              <!-- 点赞按钮 -->
              <div :class="['stat-item', { liked: userStore.isArticleLiked(article.id) }]"
                @click.stop="likeOrControllArticle(article.id, LIKE_TYPE)">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path
                    d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3">
                  </path>
                </svg>
                <span>{{ article.likeCount ?? 0 }}</span>
              </div>
              <!-- 评论按钮 -->
              <div class="stat-item">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                <span>{{ article.commentCount ?? 0 }}</span>
              </div>
              <!-- 收藏按钮 -->
              <div :class="['stat-item', { collected: userStore.isArticleCollected(article.id) }]"
                @click.stop="likeOrControllArticle(article.id, COLLECT_TYPE)">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon
                    points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2">
                  </polygon>
                </svg>
                <span>{{ article.collectCount ?? 0 }}</span>
              </div>
            </div>

            <!-- 管理员操作 -->
            <div v-if="userStore.isAdmin()" class="card-manage">
              <button type="button" class="manage-btn edit" title="编辑文章" @click.stop="handleEdit(article.id)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                  stroke-linejoin="round" class="icon-action">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button type="button" class="manage-btn delete" title="删除文章" @click.stop="handleDelete(article.id)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                  stroke-linejoin="round" class="icon-action">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
              </button>
            </div>
          </div>
        </div>
        <!-- 右侧图片区域：增加 v-if 判断，只有存在 cover 时才渲染 -->
        <div v-if="article.cover" class="card-image-wrapper">
          <img :src="article.cover" :alt="article.title" class="card-image" loading="lazy" />
        </div>
      </div>
      <div v-if="articleList?.length === 0" class="empty-state">暂无文章</div>
    </div>
  </div>
</template>

<style scoped>
/* ====================== 标签区域头部 ====================== */
.tags-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.tags-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.clear-tag-btn {
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 12px;
  font-family: inherit;
  padding: 3px 6px;
  border-radius: 6px;
  cursor: pointer;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.clear-tag-btn:hover {
  color: #ef4444;
  background-color: #fef2f2;
}

/* 添加标签按钮 */
.add-tag-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background-color: #eff6ff;
  color: #3b82f6;
  border: none;
  cursor: pointer;
  padding: 0;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.add-tag-btn:hover {
  background-color: #3b82f6;
  color: #ffffff;
  transform: scale(1.08);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.35);
}

.add-tag-btn:active {
  transform: scale(0.94);
}

.add-tag-btn svg {
  width: 14px;
  height: 14px;
}

/* ====================== 主内容布局 ====================== */
.main-content {
  display: flex;
  flex: 1;
  align-items: flex-start;
  gap: 28px;
  padding: 32px 24px 80px;
  max-width: 1080px;
  margin: 0 auto;
  position: relative;
}

.divider {
  display: none;
}

/* ====================== 左侧栏 ====================== */
.left-column {
  position: sticky;
  top: 24px;
  width: 248px;
  flex-shrink: 0;
  padding: 22px 20px;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #eef2f7;
  box-shadow: 0 16px 36px -28px rgba(15, 23, 42, 0.45);
  box-sizing: border-box;
}

/* 搜索区域 */
.search-group {
  margin-bottom: 24px;
}

/* 分组标题 */
.group-title {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  letter-spacing: 0.2px;
}

/* 搜索框组合 */
.search-box {
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 10px;
  overflow: hidden;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.search-box:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
}

.search-box :deep(.el-autocomplete) {
  flex: 1;
  min-width: 0;
}

.search-box :deep(.el-input__wrapper) {
  box-shadow: none !important;
  border: none;
  border-radius: 0;
  background: transparent;
  padding: 0;
}

.search-box :deep(.el-input__inner) {
  border: none !important;
  outline: none;
  height: 42px;
  font-size: 14px;
  color: #111827;
  padding: 0 14px;
}

.search-box :deep(.el-input__inner)::placeholder {
  color: #9ca3af;
}

.search-box :deep(.el-button.is-circle) {
  width: 34px;
  height: 34px;
  margin-right: 5px;
  flex-shrink: 0;
  border: none;
  background: #3b82f6;
  color: #ffffff;
  transition: all 0.2s ease;
}

.search-box :deep(.el-button.is-circle:hover) {
  background: #2563eb;
  transform: scale(1.06);
}

.search-box :deep(.el-button.is-circle:active) {
  transform: scale(0.96);
}

/* 标签区域 */
.tags-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tag-list .el-check-tag {
  margin: 0 !important;
  padding: 5px 13px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  border: 1px solid #e5e7eb;
  min-height: 30px;
  line-height: 1.3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  user-select: none;
  transition: all 0.18s ease;
}

.tag-list .el-check-tag:not(.is-checked) {
  background-color: #f9fafb;
  color: #4b5563;
  box-shadow: none;
}

.tag-list .el-check-tag:not(.is-checked):hover {
  background-color: #eff6ff;
  border-color: #3b82f6;
  color: #3b82f6;
  box-shadow: none;
  transform: translateY(-1px);
}

.tag-list .el-check-tag.is-checked {
  background: linear-gradient(135deg, #3b82f6, #2563eb) !important;
  border-color: transparent !important;
  color: #ffffff !important;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.35) !important;
  font-weight: 600;
}

/* ====================== 右侧文章列表 ====================== */
.right-column {
  flex: 1;
  min-width: 0;
  padding: 0;
  background: transparent;
  border: none;
  box-shadow: none;
  box-sizing: border-box;
}

.list-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin: 2px 4px 16px;
}

.list-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  letter-spacing: 0.2px;
}

.list-count {
  font-size: 12px;
  color: #9ca3af;
}

/* 文章卡片 */
.article-card {
  position: relative;
  display: flex;
  align-items: stretch;
  gap: 20px;
  padding: 20px;
  margin-bottom: 16px;
  background: #ffffff;
  border: 1px solid #eef2f7;
  border-radius: 16px;
  cursor: pointer;
  box-sizing: border-box;
  overflow: hidden;
  transition:
    transform 0.22s ease,
    box-shadow 0.22s ease,
    border-color 0.22s ease;
}

/* 悬停时左侧渐显的强调条 */
.article-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: linear-gradient(180deg, #60a5fa, #2563eb);
  opacity: 0;
  transition: opacity 0.22s ease;
}

.article-card:hover {
  border-color: #dbeafe;
  transform: translateY(-3px);
  box-shadow: 0 18px 36px -24px rgba(37, 99, 235, 0.55);
}

.article-card:hover::before {
  opacity: 1;
}

.article-card:hover .card-title {
  color: #2563eb;
}

.card-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.text-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.card-title {
  font-size: 17px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.18s ease;
}

.card-description {
  font-size: 13px;
  color: #6b7280;
  margin: 0;
  line-height: 1.65;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 底部互动栏 */
.card-footer {
  margin-top: auto;
  padding-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-top: 1px solid #f1f5f9;
}

.card-stats {
  display: flex;
  align-items: center;
  gap: 18px;
}

.stat-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #9ca3af;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  user-select: none;
  transition: color 0.18s ease;
}

.stat-item:hover {
  color: #3b82f6;
}

.stat-item.liked {
  color: #ef4444;
}

.stat-item.liked .icon,
.stat-item.liked .icon * {
  fill: #ef4444;
  stroke: #ef4444;
  stroke-width: 2px;
}

.stat-item.collected {
  color: #f59e0b;
}

.stat-item.collected .icon,
.stat-item.collected .icon * {
  fill: #f59e0b !important;
  stroke: #f59e0b !important;
  stroke-width: 2px !important;
  transform: none !important;
  margin: 0 !important;
  padding: 0 !important;
}

/* 管理员操作按钮 */
.card-manage {
  display: flex;
  align-items: center;
  gap: 6px;
}

.manage-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.manage-btn.edit:hover {
  color: #2563eb;
  background: #eff6ff;
}

.manage-btn.delete:hover {
  color: #dc2626;
  background: #fef2f2;
}

.icon-action {
  width: 17px;
  height: 17px;
}

.icon {
  width: 15px;
  height: 15px;
  display: inline-block;
  vertical-align: middle;
  line-height: 0;
  flex: 0 0 15px;
  transition: fill 0.15s ease, stroke 0.15s ease;
}

/* 右侧封面：固定尺寸，所有卡片保持一致 */
.card-image-wrapper {
  flex-shrink: 0;
  width: 150px;
  height: 100px;
  align-self: flex-start;
  border-radius: 12px;
  overflow: hidden;
  background-color: #f3f4f6;
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.35s ease;
}

.article-card:hover .card-image {
  transform: scale(1.06);
}

.empty-state {
  text-align: center;
  color: #9ca3af;
  padding: 60px 0;
  font-size: 14px;
  background: #ffffff;
  border: 1px dashed #e5e7eb;
  border-radius: 14px;
}

/* ====================== 移动端适配 ====================== */
@media (max-width: 768px) {
  .main-content {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
    padding: 14px 12px 60px;
    max-width: 100%;
  }

  .left-column {
    position: static;
    width: 100%;
    padding: 16px;
    border-radius: 14px;
    box-shadow: 0 10px 26px -22px rgba(15, 23, 42, 0.6);
  }

  .search-group {
    margin-bottom: 18px;
  }

  /* 手机端标签改为横向滚动，避免把文章列表顶得太靠下 */
  .tag-list {
    flex-wrap: nowrap;
    overflow-x: auto;
    gap: 8px;
    padding-bottom: 2px;
    scrollbar-width: none;
  }

  .tag-list::-webkit-scrollbar {
    display: none;
  }

  .tag-list .el-check-tag {
    flex: 0 0 auto;
  }

  .right-column {
    width: 100%;
    padding: 0;
    background: transparent;
    border: none;
    box-shadow: none;
  }

  .list-header {
    margin: 4px 2px 12px;
  }

  .article-card {
    padding: 14px;
    gap: 12px;
    border-radius: 14px;
    margin-bottom: 12px;
  }

  .text-wrapper {
    gap: 6px;
  }

  .card-title {
    font-size: 15px;
    -webkit-line-clamp: 2;
  }

  .card-description {
    font-size: 12px;
    line-height: 1.55;
  }

  .card-footer {
    padding-top: 10px;
    gap: 10px;
  }

  .card-stats {
    gap: 14px;
  }

  .stat-item {
    font-size: 11px;
    gap: 4px;
  }

  .icon {
    width: 13px;
    height: 13px;
    flex: 0 0 13px;
  }

  .card-image-wrapper {
    width: 96px;
    height: 64px;
    border-radius: 10px;
  }

  .manage-btn {
    width: 26px;
    height: 26px;
  }

  .empty-state {
    padding: 40px 0;
  }
}

@media (max-width: 400px) {
  .card-image-wrapper {
    width: 80px;
    height: 54px;
  }

  .card-title {
    font-size: 14px;
  }
}

/* ====================== 悬浮按钮（保留） ====================== */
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

/* 回到顶部按钮 */
:deep(.el-backtop) {
  right: 40px !important;
  bottom: 40px !important;
  background: transparent !important;
  box-shadow: none !important;
  z-index: 1200 !important;
  transition: transform 0.18s ease, opacity 0.18s ease;
}

:deep(.el-backtop .el-backtop__icon) {
  background: #ffffff !important;
  color: #3b82f6 !important;
  border-radius: 50% !important;
  width: 44px !important;
  height: 44px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  box-shadow: 0 8px 20px rgba(16, 24, 40, 0.08) !important;
  transition: transform 0.18s ease, box-shadow 0.18s ease !important;
}

:deep(.el-backtop:hover .el-backtop__icon) {
  transform: translateY(-6px) scale(1.03) !important;
  box-shadow: 0 12px 28px rgba(16, 24, 40, 0.12) !important;
}

:deep(.el-backtop .backtop-icon svg) {
  width: 30px;
  height: 30px;
  display: block;
  stroke: currentColor;
  fill: none;
}
</style>
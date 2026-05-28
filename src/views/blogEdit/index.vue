<script setup>
import { ref, reactive } from 'vue';
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
import { uploadApi } from '@/api/blog';
import { useRouter, onBeforeRouteLeave, useRoute } from 'vue-router'
import { successMessage, errorMessage } from '@/utils/message'
import { ERROR_SYSTEM, ARTICLE_ID } from '@/utils/constants'
import { ElMessageBox } from 'element-plus'
import { listAllTagsApi, saveArticleApi, getArticleApi, publishArticleApi } from '@/api/blog'

// 保存博客的对象
const articleForm = reactive({
  id: null,
  title: '',
  content: '',
  originalId: null,
  tags: []
})
// 路由对象
const router = useRouter()
// 当前路由对象
const route = useRoute()
// 所有标签
const tagAllList = ref([])
// 发布框是否出现
const publishFormVisible = ref(false)
// 是否编辑了但没有保存
let isEdit = false

// 获取当前的博客id
if (route.params.id) {
  articleForm.id = Number(route.params.id)
}

// 刷新页面时，获取当前博客的id
if (sessionStorage.getItem(ARTICLE_ID)) {
  articleForm.id = sessionStorage.getItem(ARTICLE_ID)
}

// 上传图片
const onUploadImg = async (files, callback) => {
  const res = await Promise.all(
    files.map(async (file) => {
      const form = new FormData();
      form.append('file', file);
      const result = await uploadApi(form);
      return result;
    })
  );
  callback(res.map((item) => item.data));
};

// 保存时触发的方法
const onSave = async (v, h) => {
  await saveArticle()
};

// 输入时触发的方法
const onInput = () => {
  isEdit = true
};

// 保存博客
const saveArticle = async () => {
  if (articleForm.content === '') {
    errorMessage("文章内容不能为空")
    return
  }
  const result = await saveArticleApi(articleForm)
  if (result.code === 200) {
    sessionStorage.setItem(ARTICLE_ID, JSON.stringify(result.data))
    articleForm.id = result.data
    isEdit = false
    successMessage("保存成功")
  }
}

// 发布文章
const publishArticle = async () => {
  articleForm.tags.length = 0
  for (let i = 0; i < tagAllList.value.length; i++) {
    if (tagAllList.value[i].isChecked) {
      articleForm.tags.push(tagAllList.value[i].id)
    }
  }
  if (articleForm.title === '') {
    errorMessage("请输入标题")
    return
  } else if (articleForm.tags && articleForm.tags.length === 0) {
    errorMessage("请选择标签")
    return
  } else if (articleForm.content === '') {
    errorMessage("博客内容不能为空")
    return
  }
  const result = await publishArticleApi(articleForm)
  if (result.code === 200) {
    successMessage("发布成功")
    router.push({ name: 'blog' })
  } else if (result.msg) {
    errorMessage(result.msg)
  }
}

// 获取博客
const getArticle = async () => {
  try {
    const result = await getArticleApi(articleForm.id)
    if (result.code === 200) {
      articleForm.title = result.data.title
      articleForm.content = result.data.content
      articleForm.originalId = result.data.originalId
    } else {
      errorMessage(result.msg)
    }
  } catch (err) {
    errorMessage(ERROR_SYSTEM)
  }
}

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
    errorMessage(ERROR_SYSTEM)
  }
}

// 选择标签时触发的方法（点了哪一个标签就把那个标签的选中状态调反）
const onChange = (index) => {
  tagAllList.value[index].isChecked = !tagAllList.value[index].isChecked
}

// 退出时的弹框
const quit = () => {
  if (!isEdit) {
    router.go(-1)
    return
  }
  ElMessageBox.confirm(
    '是否保存博客？',
    '退出',
    {
      distinguishCancelAndClose: true,
      confirmButtonText: '是',
      cancelButtonText: '否',
      type: 'warning',
    }
  ).then(async () => {
    await saveArticle()
    router.push('blog/drafts')
  }).catch((action) => {
    if (!(action === 'close')) {
      router.push('/blog/drafts')
    }
  })
}

// 获取所有标签
listAllTags()

// 切换页面时的处理
onBeforeRouteLeave((to, form, next) => {
  sessionStorage.removeItem(ARTICLE_ID)
  articleForm.id = null
  articleForm.title = '未命名草稿'
  articleForm.content = ''
  articleForm.originalId = null
  next()
})

// 如果有文章id，说明是编辑文章，获取文章内容并显示在编辑器上
if (articleForm.id) {
  getArticle()
}
</script>

<template>
  <MdEditor v-model="articleForm.content" @onUploadImg="onUploadImg" @onSave="onSave" @onInput="onInput" />

  <!-- 固定定位按钮 -->
  <div class="editor-actions">
    <el-button type="success" @click="publishFormVisible = true;
    articleForm.title = (articleForm.title != null ? articleForm.title : '');
    tagAllList.forEach(v => v.isChecked = false);">
      发布
    </el-button>
    <el-button plain @click="quit">退出</el-button>
  </div>

  <!-- 发布确认表单 -->
  <el-dialog v-model="publishFormVisible" title="发布" width="500">
    <el-form>
      <el-form-item label="博客标题">
        <el-input v-model="articleForm.title" autocomplete="off" />
      </el-form-item>
    </el-form>

    <el-form>
      <el-form-item label="博客标签">
        <!-- 标签容器：使用 Flex 布局实现自动换行 -->
        <div class="tags-grid">
          <template v-for="(v, index) in tagAllList" :key="v.id">
            <!-- 自定义标签项，移除了原有的 el-check-tag，使用 div 模拟 -->
            <div class="custom-tag" :class="{ 'is-checked': v.isChecked }" @click="onChange(index)">
              {{ v.tagName }}
            </div>
          </template>
        </div>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="publishArticle">确认</el-button>
        <el-button @click="publishFormVisible = false">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
/* 新增：固定定位按钮容器 */
.editor-actions {
  position: fixed;
  bottom: 20px;
  right: 20px;
  display: flex;
  gap: 10px;
  z-index: 1000;
  /* 确保按钮在最上层 */
  background: rgba(255, 255, 255, 0.9);
  /* 轻微背景提高可读性 */
  padding: 8px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  /* 添加阴影提升层次感 */
}

.tags-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 5px;
}

.custom-tag {
  padding: 6px 16px;
  border-radius: 20px;
  /* 大圆角形成胶囊形状 */
  font-size: 14px;
  font-weight: 500;
  color: #606266;
  background-color: #f4f4f5;
  /* 未选中时的浅灰背景 */
  border: 1px solid #f4f4f5;
  cursor: pointer;
  transition: all 0.3s ease;
  /* 平滑过渡动画 */
  user-select: none;
  /* 禁止文字选中 */
}

/* 鼠标悬停效果 */
.custom-tag:hover {
  background-color: #e0e0e0;
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

/* 选中状态样式 */
.custom-tag.is-checked {
  color: #ffffff;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  /* 蓝色渐变背景 */
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
  /* 发光阴影 */
  font-weight: 600;
}

/* 选中状态下的悬停（稍微加深） */
.custom-tag.is-checked:hover {
  background: linear-gradient(135deg, #337ecc 0%, #5599ff 100%);
}
</style>

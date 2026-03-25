<script setup>
import { QuillEditor, Quill } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';
import { useUserStore } from '@/stores/user'
import { ref, reactive, onMounted, nextTick } from 'vue'
import { saveArticleApi, uploadApi, getArticleApi, listAllTagsApi, publishArticleApi } from '@/api/blogEdit'
import { successMessage, errorMessage } from '@/utils/message'
import { ERROR_SYSTEM, ARTICLE_ID } from '@/utils/constants'
import { ElMessageBox } from 'element-plus'
import { useRouter, onBeforeRouteLeave } from 'vue-router'

// 路由对象
const router = useRouter()

// 保存博客的对象
const articleForm = reactive({
  id: null,
  title: '未命名草稿',
  content: '',
  originalId: null,
  tags: []
})

// 记录用户是否修改但没有保存
let isEdit = false

// 所有标签
const tagAllList = ref([])

// 发布框是否出现
const publishFormVisible = ref(false)

// 刷新页面时，获取当前博客的id
articleForm.id = sessionStorage.getItem(ARTICLE_ID)
console.log(sessionStorage.getItem(ARTICLE_ID))

const myQuillEditor = ref(null)
const userStore = useUserStore()

// 保存博客
const saveArticle = async () => {
  try {
    if (articleForm.title === '') {
      articleForm.title = '未命名草稿'
    }
    const result = await saveArticleApi(articleForm)
    if (result.code === 200) {
      sessionStorage.setItem(ARTICLE_ID, JSON.stringify(result.data))
      articleForm.id = result.data
      isEdit = false
      console.log(isEdit)
      successMessage("保存成功")
    }
    else {
      errorMessage(result.msg)
    }
  }
  catch (err) {
    errorMessage(ERROR_SYSTEM)
  }
}

// 发布文章
const publishArticle = async () => {
  try {
    articleForm.tags.length = 0
    for (let i = 0; i < tagAllList.value.length; i++) {
      if (tagAllList.value[i].isChecked) {
        articleForm.tags.push(tagAllList.value[i].id)
      }
    }
    console.log(tagAllList.value);
    if (articleForm.title === '') {
      errorMessage("请输入标题")
      return
    }
    else if (articleForm.tags && articleForm.tags.length === 0) {
      errorMessage("请选择标签")
      return
    }
    else if (articleForm.content === '') {
      errorMessage("博客内容不能为空")
      return
    }
    const result = await publishArticleApi(articleForm)
    if (result.code == 200) {
      successMessage("发布成功")
      router.go(-1)
    }
    else {
      errorMessage(result.msg)
    }
  }
  catch (err) {
    errorMessage(ERROR_SYSTEM)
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
    }
    else {
      errorMessage(result.msg)
    }
  }
  catch (err) {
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
    errorMessage(ERROR_SYSTEM)
  }
}

// 在组件挂载时注册
onMounted(() => {
  const Size = Quill.import('formats/size');
  Size.whitelist = ['12px', '13px', '14px', '15px', '16px'];
  Quill.register(Size, true);
})

// 功能数组
const toolbarOptions = [
  ['bold', 'italic', 'underline'],
  ['code-block', 'image'],
  [{
    'size': [
      '12px',
      '13px',
      '14px',
      '15px',
      '16px'
    ]
  }]
]

// 上传图片的方法
const handleImageAdded = async (image, quill, range) => {
  try {
    const formData = new FormData()
    formData.append('file', image)
    const result = await uploadApi(formData)
    if (result.code == 200) {
      quill.insertEmbed(range.index, 'image', result.data)
      quill.update('user')
      quill.setSelection(range.index + 1)
      return result.data;
    } else {
      errorMessage(result.msg)
    }
  } catch (err) {
    errorMessage(ERROR_SYSTEM)
  }
}

// 原始quill实例上传图片并显示
onMounted(async () => {
  await nextTick()
  const quill = myQuillEditor.value.getQuill()
  // 处理点击工具栏选择的图片
  quill.getModule('toolbar').addHandler('image', () => {
    const range = quill.getSelection()
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (file) {
        handleImageAdded(file, quill, range)
      }
    }
    input.click()
  })

  // 监听文本框的所有变化
  quill.on('text-change', (delta, oldContents, source) => {
    if (source !== 'user') return
    isEdit = true
    console.log(isEdit)
  })
})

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
    await savearticle()
    router.go(-1)
  }).catch((action) => {
    console.log(action)
    if (!(action === 'close')) {
      router.go(-1)
    }
  })
}

// 获取当前编辑的博客
if (articleForm.id) {
  getArticle()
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
console.log(isEdit)
</script>

<template>
  <el-empty v-if="!userStore.isAdmin()" description="这里空空如也" />

  <div v-else class="editor-wrapper">
    <div class="fullscreen-editor-container">
      <QuillEditor v-model:content="articleForm.content" contentType="html" :toolbar="toolbarOptions"
        ref="myQuillEditor" class="fullscreen-editor" />
    </div>

    <!-- 固定定位按钮 -->
    <div class="editor-actions">
      <el-button type="success"
        @click="publishFormVisible = true; articleForm.title = ''; tagAllList.forEach(v => v.isChecked = false);">发布</el-button>
      <el-button type="warning" @click="saveArticle">保存</el-button>
      <el-button plain @click="quit">退出</el-button>
    </div>

    <!-- 发布确认表单 -->
    <el-dialog v-model="publishFormVisible" title="发布" width="500">
      <el-form :model="form">
        <el-form-item label="博客标题" :label-width="formLabelWidth">
          <el-input v-model="articleForm.title" autocomplete="off" />
        </el-form-item>
      </el-form>
      <el-form :model="form">
        <el-form-item label="博客标签" :label-width="formLabelWidth">
          <div class="flex gap-2 mt-4">
            <template v-for="(v, index) in tagAllList" :key="v.id">
              <el-check-tag style="margin-right: 5px; margin-bottom: 5px" :checked="v.isChecked" type="success"
                @change="onChange(index)">
                {{ v.tagName }}
              </el-check-tag>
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
  </div>

</template>

<style>
/* 调整编辑器宽度 */
.fullscreen-editor-container {
  width: 35vw;
  max-width: 800px;
  height: 92vh;
  margin: 0 auto;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .fullscreen-editor-container {
    width: 90vw;
  }
}

/* 编辑器核心样式 */
:deep(.ql-editor) {
  padding-bottom: 150px !important;
}

/* 按钮固定定位方案 */
.editor-actions {
  position: fixed;
  bottom: 30px;
  right: 30px;
  display: flex;
  gap: 12px;
  z-index: 200;
  background: rgba(255, 255, 255, 0.9);
  padding: 8px 15px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 工具栏优化 */
:deep(.ql-toolbar) {
  position: sticky;
  top: 0;
  z-index: 100;
  background: white;
  border-bottom: 1px solid #eee !important;
  padding: 12px 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

/* 滚动条美化 */
:deep(.ql-editor::-webkit-scrollbar) {
  width: 8px;
}

:deep(.ql-editor::-webkit-scrollbar-track) {
  background: #f1f1f1;
  border-radius: 4px;
}

:deep(.ql-editor::-webkit-scrollbar-thumb) {
  background: #c1c1c1;
  border-radius: 4px;
}

:deep(.ql-editor::-webkit-scrollbar-thumb:hover) {
  background: #a8a8a8;
}

/* 全局样式，不要加 scoped */
.ql-editor {
  font-size: 14px !important;
}

/* 代码块也 14px，统一不打架 */
.ql-editor pre.ql-syntax {
  font-size: 14px !important;
}

.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="12px"]::before {
  content: '12px';
}

.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="13px"]::before {
  content: '13px';
}

.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="14px"]::before {
  content: '14px';
}

.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="15px"]::before {
  content: '15px';
}

.ql-snow .ql-picker.ql-size .ql-picker-label[data-value="16px"]::before {
  content: '16px';
}

/* 让 quill 识别自定义字体大小 */
.ql-snow .ql-picker.ql-size .ql-picker-label::before,
.ql-snow .ql-picker.ql-size .ql-picker-item::before {
  content: '14px' !important;
  /* 默认显示 */
}

.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='12px']::before {
  content: '12px';
  font-size: 12px;
}

.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='13px']::before {
  content: '13px';
  font-size: 13px;
}

.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='14px']::before {
  content: '14px';
  font-size: 14px;
}

.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='15px']::before {
  content: '15px';
  font-size: 15px;
}

.ql-snow .ql-picker.ql-size .ql-picker-item[data-value='16px']::before {
  content: '16px';
  font-size: 16px;
}

.ql-size-12px {
  font-size: 12px;
}

.ql-size-13px {
  font-size: 13px;
}

.ql-size-14px {
  font-size: 14px;
}

.ql-size-15px {
  font-size: 15px;
}

.ql-size-16px {
  font-size: 16px;
}
</style>

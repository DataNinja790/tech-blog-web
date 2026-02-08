<script setup>
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';
import { useUserStore } from '@/stores/user'
import { ref, reactive, onMounted, nextTick } from 'vue'
import { savePostApi, uploadApi, getPostApi } from '@/api/blogEdit'
import { successMessage, errorMessage } from '@/utils/message'
import { ERROR_MESSAGE, POST_ID } from '@/utils/constants'

// 保存文章的对象
const postForm = reactive({
  id: null,
  title: null,
  content: 'hello',
  status: 0
})

// 刷新页面时，获取当前文章的id
postForm.id = sessionStorage.getItem(POST_ID)

const myQuillEditor = ref(null)
const userStore = useUserStore()
//const content = reactive.content;
// 功能数组
const toolbarOptions = [
  ['bold', 'italic', 'underline'],
  ['code-block', 'image'],
  [{ 'size': ['small', false, 'large', 'huge'] }]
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
    errorMessage(ERROR_MESSAGE)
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
})

// 保存文章
const savePost = async () => {
  try {
    //postForm.content = content
    postForm.status = 0
    const result = await savePostApi(postForm)
    console.log(result.data)
    if (result.code === 200) {
      sessionStorage.setItem(POST_ID, JSON.stringify(result.data))
      postForm.id = result.data
      successMessage("保存成功")
    }
    else {
      errorMessage(result.msg)
    }
  }
  catch (err) {
    errorMessage(ERROR_MESSAGE)
  }
}

// 获取文章
const getPost = async () => {
  try {
    const result = await getPostApi(postForm.id)
    if (result.code === 200) {
      console.log(result)
      postForm.title = result.data.title
      postForm.content = result.data.content
      postForm.status = result.data.status
      console.log(postForm)
    }
    else {
      errorMessage(result.msg)
    }
  }
  catch (err) {
    errorMessage(ERROR_MESSAGE)
  }
}
getPost()
</script>

<template>
  <el-empty v-if="!userStore.isAdmin()" description="这里空空如也" />

  <div v-else class="editor-wrapper">
    <div class="fullscreen-editor-container">
      <QuillEditor v-model:content="postForm.content" contentType="html" :toolbar="toolbarOptions" ref="myQuillEditor"
        class="fullscreen-editor" />
    </div>

    <!-- 固定定位按钮 -->
    <div class="editor-actions">
      <el-button type="success">发布</el-button>
      <el-button type="warning" @click="savePost">保存</el-button>
      <el-button>退出</el-button>
    </div>
  </div>
</template>

<style scoped>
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
</style>

<script setup>
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';
import { useUserStore } from '@/stores/user'
import { ref, onMounted, nextTick } from 'vue'
import { uploadApi } from '@/api/blogEdit'
import { errorMessage } from '@/utils/message'

const myQuillEditor = ref(null)
const userStore = useUserStore()
const content = ref('<p>初始内容</p>');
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
    formData.append('image', image)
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
    errorMessage(err)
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
</script>

<template>
  <el-empty v-if="!userStore.isAdmin()" description="这里空空如也" />

  <div v-else class="fullscreen-editor-container">
    <QuillEditor v-model:content="content" contentType="html" :toolbar="toolbarOptions" ref="myQuillEditor"
      class="fullscreen-editor" />
  </div>
</template>

<style scoped>
/* 全屏容器 - 整体下移 */
.fullscreen-editor-container {
  width: 100vw;
  height: calc(100vh - 20px);
  /* 高度减少顶部空间 */
  position: fixed;
  top: 20px;
  /* 整体下移20px */
  left: 0;
  display: flex;
  flex-direction: column;
}

/* 编辑器整体布局 */
.fullscreen-editor {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* 工具栏保持原样 */
:deep(.ql-toolbar) {
  position: sticky;
  top: 0;
  z-index: 10;
  background: white;
  border-bottom: 1px solid #eee !important;
  padding: 8px 0;
  flex-shrink: 0;
}

/* 内容区域 */
:deep(.ql-container) {
  flex: 1;
  min-height: 0;
  /* 关键：使容器可滚动 */
  display: flex;
  flex-direction: column;
}

:deep(.ql-editor) {
  overflow-y: auto !important;
  /* 强制使用内部滚动条 */
  padding: 15px 20px;
  padding-bottom: 50px;
  /* 为底部提示线留出空间 */
  scroll-behavior: smooth;
  /* 平滑滚动效果 */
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

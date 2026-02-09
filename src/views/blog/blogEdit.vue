<script setup>
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';
import { useUserStore } from '@/stores/user'
import { ref, reactive, onMounted, nextTick } from 'vue'
import { savePostApi, uploadApi, getPostApi, listAllTagsApi } from '@/api/blogEdit'
import { successMessage, errorMessage } from '@/utils/message'
import { ERROR_SYSTEM, POST_ID } from '@/utils/constants'
import { ElMessageBox } from 'element-plus'
import { useRouter, onBeforeRouteLeave } from 'vue-router'

// 路由对象
const router = useRouter()

// 保存博客的对象
const postForm = reactive({
  id: null,
  title: '未命名草稿',
  content: '',
  status: 0
})

// 记录用户是否修改但没有保存
let isEdit = false

// 所有标签
const tagAllList = ref([])

// 发布框是否出现
const publishFormVisible = ref(false)

// 刷新页面时，获取当前博客的id
postForm.id = sessionStorage.getItem(POST_ID)
console.log(sessionStorage.getItem(POST_ID))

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

// 保存博客
const savePost = async () => {
  try {
    postForm.status = 0
    const result = await savePostApi(postForm)
    console.log(result.data)
    if (result.code === 200) {
      sessionStorage.setItem(POST_ID, JSON.stringify(result.data))
      postForm.id = result.data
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

// 获取博客
const getPost = async () => {
  try {
    const result = await getPostApi(postForm.id)
    if (result.code === 200) {
      postForm.title = result.data.title
      postForm.content = result.data.content
      postForm.status = result.data.status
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
        tagAllList.value = result.data.slice(1)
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
    await savePost()
    router.go(-1)
  }).catch((action) => {
    console.log(action)
    if (!(action === 'close')) {
      router.go(-1)
    }
  })
}

// 获取当前编辑的博客
if (postForm.id) {
  getPost()
}

// 获取所有标签
listAllTags()

// 切换页面时的处理
onBeforeRouteLeave((to, form, next) => {
  sessionStorage.removeItem(POST_ID)
  postForm.id = null
  postForm.title = '未命名草稿'
  postForm.content = ''
  postForm.status = 0
  console.log(postForm)
  next()
})
console.log(isEdit)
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
      <el-button type="success" @click="publishFormVisible = true">发布</el-button>
      <el-button type="warning" @click="savePost">保存</el-button>
      <el-button plain @click="quit">退出</el-button>
    </div>

    <!-- 发布确认表单 -->
    <el-dialog v-model="publishFormVisible" title="发布" width="500">
      <el-form :model="form">
        <el-form-item label="博客标题" :label-width="formLabelWidth">
          <el-input v-model="postForm.title" autocomplete="off" />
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
          <el-button type="primary" @click="publishFormVisible = false">确认</el-button>
          <el-button @click="publishFormVisible = false">取消</el-button>
        </div>
      </template>
    </el-dialog>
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

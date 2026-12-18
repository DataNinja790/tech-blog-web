<script setup>
import { ref, reactive } from 'vue';
// 1. 引入 NormalToolbar
import { MdEditor, NormalToolbar } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
import { uploadApi } from '@/api/blog';
import { useRouter, onBeforeRouteLeave, useRoute } from 'vue-router'
import { successMessage, errorMessage } from '@/utils/message'
import { ERROR_SYSTEM, ARTICLE_ID } from '@/utils/constants'
import { ElMessageBox } from 'element-plus'
import { listAllTagsApi, saveArticleApi, getArticleApi, publishArticleApi } from '@/api/blog'
import { sanitizeHtml } from '@/utils/sanitize'

// 编辑器实例引用
const editorRef = ref(null);

// 定义工具栏排版（数字 0 和 1 代表插在 #defToolbars 里的第1个和第2个自定义按钮）
const toolbars = [
  'bold',
  'underline',
  'italic',
  '-',
  'title',
  'strikeThrough',
  'sub',
  'sup',
  'quote',
  'unorderedList',
  'orderedList',
  'task',
  '-',
  'codeRow',
  'code',
  'link',
  'image',
  'table',
  'mermaid',
  'katex',
  '-',
  0, // 自定义按钮：中文空格 (&emsp;)
  1, // 自定义按钮：英文空格 (&nbsp;)
  '-',
  'revoke',
  'next',
  'save',
  '=',
  'pageFullscreen',
  'fullscreen',
  'preview',
  'htmlPreview',
  'catalog'
];

// 在当前位置插入中文空格 (&emsp;)
const insertEmsp = () => {
  editorRef.value?.insert((selected = '') => {
    return {
      targetValue: `&emsp;${selected}`, // 要插入或替换的文本
      select: true,                      // 是否选中插入后的内容
      deviation: [0, 0]                  // 光标偏移量 [开始, 结束]
    };
  });
};

// 在当前位置插入英文空格 (&nbsp;)
const insertNbsp = () => {
  editorRef.value?.insert((selected = '') => {
    return {
      targetValue: `&nbsp;${selected}`,
      select: true,
      deviation: [0, 0]
    };
  });
};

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
  isEdit = true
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

// 选择标签时触发的方法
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
    router.push('/blog/drafts')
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
  <div class="editor-page">
    <!-- 绑定了 ref 和 toolbars 配置，并通过 #defToolbars 插槽定义自定义按钮 -->
    <MdEditor ref="editorRef" v-model="articleForm.content" :toolbars="toolbars" :sanitize="sanitizeHtml"
      :no-echarts="true" @onUploadImg="onUploadImg" @onSave="onSave" @onInput="onInput">
      <template #defToolbars>
        <NormalToolbar title="插入中文空格(&emsp;)" @onClick="insertEmsp">
          <template #trigger>
            <span class="custom-toolbar-btn">中空</span>
          </template>
        </NormalToolbar>
        <NormalToolbar title="插入英文空格(&nbsp;)" @onClick="insertNbsp">
          <template #trigger>
            <span class="custom-toolbar-btn">英空</span>
          </template>
        </NormalToolbar>
      </template>
    </MdEditor>

    <!-- 固定定位按钮 -->
    <div class="editor-actions">
      <el-button type="success" @click="publishFormVisible = true;
      articleForm.title = (articleForm.title != null ? articleForm.title : '');
      tagAllList.forEach(v => v.isChecked = false);">
        发布
      </el-button>
      <el-button plain @click="quit">退出</el-button>
    </div>
  </div>

  <!-- 发布确认表单 -->
  <el-dialog v-model="publishFormVisible" title="发布" width="min(500px, 92vw)" append-to-body>
    <el-form>
      <el-form-item label="博客标题">
        <el-input v-model="articleForm.title" autocomplete="off" />
      </el-form-item>
    </el-form>

    <el-form>
      <el-form-item label="博客标签">
        <div class="tags-grid">
          <template v-for="(v, index) in tagAllList" :key="v.id">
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
/* 自定义工具栏按钮文字样式 */
.custom-toolbar-btn {
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
}

/* ====================== 页面容器 ====================== */
.editor-page {
  padding-bottom: 8px;
}

/* ====================== 右下角操作按钮 ====================== */
.editor-actions {
  position: fixed;
  right: 20px;
  bottom: calc(20px + env(safe-area-inset-bottom));
  display: flex;
  gap: 10px;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
  padding: 8px;
  border-radius: 12px;
  border: 1px solid #eef2f7;
  box-shadow: 0 12px 30px -16px rgba(15, 23, 42, 0.5);
}

/* ====================== 发布弹窗标签 ====================== */
.tags-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 5px;
  max-height: 210px;
  overflow-y: auto;
  padding-right: 4px;
}

.custom-tag {
  padding: 6px 16px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  color: #606266;
  background-color: #f4f4f5;
  border: 1px solid #f4f4f5;
  cursor: pointer;
  transition: all 0.25s ease;
  user-select: none;
}

.custom-tag:hover {
  background-color: #e0e0e0;
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.custom-tag.is-checked {
  color: #ffffff;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
  font-weight: 600;
}

.custom-tag.is-checked:hover {
  background: linear-gradient(135deg, #337ecc 0%, #5599ff 100%);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* ====================== 编辑器外观 ====================== */
.editor-page :deep(.md-editor) {
  border-radius: 12px;
  border-color: #e5e7eb;
}

.editor-page :deep(.md-editor-toolbar-wrapper) {
  background: #fbfcfe;
}

/* ====================== 手机端适配 ====================== */
@media (max-width: 768px) {
  .editor-page {
    padding-bottom: 0;
  }

  /* 手机端编辑器占满可视区，底部留出操作按钮的空间，避免遮挡内容 */
  .editor-page :deep(.md-editor) {
    height: calc(100dvh - 88px);
    min-height: 340px;
    margin-bottom: 72px;
    border-radius: 12px;
  }

  .editor-page :deep(.md-editor-toolbar-wrapper) {
    padding: 2px 4px;
  }

  .editor-page :deep(.md-editor-toolbar-item) {
    padding: 7px 5px;
    font-size: 16px;
  }

  .editor-page :deep(.md-editor-input) {
    padding: 12px !important;
    font-size: 14px;
    line-height: 1.75;
  }

  .editor-page :deep(.md-editor-preview) {
    font-size: 14px;
    line-height: 1.75;
  }

  .editor-actions {
    right: 12px;
    left: 12px;
    bottom: calc(12px + env(safe-area-inset-bottom));
    padding: 6px;
    gap: 8px;
    justify-content: flex-end;
    border-radius: 10px;
  }

  .editor-actions :deep(.el-button) {
    height: 38px;
    padding: 0 18px;
    font-size: 13px;
  }

  .tags-grid {
    gap: 8px;
    max-height: 170px;
  }

  .custom-tag {
    padding: 5px 12px;
    font-size: 13px;
  }
}
</style>
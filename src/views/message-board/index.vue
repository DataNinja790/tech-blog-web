<script setup>
import { ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { publishMessageApi, listAllMessageApi, deleteByMessageIdApi } from '@/api/message'
import { errorMessage, successMessage } from '@/utils/message'

// 留言框中的新留言
const newMessage = ref('')
// 所有留言
const messages = ref([])
// 用户信息
const userStore = useUserStore()
// 新增：加载状态
const loading = ref(false)

const listAllMessage = async () => {
  const result = await listAllMessageApi()
  if (result.code == 200) {
    messages.value = result.data
  }
}

// 发布留言
const addMessage = async () => {
  try {
    loading.value = true
    if (newMessage.value.trim() !== '') {
      const result = await publishMessageApi(newMessage.value)
      if (result.code == 200) {
        successMessage('留言发布成功')
        newMessage.value = ''
      }
      else {
        errorMessage(result.msg || '留言发布失败')
      }
      await listAllMessage()
    }
  }
  finally {
    loading.value = false
  }
}

// 删除留言
const deleteMessage = async (id) => {
  // 掉转了选择按钮的文本，让“否”跟明显，防止用户误操作删除了文章。
  ElMessageBox.confirm(
    '是否删除该留言？',
    '删除',
    {
      distinguishCancelAndClose: true,
      confirmButtonText: '是',
      cancelButtonText: '否',
      type: 'error',
    }
  ).then(async () => {
    // 选择了“是”，执行删除操作
    await deleteByMessageIdApi(id)
    successMessage("留言删除成功")
    await listAllMessage()
  }).catch()
}

listAllMessage()
</script>

<template>
  <div class="message-board">
    <h1>留言板</h1>

    <div class="input-area">
      <div class="input-container">
        <textarea v-model="newMessage" placeholder="请输入留言内容..." rows="4"></textarea>
        <el-button type="primary" :disabled="!newMessage.trim()" :loading="loading" class="submit-btn"
          @click="addMessage">
          提交留言
        </el-button>
      </div>
    </div>

    <div class=" message-list">
      <div v-for="msg in messages" :key="msg.id" class="message-card">
        <div class="message-content">
          {{ msg.content }}
        </div>
        <div class="message-footer">
          <span class="timestamp">{{ msg.publishTime }}</span>
          <button v-if="userStore.isAdmin()" @click="deleteMessage(msg.id)" class="delete-btn">删除</button>
        </div>
      </div>
    </div>
    <el-backtop :right="40" :bottom="40" :visibility-height="200">
      <div class="backtop-style">
        <el-icon>
          <ArrowUp />
        </el-icon>
      </div>
    </el-backtop>
  </div>
</template>

<style scoped>
.message-board {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

h1 {
  text-align: center;
  color: #2c3e50;
}

.input-area {
  margin-bottom: 20px;
}

.input-container {
  position: relative;
  /* 新增：使用 flex 布局 */
  display: flex;
  flex-direction: column;
}

textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
  font-family: inherit;
  box-sizing: border-box;
  /* 增加底部间距，让按钮和输入框分开一点 */
  margin-bottom: 10px;
}

.submit-btn {
  position: static;
  margin-left: auto;
  border: none;
  border-radius: 4px;
  padding: 6px 20px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s, opacity 0.2s;
}

.submit-btn:disabled {
  background-color: #ccc;
}

.message-list {
  margin-top: 20px;
}

.message-card {
  background-color: #f8f9fa;
  border: 1px solid #eee;
  border-radius: 6px;
  padding: 15px;
  margin-bottom: 10px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.message-content {
  margin-bottom: 10px;
  line-height: 1.5;
  word-wrap: break-word;
  white-space: pre-wrap;
}

.message-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timestamp {
  color: #7f8c8d;
  font-size: 0.85rem;
}

.delete-btn {
  padding: 5px 10px;
  background-color: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.delete-btn:hover {
  background-color: #c0392b;
}

/* 返回顶部组件样式 */
:deep(.el-backtop) {
  background: transparent !important;
  box-shadow: none !important;
  transition: transform 0.22s ease, opacity 0.22s ease;
}
:deep(.el-backtop .backtop-style) {
  width: 44px;
  height: 44px;
  background-color: #ffffff;
  box-shadow: 0 6px 16px rgba(16, 24, 40, 0.08);
  border-radius: 50%;
  color: var(--el-color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}
/* hover 轻微上浮 */
:deep(.el-backtop:hover .backtop-style) {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 10px 22px rgba(16, 24, 40, 0.12);
}

</style>

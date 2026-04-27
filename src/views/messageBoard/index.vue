<script setup>
import { ref, computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { publishMessageApi, listAllMessageApi, deleteByMessageIdApi } from '@/api/message'
import { successMessage } from '@/utils/message'

// 留言框中的新留言
const newMessage = ref('')
// 所有留言
const messages = ref([])
// 用户信息
const userStore = useUserStore()

const listAllMessage = async () => {
  const result = await listAllMessageApi()
  if (result.code == 200) {
    messages.value = result.data
  }
}

// 发布留言
const addMessage = async () => {
  if (newMessage.value.trim() !== '') {
    await publishMessageApi(newMessage.value)
    await listAllMessage()
    newMessage.value = ''
    successMessage("留言发布成功")
  }
}

// 删除留言
const deleteMessage = async (id) => {
  await deleteByMessageIdApi(id)
  await listAllMessage()
}

// 计算属性判断输入框是否为空
const isSubmitDisabled = computed(() => {
  return newMessage.value.trim() === ''
})

listAllMessage()
</script>

<template>
  <div class="message-board">
    <h1>留言板</h1>

    <div class="input-area">
      <div class="input-container">
        <textarea v-model="newMessage" placeholder="请输入留言内容..." rows="4"></textarea>
        <button @click="addMessage" class="submit-btn" :disabled="isSubmitDisabled">
          提交留言
        </button>
      </div>
    </div>

    <div class="message-list">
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
}

textarea {
  width: 100%;
  padding: 10px;
  padding-bottom: 40px;
  /* 为按钮留出空间 */
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
  font-family: inherit;
  box-sizing: border-box;
}

.submit-btn {
  position: absolute;
  bottom: 10px;
  right: 10px;
  padding: 8px 15px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
  opacity: 0.7;
  cursor: not-allowed;
}

.submit-btn:not(:disabled) {
  opacity: 1;
  cursor: pointer;
}

.submit-btn:not(:disabled):hover {
  background-color: #2980b9;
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
</style>

<script setup>
import { successMessage } from '@/utils/message';
import { useUserStore } from '@/stores/user'
import { loginGiteeApi } from '@/api/login'
import { useRoute } from 'vue-router';
import { ref } from 'vue'

// 用户信息
const userStore = useUserStore()
const route = useRoute();
const loading = ref(true)

try {
  const result = await loginGiteeApi(route.query.code)
  if (result.code === 200) {
    successMessage('登录成功！')
    // 将用户信息存储到 Pinia 中
    userStore.login(result.data)
  }
}
catch (error) {
  console.error('Gitee 登录失败:', error);
}
finally {
  loading.value = false
  history.go(-2)
}
</script>

<template>
  <div v-loading="loading" element-loading-text="正在登录中，请稍候..." class="loading-container">
  </div>
</template>

<style scoped>
.loading-container {
  width: 100vw;
  height: 100vh;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;

  /* 隐藏滚动条 */
  overflow: hidden;
  /* 隐藏所有滚动条 */
}

/* 针对 Webkit 内核浏览器（Chrome, Safari, Edge） */
.loading-container::-webkit-scrollbar {
  display: none;
}

/* 针对 Firefox */
.loading-container {
  scrollbar-width: none;
}

/* 针对 IE 和 Edge */
.loading-container {
  -ms-overflow-style: none;
}
</style>
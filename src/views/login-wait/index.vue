<template>
  <div v-loading="loading" element-loading-text="正在登录中，请稍候..." class="loading-container">
  </div>
</template>

<script setup>
import { successMessage } from '@/utils/message';
import { useUserStore } from '@/stores/user'
import { loginGiteeApi, loginGithubApi, loginQQApi } from '@/api/login'
import { useRoute } from 'vue-router';
import { REDIRECT_URL } from '@/utils/constants';
import { ref } from 'vue'

// 用户信息
const userStore = useUserStore()
const route = useRoute();
const loading = ref(true)

try {
  let result = null
  console.log(route)
  if (route.query.state === 'gitee') {
    result = await loginGiteeApi(route.query.code)
  }
  else if (route.query.state === 'github') {
    result = await loginGithubApi(route.query.code)
  }
  else if (route.query.state === 'qq') {
    result = await loginQQApi(route.query.code)
  }
  if (result && result.code === 200) {
    // 将用户信息存储到 Pinia 中
    userStore.login(result.data)
  }
}
catch (error) {
}
finally {
  loading.value = false
  // 登录成功后跳转到之前存储的路由，默认跳转到首页
  window.location.href = localStorage.getItem(REDIRECT_URL) || '/'
  localStorage.removeItem(REDIRECT_URL)
  successMessage('登录成功！')
}
</script>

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
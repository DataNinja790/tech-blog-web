<script setup>
import '@vueup/vue-quill/dist/vue-quill.snow.css';
import { Edit } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { ref } from 'vue'
const userStore = useUserStore() // 用户信息
</script>

<template>
  <div class="main-content">
    <div class="left-column">
      <h3>左侧栏</h3>
      <p>这里是左侧栏的内容...</p>
    </div>

    <div class="divider"></div>

    <div class="right-column">
      <h3>文章</h3>
      <p v-for="i in 50" :key="i">
        <el-card style="width: 480px" shadow="always">Always</el-card>
      </p>
    </div>
  </div>

  <div v-if="userStore.isAdmin()">
    <div class="fixed-button-container">
      <router-link to="/article/new">
        <el-button type="primary" :icon="Edit" circle class="enlarged-edit-button" />
      </router-link>
    </div>
  </div>

  <el-backtop :right="100" :bottom="100" />
</template>

<style scoped>
/* 外层容器 - 滚动区域 */
.container {
  height: 100vh;
  overflow: auto;
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏样式 */
.navbar {
  position: sticky;
  top: 0;
  background: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  border-bottom: 1px solid #ddd;
  z-index: 100;
}

.logo {
  font-weight: bold;
  font-size: 1.2em;
}

.nav-links span {
  margin: 0 10px;
  cursor: pointer;
}

.nav-links .active {
  border-bottom: 2px solid blue;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  margin-left: 10px;
}

/* 主内容区样式 */
.main-content {
  display: flex;
  flex: 1;
  padding: 0 20px;
  margin-bottom: 60px;
  /* 为底部提示信息留出空间 */
  position: relative;
  /* 添加相对定位 */
}

.left-column {
  width: 20%;
  padding: 20px;
  border-radius: 4px;
}

.divider {
  width: 1px;
  background: #ddd;
  margin: 0 20px;
}

.right-column {
  flex: 1;
  padding: 20px;
  background: white;
  border-radius: 4px;
}

/* 放大后的按钮容器 */
.fixed-button-container {
  position: fixed;
  bottom: 20px;
  /* 距离底部40px */
  right: 20px;
  /* 距离右侧40px */
  z-index: 1000;
}

/* 真正放大4倍的按钮样式 */
.enlarged-edit-button {
  width: 64px !important;
  /* 64 * 2 */
  height: 64px !important;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

/* 直接控制图标元素（穿透 scoped 样式） */
.enlarged-edit-button :deep(svg),
.enlarged-edit-button :deep(.el-icon) {
  width: 23px !important;
  /* 图标宽度 */
  height: 23px !important;
  /* 图标高度 */

  /* 如果是字体图标，用 font-size */
  /* font-size: 112px !important; */
}

/* 悬停效果 */
.enlarged-edit-button:hover {
  transform: translateY(-15px) scale(1.05);
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.4);
}
</style>
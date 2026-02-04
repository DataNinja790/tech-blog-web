<script setup>
import { useUserStore } from '@/stores/user'
const userStore = useUserStore()
</script>

<template>
  <div class="common-layout">
    <el-container>
      <el-header>
        <!-- 左侧 Logo 或留空 -->
        <div class="logo">MyBlog</div>

        <!-- 居中菜单 -->
        <el-menu class="el-menu-demo custom-nav" :ellipsis="true" mode="horizontal" router>
          <el-menu-item index="/">首页</el-menu-item>
          <el-menu-item index="/blog">博客</el-menu-item>
          <el-menu-item index="/about">关于我</el-menu-item>
        </el-menu>

        <!-- 右侧用户信息区 -->
        <div class="user-info">
          <!-- 未登录时显示"登录"按钮，登录后显示头像和昵称 -->
          <template v-if="!userStore.isLogin">
            <span @click="$router.push('/login')" style="cursor: pointer; color: #409eff;">登录</span>
            <img class="user-avatar" :src="userStore.avatar" alt="头像">
          </template>
          <template v-else>
            <span class="user-name">{{ userStore.nickname }}</span>
            <img class="user-avatar" @click="$router.push('/profile')" :src="userStore.avatar" alt="头像">
          </template>
        </div>

      </el-header>
      <el-main>
        <router-view></router-view>
      </el-main>
    </el-container>
  </div>
</template>

<style scoped>
/* 左侧 Logo 样式 */
.logo {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  /* 如果不想显示文字，可以设为 width: 120px; 或留空 */
}

.custom-nav {
  margin-left: auto;
  /* 推到右侧 */
  width: auto;
  min-width: 300px;
  /* 确保不折叠 */
  max-width: 400px;
  /* 防止太宽 */
  /* 可选：加一点右边距，避免贴着浏览器边缘 */
  margin-right: 300px;
}

/* 整个导航栏容器 */
.el-header {
  background-color: #ffffff;
  border-bottom: 1px solid #f0f0f0;
  padding: 0 40px;
  /* 左右留白，避免贴边 */
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* 导航居右，右侧留位置放头像昵称 */
}

/* 导航菜单容器 */
.el-menu {
  border: none;
  /* 去掉默认边框 */
  background: transparent;
  flex: 1;
  max-width: 480px;
}

/* 导航菜单项 */
.el-menu-item {
  font-size: 16px;
  color: #333;
  margin: 0 15px;
  /* 增加菜单项间距 */
  transition: color 0.3s;
}

/* 激活状态的菜单项 */
.el-menu-item.is-active {
  color: #409eff;
  /* 用Element Plus主题色 */
  font-weight: 500;
}

/* 鼠标悬停效果 */
.el-menu-item:hover {
  color: #66b1ff;
}

/* 右侧用户信息容器（预留位置） */
.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 头像样式 */
.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #e5e7eb;
}

/* 昵称文字 */
.user-name {
  font-size: 14px;
  color: #666;
}

/* 关键修改：移除默认激活边框 */
.el-menu-item {
  position: relative;
  padding: 0 15px;
  height: 60px;
  line-height: 60px;
  font-size: 16px;
  margin: 0;
}

/* 添加自定义下划线 */
.el-menu-item::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 3px;
  background: #409eff;
  transition: all 0.3s;
}

/* 激活状态：显示下划线 */
.el-menu-item.is-active::after {
  width: 50px;
}

/* 鼠标悬停效果 */
.el-menu-item:hover::after {
  width: 50px;
}

/* 移除默认激活边框 */
.el-menu-item.is-active {
  background: none !important;
  border-bottom: none !important;
  color: #409eff;
}
</style>
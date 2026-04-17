<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { openLoginDialog } from '@/stores/login'
import { useRouter } from 'vue-router'

const router = useRouter()
const userStore = useUserStore()

// 1. 定义所有菜单数据
const allMenus = [
  { title: '首页', index: '/' },
  { title: '博客', index: '/blog' },
  { title: '关于我', index: '/about' },
  { title: '草稿箱', index: '/blog/drafts' },
]

// 2. 过滤可见菜单（处理登录权限等）
const visibleMenus = computed(() => {
  return allMenus.filter(menu => {
    if (menu.index === '/blog/drafts') {
      return userStore.isAdmin()
    }
    return true
  })
})

// 3. 核心逻辑：前3个直接显示
const mainMenus = computed(() => visibleMenus.value.slice(0, 3))

// 4. 核心逻辑：第4个及以后放入“更多”
const moreMenus = computed(() => visibleMenus.value.slice(3))
</script>

<template>
  <div class="common-layout">
    <el-container>
      <el-header>
        <!-- 左侧 Logo -->
        <div class="logo">MyBlog</div>

        <!-- 中间菜单区域 -->
        <nav class="nav-center">
          <el-menu class="custom-menu" mode="horizontal" router :default-active="$route.path" :ellipsis="false"
            background-color="transparent">

            <!-- 【渲染前3个菜单】 -->
            <el-menu-item v-for="item in mainMenus" :key="item.index" :index="item.index">
              {{ item.title }}
            </el-menu-item>

            <!-- 【如果有剩余菜单，显示“更多”】 -->
            <el-dropdown v-if="moreMenus.length > 0" trigger="hover" placement="bottom-end">
              <div class="more-trigger">
                <span>...</span>
              </div>
              <template #dropdown>
                <el-dropdown-menu class="custom-dropdown-menu">
                  <el-dropdown-item v-for="item in moreMenus" :key="item.index" :index="item.index"
                    @click="router.push(item.index)">
                    {{ item.title }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </el-menu>
        </nav>

        <!-- 右侧用户信息 -->
        <div class="user-info">
          <template v-if="!userStore.isLogin()">
            <span @click="openLoginDialog" class="login-link">登录</span>
          </template>
          <template v-else>
            <span class="user-name">{{ userStore.nickname }}</span>
            <img class="user-avatar" @click="router.push('/profile')" :src="userStore.avatar" alt="头像" />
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
/* --- 基础布局 --- */
.common-layout {
  height: 100vh;
  background-color: #f5f7fa;
}

.el-header {
  background-color: #ffffff;
  border-bottom: 1px solid #e4e7ed;
  padding: 0 30px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  position: relative;
  z-index: 100;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

/* --- 左侧 Logo --- */
.logo {
  justify-self: start;
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

/* --- 中间菜单容器 --- */
.nav-center {
  justify-self: center;
  z-index: 101;
}

/* --- 菜单基础样式 --- */
.custom-menu {
  border-bottom: none !important;
  background-color: transparent !important;
}

/* --- 核心样式修复：去除默认长下划线 --- */

/* 1. 强制移除 Element Plus 默认的底部边框 (长下划线) */
:deep(.el-menu-item.is-active) {
  border-bottom: none !important;
}

/* 2. 强制移除悬停和激活时的背景色 */
:deep(.el-menu-item.is-active),
:deep(.el-menu-item:hover) {
  background-color: transparent !important;
}

/* 3. 激活状态文字变蓝 */
:deep(.el-menu-item.is-active) {
  color: #409eff !important;
}

/* 4. 自定义居中短下划线 (通过伪元素实现) */
:deep(.el-menu-item)::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 3px;
  background: #409eff;
  transition: width 0.3s ease;
  border-radius: 2px;
}

/* 5. 激活或悬停时，自定义短下划线展开 */
:deep(.el-menu-item.is-active)::after,
:deep(.el-menu-item:hover)::after {
  width: 30px;
}

/* --- “更多”按钮样式 --- */
.more-trigger {
  cursor: pointer;
  height: 60px;
  line-height: 60px;
  padding: 0 20px;
  color: #333;
  font-size: 15px;
  display: flex;
  align-items: center;
  position: relative;
}

.more-trigger:hover {
  color: #409eff;
}

.more-trigger:hover::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 30px;
  height: 3px;
  background: #409eff;
  transition: width 0.3s;
}

/* --- 下拉菜单样式 --- */
:deep(.custom-dropdown-menu) {
  padding: 10px 0;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  min-width: 120px;
}

:deep(.custom-dropdown-menu .el-dropdown-menu__item) {
  font-size: 14px;
  height: 40px;
  line-height: 40px;
  padding: 0 20px;
  position: relative;
}

/* 下拉菜单项悬停：去背景 + 蓝色文字 + 短下划线 */
:deep(.custom-dropdown-menu .el-dropdown-menu__item:hover) {
  background-color: transparent !important;
  color: #409eff !important;
}

:deep(.custom-dropdown-menu .el-dropdown-menu__item:hover)::after {
  content: '';
  position: absolute;
  bottom: 5px;
  left: 50%;
  transform: translateX(-50%);
  width: 30px;
  height: 2px;
  background-color: #409eff;
}

/* --- 右侧用户信息 --- */
.user-info {
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 10px;
}

.login-link {
  cursor: pointer;
  color: #409eff;
  font-size: 14px;
  font-weight: 500;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  cursor: pointer;
  border: 1px solid #eee;
  transition: transform 0.2s;
}

.user-avatar:hover {
  transform: scale(1.1);
}

.user-name {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}
</style>

<!-- 全局背景修复：确保页面根元素使用一致的灰色背景，移除任何意外的白色空白区域 -->
<style>
html,
body,
#app {
  background-color: #f5f7fa !important;
}
</style>
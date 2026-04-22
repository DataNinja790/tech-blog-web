<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'
import { openLoginDialog } from '@/stores/login'
import { useRouter } from 'vue-router'
import { successMessage, errorMessage } from '@/utils/message'

const router = useRouter()
const userStore = useUserStore()

// 定义所有菜单数据
const allMenus = [
  { title: '首页', index: '/' },
  { title: '博客', index: '/blog' },
  { title: '留言', index: '/messageBoard' },
  { title: '草稿箱', index: '/blog/drafts' },
]

// 过滤可见菜单（处理登录权限等）
const visibleMenus = computed(() => {
  return allMenus.filter(menu => {
    if (menu.index === '/blog/drafts') {
      return userStore.isAdmin()
    }
    return true
  })
})

// 前3个直接显示
const mainMenus = computed(() => visibleMenus.value.slice(0, 3))

// 第4个及以后放入“更多”
const moreMenus = computed(() => visibleMenus.value.slice(3))

// 退出登录方法
const logout = async () => {
  await userStore.logout()
  successMessage("退出登录成功")
}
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

            <!-- 渲染前3个菜单 -->
            <el-menu-item v-for="item in mainMenus" :key="item.index" :index="item.index">
              {{ item.title }}
            </el-menu-item>

            <!-- 如果有剩余菜单，显示“更多” -->
            <el-dropdown v-if="moreMenus.length > 0" trigger="hover" placement="bottom-end">
              <div class="more-trigger">
                <span>...</span>
              </div>
              <template #dropdown>
                <el-dropdown-menu class="custom-dropdown-menu">
                  <el-dropdown-item v-for="item in moreMenus" :key="item.index" :index="item.index"
                    :class="{ 'is-active': $route.path === item.index }" @click="router.push(item.index)">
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
            <!-- 头像下拉框 -->
            <el-dropdown trigger="hover" placement="bottom-end">
              <div class="user-trigger">
                <span class="user-name">{{ userStore.nickname }}</span>
                <img class="user-avatar" :src="userStore.avatar" alt="头像" />
              </div>

              <template #dropdown>
                <el-dropdown-menu class="custom-dropdown-menu">
                  <el-dropdown-item :class="{ 'is-active': $route.path === '/profile' }"
                    @click="router.push('/profile')">
                    <i class="el-icon-user"></i> 个人中心
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="logout" class="logout-item"
                    :class="{ 'is-active': $route.path === '/logout' }">
                    <i class="el-icon-switch-button"></i> 退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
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

.el-main {
  background-color: #f5f7fa;
  /* 确保与 el-header 相同 */
  padding: 20px;
  /* 适当增加内边距 */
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
:deep(.el-menu-item.is-active) {
  border-bottom: none !important;
}

:deep(.el-menu-item.is-active),
:deep(.el-menu-item:hover) {
  background-color: transparent !important;
}

:deep(.el-menu-item.is-active) {
  color: #409eff !important;
}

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

/* --- 用户触发器样式 --- */
.user-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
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
  background-color: transparent !important;
  color: #333 !important;
}

/* 悬停状态：无背景色，文字变蓝 */
:deep(.custom-dropdown-menu .el-dropdown-menu__item:hover) {
  background-color: transparent !important;
  color: #409eff !important;
}

/* 激活状态：无背景色，文字变蓝 */
:deep(.custom-dropdown-menu .el-dropdown-menu__item.is-active) {
  background-color: transparent !important;
  color: #409eff !important;
}

/* 悬停和激活状态的下划线效果 */
:deep(.custom-dropdown-menu .el-dropdown-menu__item:hover)::after,
:deep(.custom-dropdown-menu .el-dropdown-menu__item.is-active)::after {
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
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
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

/* 下拉菜单项悬停效果 */
:deep(.custom-dropdown-menu .el-dropdown-menu__item i) {
  margin-right: 8px;
  color: #909399;
}

/* 退出登录项特殊样式 */
.logout-item {
  color: #f56c6c !important;
}

.logout-item:hover {
  color: #f56c6c !important;
  background-color: #fdf6ec !important;
}

:deep(.logout-item i) {
  color: #f56c6c !important;
}

/* 全局移除所有元素的默认聚焦轮廓 */
*:focus {
  outline: none !important;
  box-shadow: none !important;
}
</style>

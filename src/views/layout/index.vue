<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import { useUserStore } from '@/stores/user'
import { openLoginDialog } from '@/stores/login'
import { useRouter } from 'vue-router'
import { errorMessage, successMessage } from '@/utils/message'
import { updateAdminPasswordApi } from '@/api/login'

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

// 修改密码弹窗
const passwordDialogVisible = ref(false)
// 表单引用（用于手动触发校验）
const passwordFormRef = ref(null)
// 提交中状态
const passwordSaving = ref(false)
// 修改密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
})
// 校验规则
const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' },
  ],
}

// 打开修改密码弹窗，清空上次输入
const openPasswordDialog = () => {
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordDialogVisible.value = true
  // 等弹窗渲染完成后清除校验提示
  nextTick(() => passwordFormRef.value?.clearValidate())
}

// 提交修改密码
const submitPassword = async () => {
  if (passwordSaving.value) return
  try {
    await passwordFormRef.value.validate()
  } catch {
    // 校验未通过，直接返回
    return
  }
  passwordSaving.value = true
  try {
    const result = await updateAdminPasswordApi({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword,
    })
    if (result.code === 200) {
      successMessage('密码修改成功')
      passwordDialogVisible.value = false
    } else {
      errorMessage(result.msg || '密码修改失败')
    }
  } finally {
    passwordSaving.value = false
  }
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
                <span>☰</span>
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
                    <el-icon>
                      <User />
                    </el-icon> 个人中心
                  </el-dropdown-item>
                  <el-dropdown-item v-if="userStore.isAdmin()" @click="openPasswordDialog">
                    <el-icon>
                      <Lock />
                    </el-icon> 修改密码
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="logout" class="logout-item"
                    :class="{ 'is-active': $route.path === '/logout' }">
                    <el-icon>
                      <SwitchButton />
                    </el-icon> 退出登录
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
      <div class="footer-wrapper">
        <el-divider />
        <footer class="footer-info">
          ICP备案号：
          <a href="https://beian.miit.gov.cn/" target="_blank">
            粤ICP备2026072960号
          </a>
        </footer>
      </div>
    </el-container>

    <!-- 修改密码弹窗 -->
    <el-dialog v-model="passwordDialogVisible" title="修改密码" width="min(400px, 92vw)" append-to-body
      :close-on-click-modal="false" align-center>
      <div @keyup.enter="submitPassword">
        <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-width="72px">
          <el-form-item label="原密码" prop="oldPassword">
            <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
          </el-form-item>
          <el-form-item label="新密码" prop="newPassword">
            <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="passwordDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="passwordSaving" @click="submitPassword">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<!-- 局部的作用域样式，处理布局和静态元素 -->
<style scoped>
/* 调整分割线长度 */
.el-divider {
  margin: 10px auto !important;
  /* 使用 auto 实现水平居中 */
  width: 70%;
}

.el-main {
  background-color: #f5f7fa;
  padding: 20px;
}

/* 底部容器背景色与页面一致 */
.footer-wrapper {
  background-color: #f5f7fa;
  padding-bottom: 20px;
}

/* 确保 footer 内容居中且无多余白色块 */
.footer-info {
  background-color: #f5f7fa;
  text-align: center;
  font-size: 13px;
  color: #909399;
}

.footer-info a {
  text-decoration: none;
  color: #909399;
}

.footer-info a:hover {
  color: #409eff;
  /* 鼠标悬停变为蓝色 */
  text-decoration: underline;
  /* 加上下划线增加交互提示 */
}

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

/* --- 核心样式修复：顶部导航的下划线特效（保留不变） --- */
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
  background-color: transparent !important;
}

.more-trigger:hover {
  color: #409eff !important;
  background-color: transparent !important;
}

/* --- 用户触发器样式 --- */
.user-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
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

/* 全局移除所有元素的默认聚焦轮廓 */
*:focus {
  outline: none !important;
  box-shadow: none !important;
}

/* ================= 移动端适配样式 (<= 768px) ================= */
@media (max-width: 768px) {
  .el-header {
    padding: 0 12px;
    /* 减小页头左右边距，充分利用屏幕宽度 */
    display: flex;
    /* 切为 flex 弹性布局 */
    justify-content: space-between;
    align-items: center;
  }

  .logo {
    font-size: 16px;
    /* 略微缩小 Logo */
    white-space: nowrap;
  }

  .nav-center {
    flex: 1;
    display: flex;
    justify-content: center;
  }

  /* 缩小菜单项间距与字号 */
  :deep(.el-menu-item) {
    padding: 0 8px !important;
    font-size: 13px !important;
  }

  :deep(.el-menu-item.is-active)::after,
  :deep(.el-menu-item:hover)::after {
    width: 20px;
    /* 移动端下划线同步变短 */
  }

  .more-trigger {
    padding: 0 8px !important;
    font-size: 13px;
  }

  /* 隐藏用户名仅保留头像，大幅节省空间 */
  .user-name {
    display: none;
  }

  .user-avatar {
    width: 32px;
    height: 32px;
  }

  .el-main {
    padding: 10px;
    /* 缩小页面主体边距 */
  }

  .el-divider {
    width: 90% !important;
    /* 移动端分割线宽度增加 */
  }
}
</style>

<!-- 全局样式：因为 Element Plus 的 dropdown 会挂载到 body 上，所以必须脱离 scoped -->
<style>
/* --- 彻底清除 Element Plus 生成的最外层浮层 (popper) 的外框、阴影与小三角箭头 --- */
.el-dropdown__popper.el-popper {
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
}

.el-dropdown__popper.el-popper .el-popper__arrow {
  display: none !important;
}

/* --- 下拉菜单容器样式（精简单层外观） --- */
.custom-dropdown-menu {
  padding: 4px 0 !important;
  border: 1px solid #e4e7ed !important;
  border-radius: 6px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important;
  background-color: #ffffff !important;
  min-width: 85px !important;
}

/* --- 下拉菜单项基础样式 --- */
.custom-dropdown-menu .el-dropdown-menu__item {
  font-size: 13px !important;
  height: 32px !important;
  line-height: 32px !important;
  padding: 0 12px !important;
  position: relative;
  background-color: transparent !important;
  color: #333 !important;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* --- 彻底清除原版浅蓝色背景 --- */
.custom-dropdown-menu .el-dropdown-menu__item:hover,
.custom-dropdown-menu .el-dropdown-menu__item:focus,
.custom-dropdown-menu .el-dropdown-menu__item.is-active {
  background-color: transparent !important;
  color: #409eff !important;
}

/* 图标样式 */
.custom-dropdown-menu .el-dropdown-menu__item i {
  margin-right: 4px;
  font-size: 14px;
  color: #909399;
}

/* --- 退出登录项样式（无背景色） --- */
.custom-dropdown-menu .logout-item {
  color: #f56c6c !important;
}

.custom-dropdown-menu .logout-item:hover,
.custom-dropdown-menu .logout-item:focus {
  color: #f56c6c !important;
  background-color: transparent !important;
}

.custom-dropdown-menu .logout-item i {
  color: #f56c6c !important;
}
</style>
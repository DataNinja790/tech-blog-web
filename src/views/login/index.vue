<script setup>
import { computed } from 'vue';
import { useLoginStore } from '@/stores/login.js';
import { toGiteeLoginApi, toGithubLoginApi } from '@/api/login';
import { useRoute } from 'vue-router';
import { REDIRECT_URL } from '@/utils/constants';

const store = useLoginStore();

const route = useRoute();

// 核心技巧：使用计算属性双向绑定
// get: 读取 store 中的状态
// set: 修改 store 中的状态，从而触发弹窗关闭
const visible = computed({
  get: () => store.isLoginVisible,
  set: (val) => store.setLoginVisible(val)
});

// 前往Gitee登录
const toGiteeLogin = async () => {
  try {
    const result = await toGiteeLoginApi();
    // 存储当前路由，用于登录成功后跳转
    localStorage.setItem(REDIRECT_URL, route.fullPath);
    window.location.href = result.data; // 跳转到 Gitee 授权页面
    // 这里可以添加一些提示，比如“正在跳转到 Gitee 授权页面...”
  } catch (error) {
    // 可以添加错误提示给用户
  }
};

// 前往Github登录
const toGithubLogin = async () => {
  try {
    const result = await toGithubLoginApi();
    // 存储当前路由，用于登录成功后跳转
    localStorage.setItem(REDIRECT_URL, route.fullPath);
    window.location.href = result.data; // 跳转到 Github 授权页面
    // 这里可以添加一些提示，比如“正在跳转到 Github 授权页面...”
  } catch (error) {
    // 可以添加错误提示给用户
  }
};
</script>

<template>
  <el-dialog v-model="visible" title="第三方登录" width="400px" :close-on-click-modal="false" append-to-body
    destroy-on-close>
    <div class="login-content">
      <p class="login-tip">欢迎回来！请选择以下方式登录：</p>
      <div class="login-icons">

        <!-- QQ -->
        <!-- 关键修改：移除了 width/height 属性，改用 class 控制大小，移除了 fill 属性以便用 CSS 控制颜色 -->
        <svg class="icon svg-icon qq" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M666.122449 909.061224c-10.44898 0-21.420408-1.044898-31.869388-2.612244-39.183673-4.702041-74.710204-23.510204-100.832653-53.289796-13.583673 5.22449-28.212245 5.22449-41.795918 0-21.420408 28.212245-61.64898 48.065306-108.669388 53.289796-66.35102 7.314286-138.44898-11.493878-144.718367-55.379592-5.22449-34.481633 37.093878-61.126531 81.502041-75.755102-25.6-28.212245-43.363265-63.738776-51.2-101.355102l-0.522449 0.522449c-25.077551 31.346939-41.795918 50.155102-61.126531 50.155102-2.089796 0-4.179592-0.522449-6.269388-1.044898-7.314286-2.612245-13.061224-8.881633-17.240816-18.808164-16.195918-34.481633-9.404082-100.310204 15.15102-150.465306 0 0 0-0.522449 0.522449-0.522449 12.538776-22.465306 27.689796-43.363265 45.453061-62.171428-6.269388-11.493878-10.44898-24.032653-12.016326-37.093878v-3.134694c0.522449-19.330612 10.44898-37.093878 26.644898-47.542857-10.971429-73.142857 9.926531-147.330612 58.514286-203.232653 49.110204-56.946939 120.163265-88.816327 194.873469-86.204081h4.702041c65.306122 0 129.567347 26.122449 177.110204 72.097959 49.110204 47.542857 76.8 112.326531 77.844898 180.767347v7.314285c0.522449 9.926531 0 19.330612-1.044898 29.257143 14.106122 8.881633 21.420408 20.37551 21.420408 48.065306 0 13.583673-1.044898 27.689796-9.926531 36.04898 13.061224 17.763265 28.734694 42.840816 41.27347 62.693877l2.612245 4.179592c20.37551 32.391837 23.510204 74.187755 22.987755 96.130613 0 17.240816-2.089796 58.514286-18.285714 70.530612-3.657143 2.612245-7.314286 3.657143-12.016327 3.657143h-4.179592c-26.122449 0-41.273469-23.510204-57.991837-48.587755l-1.567347-2.089796c-8.881633 36.571429-26.122449 71.053061-50.677551 99.265306 27.167347 9.404082 83.069388 31.346939 75.755103 73.142857-5.746939 35.526531-55.902041 62.171429-114.416327 62.171428z m-388.702041-63.738775z m250.253061-11.493878z m276.375511-140.016326z m-47.020409-235.102041z" />
        </svg>

        <!-- gitee -->
        <div class="icon svg-icon gitee" @click="toGiteeLogin">
          <svg viewBox="0 0 1024 1024">
            <path
              d="M512 1024C229.2224 1024 0 794.7776 0 512S229.2224 0 512 0s512 229.2224 512 512-229.2224 512-512 512z m259.1488-568.8832H480.4096a25.2928 25.2928 0 0 0-25.2928 25.2928l-0.0256 63.2064c0 13.952 11.3152 25.2928 25.2672 25.2928h177.024c13.9776 0 25.2928 11.3152 25.2928 25.2672v12.6464a75.8528 75.8528 0 0 1-75.8528 75.8528H366.592a25.2928 25.2928 0 0 1-25.2672-25.2928v-240.1792a75.8528 75.8528 0 0 1 75.8272-75.8528h353.9456a25.2928 25.2928 0 0 0 25.2672-25.2928l0.0768-63.2064a25.2928 25.2928 0 0 0-25.2672-25.2928H417.152a189.6192 189.6192 0 0 0-189.6192 189.6448v353.9456c0 13.9776 11.3152 25.2928 25.2928 25.2928h372.9408a170.6496 170.6496 0 0 0 170.6496-170.6496v-145.408a25.2928 25.2928 0 0 0-25.2928-25.2672z" />
          </svg>
        </div>

        <!-- github -->
        <svg class="icon svg-icon github" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg"
          @click="toGithubLogin">
          <path
            d="M511.6 76.3C264.3 76.2 64 276.4 64 523.5 64 718.9 189.3 885 363.8 946c23.5 5.9 19.9-10.8 19.9-22.2v-77.5c-135.7 15.9-141.2-73.9-150.3-88.9C215 726 171.5 718 184.5 703c30.9-15.9 62.4 4 98.9 57.9 26.4 39.1 77.9 32.5 104 26 5.7-23.5 17.9-44.5 34.7-60.8-140.6-25.2-199.2-111-199.2-213 0-49.5 16.3-95 48.3-131.7-20.4-60.5 1.9-112.3 4.9-120 58.1-5.2 118.5 41.6 123.2 45.3 33-8.9 70.7-13.6 112.9-13.6 42.4 0 80.2 4.9 113.5 13.9 11.3-8.6 67.3-48.8 121.3-43.9 2.9 7.7 24.7 58.3 5.5 118 32.4 36.8 48.9 82.7 48.9 132.3 0 102.2-59 188.1-200 212.9 23.5 23.2 38.1 55.4 38.1 91v112.5c0.8 9 0 17.9 15 17.9 177.1-59.7 304.6-227 304.6-424.1 0-247.2-200.4-447.3-447.5-447.3z" />
        </svg>

      </div>
    </div>
  </el-dialog>
</template>

<style scoped>
.login-content {
  text-align: center;
  padding: 20px 0 10px;
}

.login-tip {
  color: #666;
  font-size: 14px;
  margin-bottom: 24px;
  line-height: 1.6;
}

.login-icons {
  display: flex;
  justify-content: center;
  gap: 24px;
  /* 优化图标间距 */
  margin-top: 10px;
  flex-wrap: wrap;
  /* 小屏幕自动换行 */
}

/* 通用 SVG 样式 */
.svg-icon {
  width: 56px;
  /* 增大图标尺寸 */
  height: 56px;
  cursor: pointer;
  transition: all 0.35s cubic-bezier(0.25, 0.8, 0.25, 1);
  /* 更平滑的过渡效果 */
  border-radius: 16px;
  /* 增大圆角 */
  padding: 12px;
  /* 增加内边距 */
  box-sizing: border-box;
  filter: grayscale(0);
  /* 确保颜色正常显示 */
  transform: scale(1);
  /* 初始缩放 */
}

/* 悬停效果优化 */
.svg-icon:hover {
  transform: scale(1.12) translateY(-3px);
  /* 更自然的悬停效果 */
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
  /* 增强阴影效果 */
  filter: brightness(1.05);
  /* 轻微提亮 */
}

/* 品牌颜色优化 */
.qq {
  fill: #12B7F5;
  background: #E6F7FF;
}

.qq:hover {
  fill: #0A9CDB;
  background: linear-gradient(135deg, #BAE7FF 0%, #E6F7FF 100%);
  /* 渐变背景 */
}

.gitee {
  fill: #C71D23;
  background: #FFF1F0;
}

.gitee:hover {
  fill: #A7191F;
  background: linear-gradient(135deg, #FFCCC7 0%, #FFF1F0 100%);
}

.github {
  fill: #24292E;
  background: #F6F8FA;
}

.github:hover {
  fill: #1A1E23;
  background: linear-gradient(135deg, #EAECEF 0%, #F6F8FA 100%);
}

/* 添加加载动画效果 */
@keyframes float {

  0%,
  100% {
    transform: translateY(0) scale(1);
  }

  50% {
    transform: translateY(-5px) scale(1.03);
  }
}

.svg-icon:hover {
  animation: float 1.5s ease-in-out infinite;
  /* 悬停时添加浮动动画 */
}

/* 响应式调整 */
@media (max-width: 480px) {
  .login-icons {
    gap: 16px;
    /* 小屏幕减少间距 */
  }

  .svg-icon {
    width: 48px;
    height: 48px;
    padding: 10px;
  }
}
</style>

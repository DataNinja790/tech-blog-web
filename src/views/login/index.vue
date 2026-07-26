<script setup>
import { computed } from 'vue';
import { useLoginStore } from '@/stores/login.js';
import { toGiteeLoginApi, toGithubLoginApi, toQQLoginApi } from '@/api/login';
import { useRoute } from 'vue-router';
import { REDIRECT_URL } from '@/utils/constants';

const store = useLoginStore();
const route = useRoute();

// 双向绑定 Store 中的登录弹窗状态
const visible = computed({
  get: () => store.isLoginVisible,
  set: (val) => store.setLoginVisible(val)
});

// 前往 Gitee 登录
const toGiteeLogin = async () => {
  try {
    const result = await toGiteeLoginApi();
    localStorage.setItem(REDIRECT_URL, route.fullPath);
    window.location.href = result.data;
  } catch (error) {
    // 可在此添加错误提示
  }
};

// 前往 Github 登录
const toGithubLogin = async () => {
  try {
    const result = await toGithubLoginApi();
    localStorage.setItem(REDIRECT_URL, route.fullPath);
    window.location.href = result.data;
  } catch (error) {
    // 可在此添加错误提示
  }
};

// 前往 QQ 登录
const toQQLogin = async () => {
  try {
    const result = await toQQLoginApi();
    localStorage.setItem(REDIRECT_URL, route.fullPath);
    window.location.href = result.data;
  } catch (error) {
    // 可在此添加错误提示
  }
};
</script>

<template>
  <el-dialog v-model="visible" title="快捷登录" class="login-dialog" width="320px" :close-on-click-modal="false"
    append-to-body destroy-on-close align-center>
    <div class="login-container">
      <p class="login-tip">请选择以下方式快速登录</p>

      <!-- 快捷登录卡片列表 -->
      <div class="card-list">
        <!-- QQ 登录卡片 -->
        <div class="login-card qq-card" @click="toQQLogin">
          <div class="icon-wrapper">
            <svg class="svg-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M666.122449 909.061224c-10.44898 0-21.420408-1.044898-31.869388-2.612244-39.183673-4.702041-74.710204-23.510204-100.832653-53.289796-13.583673 5.22449-28.212245 5.22449-41.795918 0-21.420408 28.212245-61.64898 48.065306-108.669388 53.289796-66.35102 7.314286-138.44898-11.493878-144.718367-55.379592-5.22449-34.481633 37.093878-61.126531 81.502041-75.755102-25.6-28.212245-43.363265-63.738776-51.2-101.355102l-0.522449 0.522449c-25.077551 31.346939-41.795918 50.155102-61.126531 50.155102-2.089796 0-4.179592-0.522449-6.269388-1.044898-7.314286-2.612245-13.061224-8.881633-17.240816-18.808164-16.195918-34.481633-9.404082-100.310204 15.15102-150.465306 0 0 0-0.522449 0.522449-0.522449 12.538776-22.465306 27.689796-43.363265 45.453061-62.171428-6.269388-11.493878-10.44898-24.032653-12.016326-37.093878v-3.134694c0.522449-19.330612 10.44898-37.093878 26.644898-47.542857-10.971429-73.142857 9.926531-147.330612 58.514286-203.232653 49.110204-56.946939 120.163265-88.816327 194.873469-86.204081h4.702041c65.306122 0 129.567347 26.122449 177.110204 72.097959 49.110204 47.542857 76.8 112.326531 77.844898 180.767347v7.314285c0.522449 9.926531 0 19.330612-1.044898 29.257143 14.106122 8.881633 21.420408 20.37551 21.420408 48.065306 0 13.583673-1.044898 27.689796-9.926531 36.04898 13.061224 17.763265 28.734694 42.840816 41.27347 62.693877l2.612245 4.179592c20.37551 32.391837 23.510204 74.187755 22.987755 96.130613 0 17.240816-2.089796 58.514286-18.285714 70.530612-3.657143 2.612245-7.314286 3.657143-12.016327 3.657143h-4.179592c-26.122449 0-41.273469-23.510204-57.991837-48.587755l-1.567347-2.089796c-8.881633 36.571429-26.122449 71.053061-50.677551 99.265306 27.167347 9.404082 83.069388 31.346939 75.755103 73.142857-5.746939 35.526531-55.902041 62.171429-114.416327 62.171428z" />
            </svg>
          </div>
          <span class="card-text">QQ 登录</span>
        </div>

        <!-- Gitee 登录卡片 -->
        <div class="login-card gitee-card" @click="toGiteeLogin">
          <div class="icon-wrapper">
            <svg class="svg-icon" viewBox="0 0 1024 1024">
              <path
                d="M512 1024C229.2224 1024 0 794.7776 0 512S229.2224 0 512 0s512 229.2224 512 512-229.2224 512-512 512z m259.1488-568.8832H480.4096a25.2928 25.2928 0 0 0-25.2928 25.2928l-0.0256 63.2064c0 13.952 11.3152 25.2928 25.2672 25.2928h177.024c13.9776 0 25.2928 11.3152 25.2928 25.2672v12.6464a75.8528 75.8528 0 0 1-75.8528 75.8528H366.592a25.2928 25.2928 0 0 1-25.2672-25.2928v-240.1792a75.8528 75.8528 0 0 1 75.8272-75.8528h353.9456a25.2928 25.2928 0 0 0 25.2672-25.2928l0.0768-63.2064a25.2928 25.2928 0 0 0-25.2672-25.2928H417.152a189.6192 189.6192 0 0 0-189.6192 189.6448v353.9456c0 13.9776 11.3152 25.2928 25.2928 25.2928h372.9408a170.6496 170.6496 0 0 0 170.6496-170.6496v-145.408a25.2928 25.2928 0 0 0-25.2928-25.2672z" />
            </svg>
          </div>
          <span class="card-text">Gitee 登录</span>
        </div>

        <!-- GitHub 登录卡片 -->
        <div class="login-card github-card" @click="toGithubLogin">
          <div class="icon-wrapper">
            <svg class="svg-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M511.6 76.3C264.3 76.2 64 276.4 64 523.5 64 718.9 189.3 885 363.8 946c23.5 5.9 19.9-10.8 19.9-22.2v-77.5c-135.7 15.9-141.2-73.9-150.3-88.9C215 726 171.5 718 184.5 703c30.9-15.9 62.4 4 98.9 57.9 26.4 39.1 77.9 32.5 104 26 5.7-23.5 17.9-44.5 34.7-60.8-140.6-25.2-199.2-111-199.2-213 0-49.5 16.3-95 48.3-131.7-20.4-60.5 1.9-112.3 4.9-120 58.1-5.2 118.5 41.6 123.2 45.3 33-8.9 70.7-13.6 112.9-13.6 42.4 0 80.2 4.9 113.5 13.9 11.3-8.6 67.3-48.8 121.3-43.9 2.9 7.7 24.7 58.3 5.5 118 32.4 36.8 48.9 82.7 48.9 132.3 0 102.2-59 188.1-200 212.9 23.5 23.2 38.1 55.4 38.1 91v112.5c0.8 9 0 17.9 15 17.9 177.1-59.7 304.6-227 304.6-424.1 0-247.2-200.4-447.3-447.5-447.3z" />
            </svg>
          </div>
          <span class="card-text">GitHub 登录</span>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<style scoped>
/* ==================== 1. PC端 默认样式 (保持不变) ==================== */
:global(.login-dialog) {
  width: 320px !important;
  max-width: 90vw;
  border-radius: 16px !important;
  overflow: hidden;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.12) !important;
}

:global(.login-dialog .el-dialog__header) {
  padding: 16px 20px 6px;
  text-align: center;
  margin-right: 0 !important;
}

:global(.login-dialog .el-dialog__title) {
  font-size: 15px;
  font-weight: 600;
  color: #1d2129;
}

:global(.login-dialog .el-dialog__body) {
  padding: 6px 20px 16px;
}

.login-container {
  text-align: center;
}

.login-tip {
  color: #86909c;
  font-size: 12px;
  margin-bottom: 12px;
}

/* 卡片垂直列表 */
.card-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 单个登录卡片 - 电脑端 */
.login-card {
  display: flex;
  align-items: center;
  padding: 7px 14px;
  border-radius: 10px;
  border: 1px solid #e5e6eb;
  background-color: #ffffff;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.25, 0.8, 0.25, 1);
  user-select: none;
}

.login-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}

.login-card:active {
  transform: scale(0.98);
}

.icon-wrapper {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  margin-right: 10px;
  flex-shrink: 0;
}

.svg-icon {
  width: 18px;
  height: 18px;
}

.card-text {
  font-size: 13px;
  font-weight: 500;
  color: #1d2129;
}

/* --- 各品牌主题颜色 --- */
.qq-card:hover {
  border-color: #91d5ff;
  background-color: #f0f5ff;
}

.qq-card .icon-wrapper {
  background-color: #e6f7ff;
}

.qq-card .svg-icon {
  fill: #12b7f5;
}

.gitee-card:hover {
  border-color: #ffccc7;
  background-color: #fff2f0;
}

.gitee-card .icon-wrapper {
  background-color: #fff1f0;
}

.gitee-card .svg-icon {
  fill: #c71d23;
}

.github-card:hover {
  border-color: #d9d9d9;
  background-color: #f5f5f5;
}

.github-card .icon-wrapper {
  background-color: #f0f0f0;
}

.github-card .svg-icon {
  fill: #24292e;
}


/* ==================== 2. 移动端 适配 (仅调整此处) ==================== */
@media (max-width: 600px) {
  :global(.login-dialog) {
    width: 90% !important;
    max-width: 360px;
    border-radius: 16px !important;
  }

  :global(.login-dialog .el-dialog__header) {
    padding: 18px 16px 6px;
    /* 减小头部顶部 padding */
  }

  :global(.login-dialog .el-dialog__title) {
    font-size: 16px;
  }

  :global(.login-dialog .el-dialog__body) {
    padding: 8px 16px 20px;
    /* 减小弹窗底部 padding */
  }

  .login-tip {
    font-size: 13px;
    margin-bottom: 12px;
    /* 减小提示词下边距 */
  }

  .card-list {
    gap: 10px;
    /* 减小卡片之间的间距 (从 16px 缩减至 10px) */
  }

  /* 移动端卡片：大幅精简上下 padding */
  .login-card {
    padding: 10px 14px;
    /* 从 16px 16px 调小为 10px 14px */
    border-radius: 12px;
  }

  .icon-wrapper {
    width: 32px;
    /* 调小图标容器高度 */
    height: 32px;
    border-radius: 8px;
    margin-right: 10px;
  }

  .svg-icon {
    width: 20px;
    height: 20px;
  }

  .card-text {
    font-size: 14px;
    font-weight: 600;
    white-space: nowrap;
  }
}
</style>
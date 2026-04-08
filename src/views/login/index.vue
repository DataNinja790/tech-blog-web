<script setup>
import { computed } from 'vue';
import { useLoginStore } from '@/stores/login.js'; // 引入下面定义的 Store
import { ChatDotRound, Connection, Link } from '@element-plus/icons-vue';

const store = useLoginStore();

// 核心技巧：使用计算属性双向绑定
// get: 读取 store 中的状态
// set: 修改 store 中的状态，从而触发弹窗关闭
const visible = computed({
  get: () => store.isLoginVisible,
  set: (val) => store.setLoginVisible(val)
});

const handleClose = () => {
  store.setLoginVisible(false);
};

const handleLogin = () => {
  // 这里写登录逻辑
  console.log('执行登录...');
  // 登录成功后关闭
  store.setLoginVisible(false);
};
</script>

<template>
  <el-dialog v-model="visible" title="第三方登录" width="400px" :close-on-click-modal="false" append-to-body
    destroy-on-close>
    <div class="login-content">
      <p class="login-tip">欢迎回来！请选择以下方式登录：</p>
      <div class="login-icons">
        <!-- 这里放第三方图标 -->
        <el-icon :size="40" class="icon-item">
          <ChatDotRound />
        </el-icon>
        <el-icon :size="40" class="icon-item">
          <Connection />
        </el-icon>
        <el-icon :size="40" class="icon-item">
          <Link />
        </el-icon>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleLogin">登录</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.login-content {
  text-align: center;
  padding: 20px 0;
}

.login-icons {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 20px;
}

.icon-item {
  cursor: pointer;
  transition: transform 0.3s;
}

.icon-item:hover {
  transform: scale(1.2);
}
</style>

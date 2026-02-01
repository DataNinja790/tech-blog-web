<script setup>
import { loginAdminApi } from '@/api/loginAdmin'
import { LOGIN_TYPE } from '@/utils/constants'
import { reactive, ref } from 'vue'
import { ElForm, ElFormItem, ElInput, ElButton, ElText } from 'element-plus'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

// 1. 定义表单数据
const loginForm = reactive({
  nickname: '',
  password: '',
  loginType: LOGIN_TYPE.INNER
})

// 2. 定义校验规则（核心）
const rules = {
  nickname: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 10, message: '用户名长度在 2 到 10 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 10, message: '密码长度在 6 到 10 个字符', trigger: 'blur' }
  ]
}

// 3. 表单引用（用于手动触发校验）
const formRef = ref(null)

const successMessage = (msg) => {
  ElMessage({
    message: msg,
    type: 'success',
  })
}

const errorMessage = (msg) => {
  ElMessage.error(msg)
}

// 4. 登录方法
const userStore = useUserStore()
const loading = ref(false)
const login = async () => {
  // 先触发表单校验
  const valid = await formRef.value.validate()
  if (!valid) return

  try {
    const result = await loginAdminApi(loginForm)
    console.log(result);
    if (result.code === 200) {
      userStore.login(result.data);
      successMessage('登录成功')
      setTimeout(() => {
        // 登录成功后跳转
        location.href = '/'
      }, 500)
    }
    else {
      errorMessage(result.msg)
    }
  } catch (err) {
    errorMessage(err)
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-title">管理员登录</div>

      <div class="login-form-container">
        <el-form ref="formRef" :model="loginForm" :rules="rules" label-width="80px">
          <el-form-item label="用户名" prop="nickname">
            <el-input v-model="loginForm.nickname" placeholder="请输入用户名" />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" class="login-button" @click="login()" :loading="loading">登录</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 20px;
}

.login-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 40px 40px 30px;
  width: 100%;
  max-width: 420px;
  text-align: center;
}

.login-title {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 30px;
  color: #303133;
}

.login-form-container {
  text-align: left;
}

.login-button {
  width: 100%;
  padding: 12px 20px;
  font-size: 16px;
}
</style>

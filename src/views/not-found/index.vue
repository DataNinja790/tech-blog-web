<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

// 返回首页
const goHome = () => {
	router.replace('/')
}
</script>

<template>
	<div class="not-found">
		<el-empty description="这里空空如也，去其它地方看看吧">
			<el-button type="primary" @click="goHome">返回首页</el-button>
		</el-empty>
	</div>
</template>

<style scoped>
.not-found {
	min-height: 100vh;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: #f5f7fa;
	padding: 20px;
	box-sizing: border-box;
}
</style>

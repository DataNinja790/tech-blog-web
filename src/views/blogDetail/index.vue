<script setup>
import { getArticleApi } from '@/api/blog'
import { useRoute } from 'vue-router'
import { ref, onMounted } from 'vue'

const route = useRoute()
const articleId = route.params.id
const article = ref({})
const loading = ref(true)

// --- 新增：评论相关逻辑 ---
const commentContent = ref('') // 存储输入的评论内容

const submitComment = () => {
	// 二次确认（虽然按钮已禁用，但逻辑上保持严谨）
	if (!commentContent.value.trim()) return

	// 这里调用评论接口
	console.log('提交评论:', commentContent.value)
	alert('评论已提交（演示模式）')
	commentContent.value = '' // 清空输入框
}
// -----------------------

const getArticle = async () => {
	try {
		const res = await getArticleApi(articleId)
		article.value = res.data
		if (!article.value.id) article.value.id = articleId
	} catch (error) {
		console.error('获取文章失败', error)
	} finally {
		loading.value = false
	}
}

onMounted(() => {
	getArticle()
})
</script>

<template>
	<div class="page-container">
		<div v-if="loading" class="loading">加载中...</div>

		<article v-else class="article-content-container">
			<!-- 头部区域 -->
			<header class="article-header">
				<h1 class="title">{{ article.title }}</h1>
				<div class="meta-info">
					<span>发布于：{{ article.createTime || '未知时间' }}</span>
				</div>
				<!-- 标签区域 -->
				<div class="tags">
					<span class="tag">软件开发</span>
					<span class="tag">求职面试</span>
					<span class="tag">技术交流</span>
				</div>
			</header>

			<!-- 文章内容 -->
			<div class="article-content" v-html="article.content"></div>

			<!-- 底部互动栏 -->
			<div class="card-actions">
				<!-- 点赞 -->
				<div class="action-item">
					<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path
							d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3">
						</path>
					</svg>
					<span class="count">{{ article.likeCount || 0 }}</span>
				</div>

				<!-- 评论 -->
				<div class="action-item">
					<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
					</svg>
					<span class="count">{{ article.commentCount || 0 }}</span>
				</div>

				<!-- 收藏 -->
				<div class="action-item">
					<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<polygon
							points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2">
						</polygon>
					</svg>
					<span class="count">{{ article.collectCount || 0 }}</span>
				</div>
			</div>

			<!-- --- 新增：基础评论输入框 --- -->
			<div class="comment-section">
				<h3 class="comment-title">发表评论</h3>
				<div class="input-wrapper">
					<!-- 纯文本输入框 -->
					<textarea v-model="commentContent" class="comment-input" placeholder="请输入评论内容..."></textarea>

					<!-- 按钮：移到了外面 -->
					<button class="submit-btn" :disabled="!commentContent.trim()" @click="submitComment">
						发布
					</button>
				</div>
			</div>
			<!-- ----------------------- -->
		</article>
	</div>
</template>

<style scoped>
/* 页面背景 */
.page-container {
	min-height: 100vh;
	background-color: #f5f7fa;
	padding: 20px;
	display: flex;
	justify-content: center;
}

/* 文章内容容器 */
.article-content-container {
	width: 100%;
	max-width: 550px;
	padding: 0 10px;
}

/* 标题 */
.title {
	font-size: 24px;
	font-weight: 700;
	color: #1f2329;
	line-height: 1.4;
	margin-bottom: 8px;
}

/* 发布信息 */
.meta-info {
	color: #999;
	font-size: 12px;
	margin-bottom: 12px;
}

/* 标签区域 */
.tags {
	display: flex;
	gap: 6px;
	margin-bottom: 24px;
}

/* 标签样式 */
.tag {
	background-color: #e4e6e9;
	color: #5f6d7a;
	padding: 2px 8px;
	border-radius: 4px;
	font-size: 11px;
	font-weight: 500;
}

/* 文章内容 */
.article-content {
	font-size: 15px;
	color: #333;
	line-height: 1.7;
	margin-bottom: 20px;
}

/* 底部互动栏 */
.card-actions {
	margin-top: 10px;
	padding-top: 16px;
	border-top: 1px solid #e0e0e0;
	display: flex;
	gap: 24px;
	align-items: center;
}

.action-item {
	display: flex;
	align-items: center;
	gap: 4px;
	color: #888;
	font-size: 13px;
	cursor: pointer;
	transition: color 0.2s;
}

.icon {
	width: 16px;
	height: 16px;
	stroke: currentColor;
}

.action-item:hover {
	color: #409eff;
}

/* --- 新增：评论框样式 --- */
.comment-section {
	margin-top: 30px;
}

.comment-title {
	font-size: 14px;
	font-weight: 600;
	color: #333;
	margin-bottom: 10px;
}

/* 布局容器 */
.input-wrapper {
	display: flex;
	flex-direction: column;
	/* 垂直排列 */
	gap: 10px;
	/* 输入框和按钮之间的间距 */
}

.comment-input {
	width: 100%;
	background-color: #fff;
	border: 1px solid #dcdfe6;
	border-radius: 6px;
	padding: 12px;
	font-size: 14px;
	color: #333;
	line-height: 1.5;
	resize: vertical;
	outline: none;
	box-sizing: border-box;
	transition: border-color 0.2s;
	min-height: 100px;
	/* 设置最小高度，保证输入空间 */
}

.submit-btn {
	/* 移除绝对定位 */
	position: static;
	align-self: flex-end;
	/* 靠右对齐 */
	background-color: #67c23a;
	/* 绿色 */
	color: white;
	border: none;
	border-radius: 4px;
	padding: 6px 20px;
	/* 增加左右内边距，让按钮更饱满 */
	font-size: 14px;
	/* 稍微增大字体 */
	cursor: pointer;
	transition: background-color 0.2s, opacity 0.2s;
}

.submit-btn:hover {
	background-color: #85ce61;
}

/* 禁用状态样式 */
.submit-btn:disabled {
	background-color: #a8abb2;
	cursor: not-allowed;
	opacity: 0.7;
}

/* ----------------------- */

/* 深度选择器 */
.article-content :deep(p) {
	margin-bottom: 1em;
}

.article-content :deep(h2) {
	font-size: 18px;
	margin-top: 1.5em;
	margin-bottom: 0.5em;
	color: #1f2329;
}

.article-content :deep(img) {
	max-width: 100%;
	border-radius: 4px;
	margin: 10px 0;
}

.loading {
	color: #666;
	font-size: 14px;
}
</style>
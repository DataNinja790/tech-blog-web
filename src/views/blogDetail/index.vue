<script setup>
import { getArticleApi } from '@/api/blog'
import { useRoute } from 'vue-router'
import { ref, onMounted } from 'vue'
import { LIKE_TYPE, COLLECT_TYPE } from '@/utils/constants'
import { likeOrControllArticleApi } from '@/api/blog'
import { successMessage, errorMessage } from '@/utils/message'
import { submitCommentApi, getFatherCommentsApi } from '@/api/blog'
import { useUserStore } from '@/stores/user'

// 路由信息
const route = useRoute()

// 文章加载状态
const loading = ref(true)

// 文章详情
const article = ref({})

// 文章id，从路由参数获取
const articleId = route.params.id

// 用户信息
const userStore = useUserStore()

// 评论内容
const commentContent = ref('')

// 记录当前正在回复的评论ID，如果为null表示没有展开回复框
const activeReplyId = ref(null)

// 回复输入框的内容
const replyContent = ref('')

// 评论列表
// 有一下属性
// 父评论信息：fatherComment
// 子评论是否展开：childCommentsVisible（默认false）
// 子评论列表：每个子评论包含子评论信息和子评论的用户信息 childComments:[{childComment, childCommentUser}]
const commentList = ref([])

// 评论回复框的显示/隐藏
const toggleReplyBox = (id) => {
	if (activeReplyId.value === id) {
		// 如果点击同一个，收起回复框
		activeReplyId.value = null
	} else {
		// 否则展开，并重置输入内容
		activeReplyId.value = id
		replyContent.value = ''
	}
}

// 取消回复
const cancelReply = () => {
	activeReplyId.value = null
	replyContent.value = ''
}

// 获取父评论列表
const getFatherComments = async () => {
	// 更新评论列表
	const result = await getFatherCommentsApi(articleId)
	if (result.code == 200) {
		for (let i = 0; i < result.data.length; i++) {
			if (i < commentList.value.length) {
				commentList.value[i].fatherComment = result.data[i]
			}
			else {
				commentList.value.push(
					{
						fatherComment: result.data[i],
						childCommentsVisible: false,
						childComments: []
					}
				)
			}
		}
	}
	console.log("父评论列表：", commentList.value)
}

// 发布评论
const submitComment = async () => {
	if (!commentContent.value.trim()) return

	const newComment = {
		articleId: article.value.id,
		commentContent: commentContent.value,
	}
	const result = await submitCommentApi(newComment)
	if (result.code == 200) {
		successMessage("评论发布成功")
		// 刷新父评论列表
		await getFatherComments()
	} else {
		errorMessage(result.message || "评论发布失败")
	}
	commentContent.value = ''
}

// 回复评论
const submitReply = async (targetCommentId) => {
	if (!replyContent.value.trim()) return

	// 这里可以调用 API
	console.log(`回复评论 ${targetCommentId}:`, replyContent.value)
	alert(`回复成功：${replyContent.value}`)

	// 实际项目中这里会 push 到子评论列表，为了演示简单，只做重置
	cancelReply()
}

// 获取文章详情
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

// 点赞或收藏文章的方法，actionType为0表示点赞，1表示收藏
const likeOrControllArticle = async (articleId, actionType) => {
	const actionInfo = {
		articleId: articleId,
		actionType: actionType
	}
	const result = await likeOrControllArticleApi(actionInfo)
	if (result.code == 200) {
		successMessage("操作成功")
		// 刷新文章详情以更新点赞/收藏状态
		await getArticle()
	}
}

onMounted(() => {
	// 刷新父评论列表
	getFatherComments()
	// 获取文章详情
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
				<div class="action-item" @click.stop="likeOrControllArticle(article.id, LIKE_TYPE)">
					<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path
							d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3">
						</path>
					</svg>
					<span class="count">{{ article.likeCount || 0 }}</span>
				</div>
				<div class="action-item">
					<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
					</svg>
					<span class="count">{{ article.commentCount || 0 }}</span>
				</div>
				<div class="action-item" @click.stop="likeOrControllArticle(article.id, COLLECT_TYPE)">
					<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<polygon
							points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2">
						</polygon>
					</svg>
					<span class="count">{{ article.collectCount || 0 }}</span>
				</div>
			</div>

			<!-- 发表评论输入框 -->
			<div class="comment-section">
				<h3 class="comment-title">发表评论</h3>
				<div class="input-wrapper">
					<textarea v-model="commentContent" class="comment-input" placeholder="请输入评论内容..."></textarea>
					<button class="submit-btn" :disabled="!commentContent.trim()" @click="submitComment">
						发布
					</button>
				</div>
			</div>

			<!-- 评论列表区域 -->
			<div class="comment-list">
				<h3 class="comment-title">全部评论 ({{ commentList.length }})</h3>

				<div v-for="comment in commentList" :key="comment.id" class="comment-item">
					<!-- 用户头像 -->
					<img :src="comment.fatherComment.avatar" class="user-avatar" alt="avatar" />

					<!-- 评论内容主体 -->
					<div class="comment-body">
						<div class="user-info">
							<span class="username">{{ comment.fatherComment.username }}</span>
							<span class="time">{{ comment.fatherComment.publishTime }}</span>
						</div>
						<div class="comment-text">
							{{ comment.fatherComment.commentContent }}
						</div>

						<!-- 回复按钮 -->
						<div class="comment-actions">
							<span class="reply-trigger" @click="toggleReplyBox(comment.id)">回复</span>
						</div>

						<!-- 回复输入框 (仅当 activeReplyId 匹配时显示) -->
						<div v-if="activeReplyId === comment.id" class="reply-editor">
							<!-- 左侧：当前用户头像 -->
							<img :src="userStore.avatar" class="user-avatar" alt="my-avatar" />

							<!-- 右侧：输入框及按钮 -->
							<div class="reply-form">
								<textarea v-model="replyContent" class="reply-input" placeholder="输入你的回复..." rows="2"></textarea>
								<div class="reply-button-group">
									<button class="btn-cancel" @click="cancelReply">取消</button>
									<button class="btn-submit" :disabled="!replyContent.trim()" @click="submitReply(comment.id)">
										发布
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

		</article>
	</div>
</template>

<style scoped>
/* ... 之前的样式保持不变 ... */
.page-container {
	min-height: 100vh;
	background-color: #f5f7fa;
	padding: 20px;
	display: flex;
	justify-content: center;
}

.article-content-container {
	width: 100%;
	max-width: 550px;
	padding: 0 10px;
}

.title {
	font-size: 24px;
	font-weight: 700;
	color: #1f2329;
	line-height: 1.4;
	margin-bottom: 8px;
}

.meta-info {
	color: #999;
	font-size: 12px;
	margin-bottom: 12px;
}

.tags {
	display: flex;
	gap: 6px;
	margin-bottom: 24px;
}

.tag {
	background-color: #e4e6e9;
	color: #5f6d7a;
	padding: 2px 8px;
	border-radius: 4px;
	font-size: 11px;
	font-weight: 500;
}

.article-content {
	font-size: 15px;
	color: #333;
	line-height: 1.7;
	margin-bottom: 20px;
}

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

/* --- 评论输入框样式 --- */
.comment-section {
	margin-top: 30px;
	padding-bottom: 20px;
	border-bottom: 1px solid #eee;
}

.comment-title {
	font-size: 16px;
	font-weight: 600;
	color: #333;
	margin-bottom: 15px;
}

.input-wrapper {
	display: flex;
	flex-direction: column;
	gap: 10px;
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
}

.submit-btn {
	position: static;
	align-self: flex-end;
	background-color: #67c23a;
	color: white;
	border: none;
	border-radius: 4px;
	padding: 6px 20px;
	font-size: 14px;
	cursor: pointer;
	transition: background-color 0.2s, opacity 0.2s;
}

.submit-btn:hover {
	background-color: #85ce61;
}

.submit-btn:disabled {
	background-color: #a8abb2;
	cursor: not-allowed;
	opacity: 0.7;
}

/* --- 评论列表样式 --- */
.comment-list {
	margin-top: 30px;
}

.comment-item {
	display: flex;
	gap: 12px;
	padding: 16px 0;
	border-bottom: 1px solid #f0f0f0;
}

.user-avatar {
	width: 40px;
	height: 40px;
	border-radius: 50%;
	object-fit: cover;
	background-color: #f0f0f0;
}

.comment-body {
	flex: 1;
}

.user-info {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-bottom: 6px;
}

.username {
	font-size: 14px;
	font-weight: 600;
	color: #333;
}

.time {
	font-size: 12px;
	color: #999;
}

.comment-text {
	font-size: 14px;
	color: #444;
	line-height: 1.6;
	word-break: break-all;
}

/* --- 新增：回复功能样式 --- */
.comment-actions {
	margin-top: 8px;
}

.reply-trigger {
	font-size: 12px;
	color: #999;
	cursor: pointer;
}

.reply-trigger:hover {
	color: #409eff;
}

/* 回复编辑器容器 */
.reply-editor {
	display: flex;
	gap: 12px;
	margin-top: 12px;
	padding-top: 12px;
	border-top: 1px dashed #eee;
	/* 视觉分隔 */
	animation: fadeIn 0.2s ease;
}

.reply-form {
	flex: 1;
	display: flex;
	flex-direction: column;
}

.reply-input {
	width: 100%;
	background-color: #f9f9f9;
	border: 1px solid #e5e5e5;
	border-radius: 6px;
	padding: 10px 12px;
	font-size: 14px;
	color: #333;
	resize: none;
	outline: none;
	box-sizing: border-box;
	line-height: 1.5;
}

.reply-input:focus {
	border-color: #409eff;
	background-color: #fff;
}

.reply-button-group {
	display: flex;
	justify-content: flex-end;
	/* 靠右对齐 */
	gap: 10px;
	margin-top: 8px;
}

.btn-cancel,
.btn-submit {
	padding: 4px 12px;
	font-size: 12px;
	border: none;
	border-radius: 4px;
	cursor: pointer;
}

.btn-cancel {
	background-color: #f0f0f0;
	color: #666;
}

.btn-cancel:hover {
	background-color: #e0e0e0;
}

.btn-submit {
	background-color: #409eff;
	color: white;
}

.btn-submit:hover {
	opacity: 0.9;
}

.btn-submit:disabled {
	background-color: #ccc;
	cursor: not-allowed;
	opacity: 0.6;
}

@keyframes fadeIn {
	from {
		opacity: 0;
		transform: translateY(-5px);
	}

	to {
		opacity: 1;
		transform: translateY(0);
	}
}
</style>
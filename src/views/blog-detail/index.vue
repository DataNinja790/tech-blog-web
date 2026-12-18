<script setup>
import { useRoute, useRouter } from 'vue-router'
import { ref, onMounted } from 'vue'
import { ElMessageBox } from 'element-plus'
import { LIKE_TYPE, COLLECT_TYPE } from '@/utils/constants'
import { likeOrControllArticleApi } from '@/api/blog'
import { successMessage, errorMessage } from '@/utils/message'
import {
	submitCommentApi, getFatherCommentsApi, getChildCommentsApi,
	getArticleApi, getUserCommentsApi, updateCommentApi, deleteCommentApi
} from '@/api/blog'
import { useUserStore } from '@/stores/user'
import { sanitizeHtml } from '@/utils/sanitize'
import { MdPreview } from 'md-editor-v3';
import 'md-editor-v3/lib/preview.css';

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const article = ref({})
let commentCount = 0
const articleId = Number(route.params.id)
const userStore = useUserStore()

const commentContent = ref('')
const editContent = ref('')
const activeReplyId = ref(null)
const editCommentId = ref(null)
const replyContent = ref('')
const commentList = ref([])
const commentUserList = ref([])

const publishLoading = ref(false)
const replyLoading = ref(false)
const editLoading = ref(false)

const toggleReplyBox = (id) => {
	editCommentId.value = null
	if (activeReplyId.value === id) {
		activeReplyId.value = null
	} else {
		activeReplyId.value = id
		replyContent.value = ''
	}
}

const toggleEditBox = (commentId, commentContent) => {
	activeReplyId.value = null
	if (editCommentId.value === commentId) {
		editCommentId.value = null
	} else {
		editCommentId.value = commentId
		editContent.value = commentContent
	}
}

const cancelReply = () => {
	activeReplyId.value = null
	replyContent.value = ''
	editCommentId.value = null
	editContent.value = ''
}

const getFatherComments = async () => {
	const result = await getFatherCommentsApi(articleId)
	if (result.code == 200) {
		if (result.data == null || result.data.length == 0) {
			commentList.value = []
			commentCount = 0
			return
		}
		commentCount = result.data.length
		for (let i = 0; i < result.data.length; i++) {
			if (i < commentList.value.length) {
				commentList.value[i].fatherComment = result.data[i]
			} else {
				commentList.value.push({
					fatherComment: result.data[i],
					childCommentsVisible: false,
					childComments: []
				})
			}
		}
	}
}

const getChildComments = async () => {
	const fatherCommentIds = []
	for (let i = 0; i < commentList.value.length; i++) {
		fatherCommentIds.push(commentList.value[i].fatherComment.id)
	}
	if (fatherCommentIds.length == 0) {
		article.value.commentCount = commentCount
		return
	}
	const result = await getChildCommentsApi(articleId, fatherCommentIds)
	if (result.code == 200) {
		if (result.data == null || result.data.size == 0) {
			for (let i = 0; i < commentList.value.length; i++) {
				commentList.value[i].childCommentsVisible = false
				commentList.value[i].childComments = []
			}
			article.value.commentCount = commentCount
			return
		}
		commentCount = fatherCommentIds.length
		for (let i = 0; i < commentList.value.length; i++) {
			if (result.data[commentList.value[i].fatherComment.id]) {
				commentList.value[i].childComments = result.data[commentList.value[i].fatherComment.id] || []
				commentCount += commentList.value[i].childComments.length
			}
		}
		article.value.commentCount = commentCount
	}
}

const submitComment = async () => {
	try {
		if (!commentContent.value.trim()) return
		publishLoading.value = true
		const newComment = {
			articleId: article.value.id,
			commentContent: commentContent.value,
		}
		const result = await submitCommentApi(newComment)
		if (result.code == 200) {
			successMessage("评论发布成功")
			await getFatherComments()
			await getChildComments()
			await getUserComments(articleId)
			commentContent.value = ''
		} else {
			errorMessage(result.msg || "评论发布失败")
		}
		activeReplyId.value = null
	} finally {
		publishLoading.value = false
	}
}

const submitReply = async (fatherCommentId, replyCommentId) => {
	try {
		if (!replyContent.value.trim()) return
		replyLoading.value = true
		const newComment = {
			articleId: articleId,
			commentContent: replyContent.value,
			fatherCommentId: fatherCommentId,
			replyCommentId: replyCommentId || null,
		}
		const result = await submitCommentApi(newComment)
		if (result.code == 200) {
			for (let i = 0; i < commentList.value.length; i++) {
				if (commentList.value[i].fatherComment.id === fatherCommentId) {
					commentList.value[i].childCommentsVisible = true
					break
				}
			}
			await getFatherComments()
			await getChildComments()
			await getUserComments(articleId)
			replyContent.value = ''
			successMessage("回复发布成功")
		} else {
			errorMessage(result.msg || "回复发布失败")
		}
		activeReplyId.value = null
	} finally {
		replyLoading.value = false
	}
}

const editComment = async (commentId) => {
	try {
		editLoading.value = true
		if (!editContent.value.trim()) return
		const result = await updateCommentApi(commentId, editContent.value)
		if (result.code === 200) {
			successMessage("评论修改成功")
			editCommentId.value = null
			editContent.value = ''
		} else {
			errorMessage(result.msg || "评论修改失败")
		}
		await getFatherComments()
		await getChildComments()
	} finally {
		editLoading.value = false
	}
}

const deleteComment = async (commentId) => {
	ElMessageBox.confirm(
		'是否删除该评论？',
		'删除',
		{
			distinguishCancelAndClose: true,
			confirmButtonText: '是',
			cancelButtonText: '否',
			type: 'error',
		}
	).then(async () => {
		const result = await deleteCommentApi(commentId);
		if (result.code === 200) {
			successMessage('评论删除成功');
			await getFatherComments()
			await getChildComments()
		}
	}).catch()
}

const unfoldChildComments = async (fatherCommentId) => {
	await getChildComments()
	for (let i = 0; i < commentList.value.length; i++) {
		if (commentList.value[i].fatherComment.id === fatherCommentId) {
			commentList.value[i].childCommentsVisible = !commentList.value[i].childCommentsVisible
			break
		}
	}
}

const getArticle = async () => {
	try {
		const res = await getArticleApi(articleId)
		article.value = res.data
		article.value.commentCount = 0
		if (!article.value.id) article.value.id = articleId
	} catch (error) {
		console.error('获取文章失败', error)
	} finally {
		loading.value = false
	}
}

const likeOrControllArticle = async (articleId, actionType) => {
	const actionInfo = {
		articleId: articleId,
		actionType: actionType
	}
	const result = await likeOrControllArticleApi(actionInfo)
	if (result.code == 200) {
		if (actionType === LIKE_TYPE) {
			successMessage("点赞成功")
		} else if (actionType === COLLECT_TYPE) {
			successMessage("收藏成功")
			await userStore.updateCollectList()
		}
		const res = await getArticleApi(articleId)
		article.value.likeCount = res.data.likeCount
		article.value.collectCount = res.data.collectCount
		if (actionType === LIKE_TYPE) {
			await userStore.updateLikeList()
		} else if (actionType === COLLECT_TYPE) {
			await userStore.updateCollectList()
		}
	}
}

const getUserComments = async () => {
	if (!userStore.isLogin()) return;
	const result = await getUserCommentsApi(articleId)
	if (result.code == 200) {
		commentUserList.value = result.data
	}
}

const isEdite = (commentId) => {
	return commentUserList.value.includes(commentId)
}

const isDelete = (commentId) => {
	return commentUserList.value.includes(commentId) || userStore.isAdmin()
}

// 正文内容是 Markdown 渲染后的 HTML，交给 DOMPurify 清洗后再渲染

onMounted(async () => {
	await getArticle()
	await getFatherComments()
	await getChildComments()
	await userStore.updateLikeList()
	await userStore.updateCollectList()
	await getUserComments()
})
</script>

<template>
	<div class="page-container">
		<div v-if="loading" class="loading">加载中...</div>

		<article v-else class="article-wrapper">
			<!-- 返回按钮 -->
			<button class="back-button" @click="router.back()" aria-label="返回上一级" title="返回">
				<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
					stroke-linecap="round" stroke-linejoin="round">
					<polyline points="15 18 9 12 15 6"></polyline>
				</svg>
				<span>返回上一页</span>
			</button>

			<!-- 文章主体卡片 -->
			<div class="article-card">
				<!-- 头部 -->
				<header class="article-header">
					<h1 class="title">{{ article.title }}</h1>
					<div class="meta-info">
						<span>发布于：{{ article.publishedTime || '未知时间' }}</span>
					</div>
					<div class="tags" v-if="article.tags && article.tags.length">
						<div class="tag" v-for="tag in article.tags" :key="tag.id">
							<span>{{ tag.tagName }}</span>
						</div>
					</div>
				</header>

				<!-- 文章内容 -->
				<div class="article-content-body">
					<MdPreview :id="'preview-only'" :modelValue="article.content" previewTheme="color-theme"
						:no-echarts="true" :sanitize="sanitizeHtml" />
				</div>

				<!-- 底部互动栏 -->
				<div class="card-actions">
					<div :class="['action-item', { liked: userStore.isArticleLiked(article.id) }]"
						@click.stop="likeOrControllArticle(article.id, LIKE_TYPE)">
						<svg class="icon" viewBox="0 0 24 24"
							:fill="userStore.isArticleLiked(article.id) ? 'currentColor' : 'none'"
							:stroke="userStore.isArticleLiked(article.id) ? 'none' : 'currentColor'" stroke-width="2">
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
					<div :class="['action-item', { collected: userStore.isArticleCollected(articleId) }]"
						@click.stop="likeOrControllArticle(articleId, COLLECT_TYPE)">
						<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<polygon
								points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2">
							</polygon>
						</svg>
						<span class="count">{{ article.collectCount || 0 }}</span>
					</div>
				</div>
			</div>

			<!-- 评论区卡片 -->
			<div class="comment-card">
				<!-- 发表评论 -->
				<div class="comment-section">
					<h3 class="comment-title">发表评论</h3>
					<div class="input-wrapper">
						<textarea v-model="commentContent" class="comment-input" placeholder="请输入评论内容..."></textarea>
						<el-button type="primary" :disabled="!commentContent.trim()" :loading="publishLoading"
							class="submit-btn" @click="submitComment">
							<span>发布</span>
						</el-button>
					</div>
				</div>

				<!-- 评论列表 -->
				<div class="comment-list">
					<h3 class="comment-title">全部评论 ({{ article.commentCount || 0 }})</h3>
					<div v-for="comment in commentList" :key="comment.fatherComment.id" class="comment-item">
						<!-- 父评论 -->
						<div class="father-comment-wrapper">
							<img :src="comment.fatherComment.avatar" class="user-avatar" alt="avatar" />
							<div class="comment-body">
								<div class="user-info">
									<span class="username">{{ comment.fatherComment.nickname }}</span>
									<span v-if="comment.fatherComment.isAdminComment" class="badge">作者</span>
									<span v-if="commentUserList.includes(comment.fatherComment.id)"
										class="badge badge-self">你发布的评论</span>
								</div>
								<div class="comment-text">
									{{ comment.fatherComment.commentContent }}
								</div>
								<div class="comment-actions">
									<span class="time">{{ comment.fatherComment.publishTime }}</span>
									<span class="reply-trigger"
										@click="toggleReplyBox(comment.fatherComment.id)">回复</span>
									<span v-if="isEdite(comment.fatherComment.id)" class="reply-trigger"
										@click="toggleEditBox(comment.fatherComment.id, comment.fatherComment.commentContent)">编辑</span>
									<span v-if="isDelete(comment.fatherComment.id)" class="reply-trigger"
										@click="deleteComment(comment.fatherComment.id)">删除</span>
									<div v-if="comment.childComments && comment.childComments.length > 0"
										class="reply-trigger" @click="unfoldChildComments(comment.fatherComment.id)">
										展示{{ comment.childComments.length }}条回复
									</div>
								</div>
							</div>
						</div>

						<!-- 父评论回复框 -->
						<div v-if="activeReplyId === comment.fatherComment.id" class="reply-editor father-reply-box">
							<img :src="userStore.avatar" class="user-avatar" alt="my-avatar" />
							<div class="reply-form">
								<textarea v-model="replyContent" class="reply-input"
									:placeholder="comment.fatherComment.nickname ? '回复@' + comment.fatherComment.nickname : '输入你的回复...'"
									rows="2"></textarea>
								<div class="reply-button-group">
									<button class="btn-cancel" @click="cancelReply">取消</button>
									<el-button class="btn-submit" :disabled="!replyContent.trim()" type="primary"
										:loading="replyLoading"
										@click="submitReply(comment.fatherComment.id, comment.fatherComment.id)">
										发布
									</el-button>
								</div>
							</div>
						</div>

						<!-- 父评论编辑框 -->
						<div v-if="editCommentId === comment.fatherComment.id" class="reply-editor child-reply-box">
							<img :src="userStore.avatar" class="user-avatar" alt="my-avatar" />
							<div class="reply-form">
								<textarea v-model="editContent" class="reply-input" placeholder="请输入评论内容..."
									rows="2"></textarea>
								<div class="reply-button-group">
									<button class="btn-cancel" @click="cancelReply">取消</button>
									<el-button class="btn-submit" :disabled="!editContent.trim()" type="primary"
										:loading="editLoading" @click="editComment(comment.fatherComment.id)">
										编辑
									</el-button>
								</div>
							</div>
						</div>

						<!-- 子评论 -->
						<div v-if="comment.childCommentsVisible && comment.childComments && comment.childComments.length > 0"
							class="child-comments-container">
							<div v-for="child in comment.childComments" :key="child.id" class="child-comment-item">
								<img :src="child.avatar" class="user-avatar small" alt="child-avatar" />
								<div class="comment-body">
									<div class="user-info">
										<span class="username">{{ child.nickname }}</span>
										<span v-if="child.isAdminComment" class="badge">作者</span>
										<span v-if="commentUserList.includes(child.id)"
											class="badge badge-self">你发布的评论</span>
									</div>
									<div class="comment-text">
										<span class="reply-target">@{{ child.replyUserNickname }}</span>
										{{ child.commentContent }}
									</div>
									<div class="comment-actions">
										<span class="time">{{ child.publishTime }}</span>
										<span class="reply-trigger" @click="toggleReplyBox(child.id)">回复</span>
										<span v-if="isEdite(child.id)" class="reply-trigger"
											@click="toggleEditBox(child.id, child.commentContent)">编辑</span>
										<span v-if="isDelete(child.id)" class="reply-trigger"
											@click="deleteComment(child.id)">删除</span>
									</div>
								</div>

								<!-- 子评论回复框 -->
								<div v-if="activeReplyId === child.id" class="reply-editor child-reply-box">
									<img :src="userStore.avatar" class="user-avatar" alt="my-avatar" />
									<div class="reply-form">
										<textarea v-model="replyContent" class="reply-input"
											:placeholder="child.replyUserNickname ? '回复@' + child.replyUserNickname : '输入你的回复...'"
											rows="2"></textarea>
										<div class="reply-button-group">
											<button class="btn-cancel" @click="cancelReply">取消</button>
											<el-button class="btn-submit" :disabled="!replyContent.trim()"
												type="primary" :loading="replyLoading"
												@click="submitReply(comment.fatherComment.id, child.id)">
												发布
											</el-button>
										</div>
									</div>
								</div>

								<!-- 子评论编辑框 -->
								<div v-if="editCommentId === child.id" class="reply-editor child-reply-box">
									<img :src="userStore.avatar" class="user-avatar" alt="my-avatar" />
									<div class="reply-form">
										<textarea v-model="editContent" class="reply-input"
											:placeholder="child.replyUserNickname ? '回复@' + child.replyUserNickname : '输入你的回复...'"
											rows="2"></textarea>
										<div class="reply-button-group">
											<button class="btn-cancel" @click="cancelReply">取消</button>
											<el-button class="btn-submit" :disabled="!editContent.trim()" type="primary"
												:loading="editLoading" @click="editComment(child.id)">
												编辑
											</el-button>
										</div>
									</div>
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
/* ===== 页面整体 ===== */
.page-container {
	min-height: 100vh;
	background-color: #f5f7fa;
	padding: 20px 16px;
	display: flex;
	justify-content: center;
	box-sizing: border-box;
}

.loading {
	color: #999;
	font-size: 14px;
	padding: 40px 0;
}

.article-wrapper {
	width: 100%;
	max-width: 760px;
	display: flex;
	flex-direction: column;
	gap: 16px;
}

/* ===== 返回按钮 ===== */
.back-button {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	align-self: flex-start;
	padding: 6px 14px;
	font-size: 13px;
	font-weight: 500;
	color: #409eff;
	background: #fff;
	border: 1px solid #d9ecff;
	border-radius: 18px;
	cursor: pointer;
	transition: all 0.25s ease;
	box-shadow: 0 2px 8px rgba(64, 158, 255, 0.12);
}

.back-button:hover {
	color: #fff;
	background: #409eff;
	border-color: #409eff;
	box-shadow: 0 4px 12px rgba(64, 158, 255, 0.35);
	transform: translateX(-3px);
}

.back-button:active {
	transform: translateX(-3px) scale(0.97);
}

/* ===== 文章卡片 ===== */
.article-card {
	background: #fff;
	border-radius: 12px;
	padding: 24px;
	box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.article-header {
	margin-bottom: 20px;
	border-bottom: 1px solid #f0f0f0;
	padding-bottom: 16px;
}

.title {
	font-size: 22px;
	font-weight: 700;
	color: #1f2329;
	line-height: 1.4;
	margin: 0 0 10px;
}

.meta-info {
	color: #999;
	font-size: 12px;
	margin-bottom: 12px;
}

.tags {
	display: flex;
	gap: 6px;
	flex-wrap: wrap;
}

.tag {
	background-color: #eef4ff;
	color: #409eff;
	padding: 3px 10px;
	border-radius: 12px;
	font-size: 11px;
	font-weight: 500;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	height: 20px;
}

/* ===== 文章内容 ===== */
.article-content-body {
	font-size: 15px;
	color: #333;
	line-height: 1.7;
	margin-bottom: 20px;
	word-break: break-word;
}

:deep(.md-editor-preview) {
	padding: 0 !important;
	font-size: 15px;
	color: #333;
	line-height: 1.7;
}

:deep(.md-editor-preview) h1,
:deep(.md-editor-preview) h2,
:deep(.md-editor-preview) h3,
:deep(.md-editor-preview) h4,
:deep(.md-editor-preview) h5,
:deep(.md-editor-preview) h6 {
	margin-top: 1em !important;
	margin-bottom: 0.6em !important;
	line-height: 1.3;
}

:deep(.md-editor-preview) p {
	margin: 0.5em 0;
	line-height: 1.7;
}

:deep(.md-editor-preview) img {
	max-width: 100% !important;
	height: auto !important;
	display: block;
	border-radius: 6px;
	margin: 10px 0;
}

/* ===== 互动栏 ===== */
.card-actions {
	margin-top: 20px;
	padding-top: 16px;
	border-top: 1px solid #f0f0f0;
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
	user-select: none;
}

.action-item:hover {
	color: #409eff;
}

.action-item.liked {
	color: #ff4d4f;
}

.action-item.liked .icon,
.action-item.liked .icon * {
	fill: #ff4d4f !important;
	stroke: #ff4d4f !important;
	stroke-width: 2px !important;
}

.action-item.collected {
	color: #f59e0b;
}

.action-item.collected .icon,
.action-item.collected .icon * {
	fill: #f59e0b !important;
	stroke: #f59e0b !important;
	stroke-width: 2px !important;
}

.icon {
	width: 18px;
	height: 18px;
	display: inline-block;
	vertical-align: middle;
	line-height: 0;
	flex: 0 0 18px;
}

/* ===== 评论卡片 ===== */
.comment-card {
	background: #fff;
	border-radius: 12px;
	padding: 24px;
	box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.comment-section {
	padding-bottom: 20px;
	border-bottom: 1px solid #f0f0f0;
}

.comment-title {
	font-size: 15px;
	font-weight: 600;
	color: #1f2329;
	margin: 0 0 14px;
}

.input-wrapper {
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.comment-input {
	width: 100%;
	background-color: #f5f7fa;
	border: 1px solid #e5e7eb;
	border-radius: 8px;
	padding: 12px;
	font-size: 14px;
	color: #333;
	line-height: 1.5;
	resize: vertical;
	outline: none;
	box-sizing: border-box;
	transition: border-color 0.2s, background-color 0.2s;
	min-height: 90px;
	font-family: inherit;
}

.comment-input:focus {
	border-color: #409eff;
	background-color: #fff;
}

.submit-btn {
	align-self: flex-end;
	border: none;
	border-radius: 6px;
	padding: 6px 20px;
	font-size: 13px;
	cursor: pointer;
}

/* ===== 评论列表 ===== */
.comment-list {
	margin-top: 20px;
}

.comment-item {
	display: flex;
	flex-direction: column;
	gap: 12px;
	padding: 16px 0;
	border-bottom: 1px solid #f5f5f5;
}

.comment-item:last-child {
	border-bottom: none;
}

.father-comment-wrapper {
	display: flex;
	gap: 12px;
	align-items: flex-start;
}

.child-comments-container {
	display: flex;
	flex-direction: column;
	gap: 12px;
	margin-left: 52px;
	padding: 12px;
	background: #fafbfc;
	border-radius: 8px;
	width: calc(100% - 52px);
	box-sizing: border-box;
}

.child-comment-item {
	display: flex;
	gap: 12px;
	align-items: flex-start;
	padding: 4px 0;
	flex-wrap: wrap;
}

.user-avatar {
	width: 40px;
	height: 40px;
	border-radius: 50%;
	object-fit: cover;
	background-color: #f0f0f0;
	flex-shrink: 0;
}

.user-avatar.small {
	width: 34px;
	height: 34px;
}

.comment-body {
	flex: 1;
	min-width: 0;
}

.user-info {
	display: flex;
	align-items: center;
	gap: 8px;
	margin-bottom: 6px;
	flex-wrap: wrap;
}

.username {
	font-size: 13px;
	font-weight: 600;
	color: #333;
}

.badge {
	font-size: 11px;
	padding: 1px 6px;
	border-radius: 4px;
	background: #eef4ff;
	color: #409eff;
}

.badge-self {
	background: #fff7e6;
	color: #f59e0b;
}

.time {
	font-size: 12px;
	color: #999;
}

.comment-text {
	font-size: 14px;
	color: #444;
	line-height: 1.6;
	word-break: break-word;
}

.reply-target {
	color: #409eff;
	margin-right: 4px;
}

.comment-actions {
	margin-top: 8px;
	display: flex;
	gap: 16px;
	font-size: 12px;
	color: #999;
	align-items: center;
}

.reply-trigger {
	cursor: pointer;
	transition: color 0.2s;
}

.reply-trigger:hover {
	color: #409eff;
}

/* ===== 回复框 ===== */
.reply-editor {
	display: flex;
	gap: 12px;
	width: 100%;
	box-sizing: border-box;
	flex: 0 0 100%;
	align-items: flex-start;
}

.father-reply-box {
	margin-top: 12px;
	padding-top: 12px;
	padding-left: 52px;
	border-top: 1px dashed #eee;
}

.child-reply-box {
	margin-top: 8px;
	padding: 12px;
	padding-left: 12px;
	border-top: 1px dashed #eee;
	background: #fff;
	border-radius: 8px;
}

.reply-form {
	flex: 1;
	display: flex;
	flex-direction: column;
}

.reply-input {
	width: 100%;
	background-color: #f5f7fa;
	border: 1px solid #e5e7eb;
	border-radius: 8px;
	padding: 10px 12px;
	font-size: 13px;
	color: #333;
	resize: none;
	outline: none;
	box-sizing: border-box;
	line-height: 1.5;
	font-family: inherit;
}

.reply-input:focus {
	border-color: #409eff;
	background-color: #fff;
}

.reply-button-group {
	display: flex;
	justify-content: flex-end;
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

/* ===== 移动端适配 ===== */
@media (max-width: 768px) {
	.page-container {
		padding: 12px 8px;
	}

	.article-wrapper {
		gap: 12px;
	}

	.article-card,
	.comment-card {
		padding: 16px;
		border-radius: 10px;
	}

	.title {
		font-size: 18px;
	}

	.article-content-body,
	:deep(.md-editor-preview) {
		font-size: 14px;
	}

	.card-actions {
		gap: 20px;
		margin-top: 16px;
		padding-top: 12px;
	}

	.action-item {
		font-size: 12px;
	}

	.icon {
		width: 16px;
		height: 16px;
		flex: 0 0 16px;
	}

	.comment-title {
		font-size: 14px;
	}

	.comment-input {
		min-height: 80px;
		padding: 10px;
		font-size: 13px;
	}

	.child-comments-container {
		margin-left: 0;
		width: 100%;
		padding: 10px;
	}

	.father-reply-box {
		padding-left: 0;
	}

	.child-reply-box {
		padding-left: 0;
	}

	.user-avatar {
		width: 34px;
		height: 34px;
	}

	.user-avatar.small {
		width: 30px;
		height: 30px;
	}

	.comment-actions {
		display: flex;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
	}

	.comment-actions .time {
		margin-right: auto;
	}
}
</style>
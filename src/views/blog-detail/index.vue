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
import { MdPreview } from 'md-editor-v3';
import 'md-editor-v3/lib/preview.css';

// 路由信息
const route = useRoute()

// 用于返回上一页
const router = useRouter()

// 文章加载状态
const loading = ref(true)

// 文章详情
const article = ref({})

// 评论数量
let commentCount = 0

// 文章id，从路由参数获取
const articleId = Number(route.params.id)

// 用户信息
const userStore = useUserStore()

// 评论内容
const commentContent = ref('')

// 修改评论编辑内容
const editContent = ref('')

// 记录当前正在回复的评论ID，如果为null表示没有展开回复框
const activeReplyId = ref(null)

// 评论编辑id
const editCommentId = ref(null)

// 回复输入框的内容
const replyContent = ref('')

// 评论列表
// 有以下属性
// 父评论信息：fatherComment
// 子评论是否展开：childCommentsVisible（默认false）
// 子评论列表：每个子评论包含子评论信息和子评论的用户信息 childComments:[]
const commentList = ref([])

// 当前用户的评论列表
const commentUserList = ref([])

// 是否点击了发表评论
const publishLoading = ref(false)

// 是否点击了回复
const replyLoading = ref(false)

// 是否点击了编辑
const editLoading = ref(false)
// 评论回复框的显示/隐藏
const toggleReplyBox = (id) => {
	editCommentId.value = null
	if (activeReplyId.value === id) {
		// 如果点击同一个，收起回复框
		activeReplyId.value = null
	} else {
		// 否则展开，并重置输入内容
		activeReplyId.value = id
		replyContent.value = ''
	}
}

// 评论修改编辑框的显示
const toggleEditBox = (commentId, commentContent) => {
	activeReplyId.value = null
	if (editCommentId.value === commentId) {
		editCommentId.value = null
	}
	else {
		editCommentId.value = commentId
		editContent.value = commentContent
	}
	console.log("editCommentId, editContent", editCommentId.value, editContent.value)
}

// 取消回复
const cancelReply = () => {
	activeReplyId.value = null
	replyContent.value = ''
	editCommentId.value = null
	editContent.value = ''
}

// 获取所有父评论列表
const getFatherComments = async () => {
	// 更新评论列表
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

// 获取所有子评论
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

// 发布评论
const submitComment = async () => {
	try {
		if (!commentContent.value.trim()) return
		publishLoading.value = true
		console.log(!publishLoading.value && !commentContent.value.trim())
		const newComment = {
			articleId: article.value.id,
			commentContent: commentContent.value,
		}
		const result = await submitCommentApi(newComment)
		if (result.code == 200) {
			publishLoading.value = false
			successMessage("评论发布成功")
			// 刷新父评论列表
			await getFatherComments()
			// 刷新子评论列表
			await getChildComments()
			// 获取用户评论列表
			await getUserComments(articleId)
			commentContent.value = ''
		} else {
			errorMessage(result.msg || "评论发布失败")
		}
		// 发表评论成功后，重置状态
		activeReplyId.value = null
	}
	finally {
		publishLoading.value = false
	}
}

// 回复评论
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
			// 展开子评论列表
			for (let i = 0; i < commentList.value.length; i++) {
				if (commentList.value[i].fatherComment.id === fatherCommentId) {
					commentList.value[i].childCommentsVisible = true
					break
				}
			}
			// 刷新父评论列表
			await getFatherComments()
			// 刷新子评论列表
			await getChildComments()
			// 获取用户评论列表
			await getUserComments(articleId)
			commentContent.value = ''
			successMessage("回复发布成功")
		} else {
			errorMessage(result.msg || "回复发布失败")
		}
		// 发表评论后，重置状态
		activeReplyId.value = null
	}
	finally {
		replyLoading.value = false
	}
}

// 编辑评论
const editComment = async (commentId) => {
	try {
		editLoading.value = true
		if (!editContent.value.trim()) return
		const result = await updateCommentApi(commentId, editContent.value)
		if (result.code === 200) {
			successMessage("评论修改成功")
			// 修改评论后，重置状态
			editCommentId.value = null
			editComment.value = ''
			editLoading.value = false
		}
		else {
			errorMessage(result.msg || "评论修改失败")
		}
		// 刷新父评论列表
		await getFatherComments()
		// 刷新子评论列表
		await getChildComments()
	}
	finally {
		editLoading.value = false
	}
}

// 删除评论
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
		// 用户选择了“是”，执行删除操作
		const result = await deleteCommentApi(commentId);
		if (result.code === 200) {
			successMessage('评论删除成功');
			// 刷新父评论列表
			await getFatherComments()
			// 刷新子评论列表
			await getChildComments()
		}
	}).catch()
}

// 展开和关闭子评论列表
const unfoldChildComments = async (fatherCommentId) => {
	// 刷新子评论列表
	await getChildComments()
	// 将当前的父评论设置为展开子评论状态
	for (let i = 0; i < commentList.value.length; i++) {
		if (commentList.value[i].fatherComment.id === fatherCommentId) {
			commentList.value[i].childCommentsVisible = !commentList.value[i].childCommentsVisible
			break
		}
	}
}

// 获取文章详情
const getArticle = async () => {
	try {
		const res = await getArticleApi(articleId)
		article.value = res.data
		article.value.commentCount = 0
		if (!article.value.id) article.value.id = articleId
		// 规范文章中的图片：移除宽高属性与内联宽高，添加响应式样式
		if (article.value.content) {
			article.value.content = normalizeImagesHtml(article.value.content)
		}
	} catch (error) {
		console.error('获取文章失败', error)
	} finally {
		loading.value = false
	}
}

// 在渲染之前规范图片 HTML，去掉 width/height 内联属性并添加响应式样式
// 这样可以保证在任何页面（列表页、详情页）中图片都能正确缩放，
// 不会因为原始 HTML 中的宽高属性而导致图片过大或过小
const normalizeImagesHtml = (html) => {
	try {
		const parser = new DOMParser()
		const doc = parser.parseFromString(html, 'text/html')
		const imgs = doc.querySelectorAll('img')
		imgs.forEach(img => {
			// 移除属性
			img.removeAttribute('width')
			img.removeAttribute('height')
			// 清除可能存在的内联宽高样式
			try {
				img.style.width = ''
				img.style.height = ''
			} catch (e) { }
			// 添加响应式内联样式，保证在任何页都能正确缩放
			img.style.maxWidth = '100%'
			img.style.height = 'auto'
			img.style.display = 'block'
		})
		return doc.body.innerHTML
	} catch (e) {
		return html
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
		if (actionType === LIKE_TYPE) {
			successMessage("点赞成功")
		} else if (actionType === COLLECT_TYPE) {
			successMessage("收藏成功")
			await userStore.updateCollectList()
		}
		// 刷新文章详情以更新点赞/收藏状态
		const res = await getArticleApi(articleId)
		article.value.likeCount = res.data.likeCount
		article.value.collectCount = res.data.collectCount
		// 同步用户的点赞/收藏列表，保证其它页面的状态一致
		if (actionType === LIKE_TYPE) {
			await userStore.updateLikeList()
		} else if (actionType === COLLECT_TYPE) {
			await userStore.updateCollectList()
		}
	}
}

// 获取当前文章用户的评论列表
const getUserComments = async () => {
	if (!userStore.isLogin()) {
		return;
	}
	const result = await getUserCommentsApi(articleId)
	if (result.code == 200) {
		commentUserList.value = result.data
		console.log("用户评论列表：", commentUserList.value)
	}
}

// 判断当前用户是否是该评论的作者
const isEdite = (commentId) => {
	return commentUserList.value.includes(commentId)
}

// 判断当前用户是否有权限删除该评论（作者本人或管理员）
const isDelete = (commentId) => {
	return commentUserList.value.includes(commentId) || userStore.isAdmin()
}

onMounted(async () => {
	// 获取文章详情
	await getArticle()
	// 刷新父评论列表
	await getFatherComments()
	// 刷新子评论列表
	await getChildComments()
	// 获取用户点赞列表
	await userStore.updateLikeList()
	// 获取用户收藏列表
	await userStore.updateCollectList()
	await getUserComments()
})
</script>

<template>
	<div class="page-container">
		<div v-if="loading" class="loading">加载中...</div>
		<article v-else class="article-content-container">
			<!-- 头部区域 -->
			<header class="article-header">
				<button class="back-button" @click="router.back()" aria-label="返回上一级" title="返回">
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
						stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">
						<polyline points="15 18 9 12 15 6"></polyline>
					</svg>
					<span class="back-text">返回上一页</span>
				</button>
				<h1 class="title">{{ article.title }}</h1>
				<div class="meta-info">
					<span>发布于：{{ article.publishedTime || '未知时间' }}</span>
				</div>
				<div class="tags">
					<div class="tag" v-for="tag in article.tags" :key="tag.id">
						<span>{{ tag.tagName }}</span>
					</div>
				</div>
			</header>

			<!-- 文章内容 -->
			<MdPreview :id="'preview-only'" :modelValue="article.content" previewTheme="color-theme" />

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
						<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 1 1 2 2z"></path>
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

			<!-- 发表评论输入框 -->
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

			<!-- 评论列表区域 -->
			<div class="comment-list">
				<h3 class="comment-title">全部评论 ({{ article.commentCount }})</h3>
				<div v-for="comment in commentList" :key="comment.fatherComment.id" class="comment-item">
					<!-- 1. 父评论容器 -->
					<div class="father-comment-wrapper">
						<!-- 用户头像 -->
						<img :src="comment.fatherComment.avatar" class="user-avatar" alt="avatar" />
						<!-- 评论内容主体 -->
						<div class="comment-body">
							<div class="user-info">
								<span class="username">{{ comment.fatherComment.nickname }}</span>
								<span v-if="comment.fatherComment.isAdminComment" class="time">{{ "作者"
								}}</span>
								<span v-if="commentUserList.includes(comment.fatherComment.id)" class="time">{{ "你发布的评论"
								}}</span>
							</div>
							<div class="comment-text">
								{{ comment.fatherComment.commentContent }}
							</div>
							<!-- 按钮组 -->
							<div class="comment-actions">
								<span class="time">{{ comment.fatherComment.publishTime }}</span>
								<span class="reply-trigger" @click="toggleReplyBox(comment.fatherComment.id)">回复</span>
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

					<!-- 父评论回复输入框 -->
					<div v-if="activeReplyId === comment.fatherComment.id" class="reply-editor father-reply-box">
						<!-- 左侧：当前用户头像 -->
						<img :src="userStore.avatar" class="user-avatar" alt="my-avatar" />
						<!-- 右侧：输入框及按钮 -->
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
					<!-- 父评论编辑 -->
					<div v-if="editCommentId === comment.fatherComment.id" class="reply-editor child-reply-box">
						<!-- 左侧：当前用户头像 -->
						<img :src="userStore.avatar" class="user-avatar" alt="my-avatar" />
						<!-- 右侧：输入框及按钮 -->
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

					<!-- 子评论区域 (包含子评论列表和子评论回复框) -->
					<div v-if="comment.childCommentsVisible && comment.childComments && comment.childComments.length > 0"
						class="child-comments-container">
						<div v-for="child in comment.childComments" :key="child.id" class="child-comment-item">
							<!-- 子评论头像 -->
							<img :src="child.avatar" class="user-avatar small" alt="child-avatar" />
							<!-- 子评论主体 -->
							<div class="comment-body">
								<div class="user-info">
									<span class="username">{{ child.nickname }}</span>
									<span v-if="child.isAdminComment" class="time">{{ "作者"
									}}</span>
									<span v-if="commentUserList.includes(child.id)" class="time">{{
										"你发布的评论"
									}}</span>
								</div>
								<div class="comment-text">{{ '@' + child.replyUserNickname + ': ' + child.commentContent
								}}</div>
								<!-- 子评论操作栏 -->
								<div class="comment-actions">
									<span class="time">{{ child.publishTime }}</span>
									<span class="reply-trigger" @click="toggleReplyBox(child.id)">回复</span>
									<span v-if="isEdite(child.id)" class="reply-trigger"
										@click="toggleEditBox(child.id, child.commentContent)">编辑</span>
									<span v-if="isDelete(child.id)" class="reply-trigger"
										@click="deleteComment(child.id)">删除</span>
								</div>
							</div>

							<!-- 子评论回复输入框 -->
							<div v-if="activeReplyId === child.id" class="reply-editor child-reply-box">
								<!-- 左侧：当前用户头像 -->
								<img :src="userStore.avatar" class="user-avatar" alt="my-avatar" />
								<!-- 右侧：输入框及按钮 -->
								<div class="reply-form">
									<textarea v-model="replyContent" class="reply-input"
										:placeholder="child.replyUserNickname ? '回复@' + child.replyUserNickname : '输入你的回复...'"
										rows="2"></textarea>
									<div class="reply-button-group">
										<button class="btn-cancel" @click="cancelReply">取消</button>
										<el-button class="btn-submit" :disabled="!replyContent.trim()" type="primary"
											:loading="replyLoading"
											@click="submitReply(comment.fatherComment.id, child.id)">
											发布
										</el-button>
									</div>
								</div>
							</div>
							<!-- 子评论编辑 -->
							<div v-if="editCommentId === child.id" class="reply-editor child-reply-box">
								<!-- 左侧：当前用户头像 -->
								<img :src="userStore.avatar" class="user-avatar" alt="my-avatar" />
								<!-- 右侧：输入框及按钮 -->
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
		</article>
	</div>
</template>

<style scoped>
/* 使用 :deep() 穿透到 md-editor-v3 组件内部，重置标题的上边距 */
:deep(.md-editor-preview) h1,
:deep(.md-editor-preview) h2,
:deep(.md-editor-preview) h3,
:deep(.md-editor-preview) h4,
:deep(.md-editor-preview) h5,
:deep(.md-editor-preview) h6 {
	margin-top: 0.5em !important;
	/* 强制将上边距设为 0 */
}

/* ... 之前的通用样式保持不变 ... */
.page-container {
	min-height: 100vh;
	background-color: #ffffff;
	padding: 20px;
	display: flex;
	justify-content: center;
}

.article-content-container {
	width: 100%;
	max-width: 600px;
	padding: 0 10px;
	position: relative;
}

/* header 样式，标题居中，返回按钮放在标题上方 */
.article-header {
	position: relative;
	padding-left: 0;
	text-align: left;
}

.title {
	font-size: 24px;
	font-weight: 700;
	color: #1f2329;
	line-height: 1.4;
	margin: 0 0 4px;
	display: block;
	text-align: left;
}

/* meta-info 与 tags 左对齐 */
.article-header .meta-info,
.article-header .tags {
	text-align: left;
}

/* 返回按钮样式（居中且位于标题正上方） */
.back-button {
	position: static;
	display: inline-flex;
	margin: 0 0 8px 0;
	/* 跟随标题左对齐 */
	width: auto;
	height: 36px;
	min-width: 80px;
	padding: 6px;
	border-radius: 6px;
	background: transparent;
	border: none;
	color: #409eff;
	cursor: pointer;
	align-items: center;
	justify-content: center;
	justify-content: flex-start;
	gap: 8px;
}

.back-button:hover {
	background: rgba(64, 158, 255, 0.06);
}

.back-button svg {
	stroke: currentColor;
}

.back-text {
	/* 可保留，但需配合其他样式 */
	line-height: 1;
	/* 调整字体大小 */
	font-size: 14px;
	/* 防止换行 */
	white-space: nowrap;
}

.meta-info {
	color: #999;
	font-size: 12px;
	margin-bottom: 12px;
}

.tags {
	display: flex;
	gap: 6px;
	margin-bottom: 10px;
	flex-wrap: wrap;
}

.tag {
	background-color: #e4e6e9;
	color: #5f6d7a;
	padding: 2px 8px;
	border-radius: 4px;
	font-size: 11px;
	font-weight: 500;

	/* 新增以下3行实现居中 */
	display: flex;
	align-items: center;
	justify-content: center;
	height: 20px;
}

.article-content {
	font-size: 15px;
	color: #333;
	/* 行高收紧，避免过宽的段落间距 */
	line-height: 0.5;
	margin-bottom: 20px;
}

/* 收紧段落、列表与标题的间距，提升阅读密度 */
.article-content p {
	margin: 0 0 8px;
	line-height: 1.3;
}

.article-content ul,
.article-content ol {
	margin: 0 0 8px 1.2em;
	padding-left: 0;
}

.article-content li {
	margin-bottom: 6px;
}

.article-content h1,
.article-content h2,
.article-content h3,
.article-content h4,
.article-content h5,
.article-content h6 {
	margin: 12px 0;
	line-height: 0.9;
}

/* 文章内容中的图片自适应容器宽度，避免展示页图片过大 */
.article-content img,
.article-content img[width],
.article-content img[height],
.article-content img[style] {
	/* 强制响应式，覆盖可能的内联宽高 */
	max-width: 100% !important;
	width: auto !important;
	height: auto !important;
	display: block !important;
	object-fit: contain !important;
	border-radius: 4px;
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
	width: 18px;
	height: 18px;
	stroke: currentColor;
	display: inline-block;
	vertical-align: middle;
	line-height: 0;
	flex: 0 0 18px;
}

.action-item:hover {
	color: #409eff;
}

/* 已点赞样式 */
.action-item.liked {
	color: #ff4d4f;
}

/* 已点赞图标：实心红色并保留描边，避免视觉偏差 */
.action-item.liked .icon,
.action-item.liked .icon * {
	fill: #ff4d4f !important;
	stroke: #ff4d4f !important;
	stroke-width: 2px !important;
}

/* 已收藏样式 */
.action-item.collected {
	color: #f59e0b;
}

/* 已收藏图标：使用实心黄色填充并移除描边 */
.action-item.collected .icon,
.action-item.collected .icon * {
	fill: #f59e0b !important;
	/* 保留描边但与填充同色，设置固定描边宽度，防止视觉上图标变小 */
	stroke: #f59e0b !important;
	stroke-width: 2px !important;
	transform: none !important;
	margin: 0 !important;
	padding: 0 !important;
}

/* 防止收藏态改变图标的布局（例如描边变更导致的视觉偏移） */
.action-item .icon,
.action-item .icon * {
	transition: fill 0.12s ease;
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
	background-color: #f5f7fa;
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

.comment-input:focus {
	border-color: #409eff;
}

.submit-btn {
	position: static;
	align-self: flex-end;
	border: none;
	border-radius: 4px;
	padding: 6px 20px;
	font-size: 14px;
	cursor: pointer;
	transition: background-color 0.2s, opacity 0.2s;
}

.submit-btn:disabled {
	background-color: #ccc;
}

/* --- 评论列表样式 --- */
.comment-list {
	margin-top: 30px;
}

/* --- 核心修改：垂直流布局 --- */
/* 1. 父评论项：改为垂直排列 */
.comment-item {
	display: flex;
	flex-direction: column;
	gap: 12px;
	padding: 16px 0;
	border-bottom: 1px solid #f0f0f0;
}

/* 1.1 父评论内部：头像与内容水平排列 */
.father-comment-wrapper {
	display: flex;
	gap: 12px;
	align-items: flex-start;
}

/* 2. 子评论容器：包含所有子评论 */
.child-comments-container {
	display: flex;
	flex-direction: column;
	gap: 12px;
	margin-left: 52px;
	/* 与父评论头像对齐，留出缩进 */
	padding-top: 12px;
	border-top: 1px solid #eee;
	width: calc(100% - 52px);
	/* 保证回复框不会超出 */
}

/* 2.1 子评论项：头像与内容水平排列 */
.child-comment-item {
	display: flex;
	gap: 12px;
	align-items: flex-start;
	padding: 8px 0;
	/* 允许内部元素换行，这样回复框（.reply-editor）可以单独占一行显示在子评论下方 */
	flex-wrap: wrap;
}

/* --- 通用样式 --- */
/* 通用头像样式 */
.user-avatar {
	width: 40px;
	height: 40px;
	border-radius: 50%;
	object-fit: cover;
	background-color: #f0f0f0;
}

.user-avatar.small {
	width: 40px;
	height: 40px;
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

.comment-actions {
	margin-top: 8px;
	display: flex;
	gap: 16px;
	font-size: 12px;
	color: #999;
}

.reply-trigger {
	cursor: pointer;
}

.reply-trigger:hover {
	color: #409eff;
}

/* --- 回复框样式 --- */
.reply-editor {
	display: flex;
	gap: 12px;
	width: 100%;
	box-sizing: border-box;
	padding-left: 0;
	/* 默认不内缩，让各类型回复框各自控制缩进 */
	/* 强制在父容器的 flex 行内占据整行，从而换行显示在子评论下方 */
	flex: 0 0 100%;
	align-items: flex-start;
}

/* 父评论回复框的特殊样式（可选） */
.father-reply-box {
	margin-top: 12px;
	padding-top: 12px;
	border-top: 1px dashed #ddd;
	/* 对父评论回复框，向右缩进，使回复区对齐父评论内容 */
	padding-left: 52px;
}

/* 子评论回复框的特殊样式（可选） */
.child-reply-box {
	margin-top: 8px;
	padding-top: 8px;
	border-top: 1px dashed #eee;
	/* 轻微向右缩进并保留展开感的线条，但去掉白色背景 */
	padding-left: 28px;
	background-color: transparent;
	border-left: 3px solid rgba(64, 158, 255, 0.06);
	border-radius: 6px;
	padding-right: 12px;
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

/* ================= 移动端适配 CSS ================= */
@media (max-width: 768px) {

	/* 减少页面容器左右内边距 */
	.page-container {
		padding: 10px 4px;
	}

	.article-content-container {
		padding: 0 4px;
	}

	/* 适当收紧移动端子评论的左侧缩进，腾出更多的内部横向空间 */
	.child-comments-container {
		margin-left: 36px;
		width: calc(100% - 36px);
	}

	.father-reply-box {
		padding-left: 36px;
	}

	.child-reply-box {
		padding-left: 12px;
	}

	/* 评论下方操作栏适配：弹性分布与换行 */
	.comment-actions {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}

	/* 将日期强制靠最左侧显示，把后面的操作按钮全部推至右侧 */
	.comment-actions .time {
		margin-right: auto;
	}
}
</style>
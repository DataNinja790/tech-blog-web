<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { getTop5ArticleListApi } from '@/api/blog';
import SocialLinks from './SocialLinks.vue';

// 页面文案配置
const blogTitle = "Welcome to My Blog";
const welcomeMessage = "记录代码、沉淀思考，分享关于技术的探索与干货";

// 状态定义
const top5ArticleList = ref([]);
const isLoading = ref(true);

// 获取最新文章列表
const getTop5ArticleList = async () => {
  try {
    isLoading.value = true;
    const res = await getTop5ArticleListApi();
    if (res && res.data) {
      top5ArticleList.value = res.data;
    }
  } catch (error) {
    console.error('获取最新文章失败:', error);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  getTop5ArticleList();
});
</script>

<template>
  <div class="homepage">
    <!-- 顶部 Banner 欢迎区 -->
    <header class="hero">
      <div class="hero-badge">
        <svg class="badge-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round">
          <path
            d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
        </svg>
        <span>持续更新中</span>
      </div>
      <h1 class="title">{{ blogTitle }}</h1>
      <p class="subtitle">{{ welcomeMessage }}</p>
    </header>

    <!-- 主体双栏/堆叠网格布局 -->
    <main class="main-grid">
      <!-- 左侧/主要区域：最新文章 -->
      <section class="card recent-posts">
        <div class="section-header">
          <h2>
            <svg class="section-icon text-indigo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
            最新文章
          </h2>
          <span class="section-subtitle">Top 5 精选</span>
        </div>

        <!-- 加载中状态 -->
        <div v-if="isLoading" class="loading-skeleton">
          <div v-for="n in 5" :key="n" class="skeleton-item"></div>
        </div>

        <!-- 文章列表 -->
        <ul v-else-if="top5ArticleList.length > 0" class="article-list">
          <li v-for="article in top5ArticleList" :key="article.id">
            <router-link :to="`/blog/${article.id}`" class="article-item">
              <svg class="article-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <span class="article-title">{{ article.title }}</span>
              <svg class="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </router-link>
          </li>
        </ul>

        <!-- 无数据状态 -->
        <div v-else class="empty-state">
          <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
            stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8" />
            <path d="M22 17.5 19 21l-1.5-1.5" />
          </svg>
          <span>暂无文章，内容正在筹备中</span>
        </div>
      </section>

      <!-- 右侧/侧边栏：关于本站 & 关于我 -->
      <aside class="sidebar">
        <!-- 关于本站 -->
        <section class="card intro">
          <h2>
            <svg class="section-icon text-amber" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
            关于本站
          </h2>
          <p>
            这里是我的个人技术小站，专注于记录实战经验与架构思考，涵盖前端开发、后端演进与高效工具链。
          </p>
          <p>希望这里的文字能为你解答疑问，带来一点思考与启发。</p>
        </section>

        <!-- 关于我 -->
        <section class="card about-me">
          <h2>
            <svg class="section-icon text-rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            关于我
          </h2>
          <p>一名热爱折腾的全栈开发者，喜欢把复杂的逻辑写成简单的代码，保持好奇，持续学习。</p>

          <div class="social-wrapper">
            <SocialLinks />
          </div>
        </section>
      </aside>
    </main>
  </div>
</template>

<style scoped>
/* 基础变量与容器布局 */
.homepage {
  max-width: 960px;
  margin: 0 auto;
  padding: 24px 20px 48px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  color: #2c3e50;
}

/* 顶部 Banner 样式 */
.hero {
  text-align: center;
  padding: 36px 20px 32px;
  background: linear-gradient(135deg, #6c5ce7 0%, #8e44ad 100%);
  border-radius: 16px;
  color: #ffffff;
  margin-bottom: 24px;
  box-shadow: 0 8px 24px rgba(108, 92, 231, 0.15);
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  margin-bottom: 12px;
}

.badge-icon {
  width: 14px;
  height: 14px;
}

.title {
  font-size: 2.2rem;
  font-weight: 800;
  margin-bottom: 10px;
  letter-spacing: -0.5px;
}

.subtitle {
  font-size: 0.98rem;
  opacity: 0.95;
  max-width: 560px;
  margin: 0 auto;
  line-height: 1.6;
}

/* 网格布局 */
.main-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  align-items: start;
}

@media (min-width: 768px) {
  .main-grid {
    grid-template-columns: 1.35fr 1fr;
  }
}

.card {
  background: #ffffff;
  border: 1px solid #eef2f7;
  border-radius: 14px;
  padding: 20px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.02);
}

.card h2 {
  font-size: 1.15rem;
  margin-bottom: 12px;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 通用标题 SVG 图标 */
.section-icon {
  width: 20px;
  height: 20px;
}

.text-indigo {
  color: #6c5ce7;
}

.text-amber {
  color: #f59e0b;
}

.text-rose {
  color: #f43f5e;
}

/* 侧边栏布局 */
.sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.intro p,
.about-me p {
  color: #64748b;
  font-size: 0.9rem;
  line-height: 1.6;
  margin-bottom: 10px;
}

.intro p:last-child,
.about-me p:last-child {
  margin-bottom: 0;
}

/* 最新文章区样式 */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 14px;
}

.section-subtitle {
  font-size: 0.8rem;
  color: #94a3b8;
}

.article-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.article-item {
  display: flex;
  align-items: center;
  padding: 10px 14px;
  background: #f8fafc;
  border-radius: 8px;
  text-decoration: none;
  color: #334155;
  font-weight: 500;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.article-item:hover {
  background: #ffffff;
  border-color: #a29bfe;
  color: #6c5ce7;
  transform: translateX(4px);
  box-shadow: 0 2px 8px rgba(108, 92, 231, 0.08);
}

.article-icon {
  width: 16px;
  height: 16px;
  margin-right: 10px;
  color: #94a3b8;
  flex-shrink: 0;
  transition: color 0.2s ease;
}

.article-item:hover .article-icon {
  color: #6c5ce7;
}

.article-title {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 0.9rem;
}

.arrow-icon {
  width: 16px;
  height: 16px;
  opacity: 0;
  transform: translateX(-6px);
  transition: all 0.2s ease;
  color: #6c5ce7;
  flex-shrink: 0;
}

.article-item:hover .arrow-icon {
  opacity: 1;
  transform: translateX(0);
}

/* 社交链接封装区域 */
.social-wrapper {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px dashed #e2e8f0;
}

/* 骨架屏与空状态 */
.loading-skeleton {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skeleton-item {
  height: 38px;
  background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s infinite;
  border-radius: 8px;
}

@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }

  100% {
    background-position: -200% 0;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 24px;
  color: #94a3b8;
  font-size: 0.85rem;
}

.empty-icon {
  width: 28px;
  height: 28px;
}

/* ==========================================
   📱 手机移动端 (屏幕宽度 < 640px) 响应式适配
   ========================================== */
@media (max-width: 640px) {

  /* 容器边距收紧，提升屏幕空间利用率 */
  .homepage {
    padding: 16px 12px 36px;
  }

  /* 顶部 Hero Banner 紧凑化 */
  .hero {
    padding: 24px 16px 20px;
    border-radius: 12px;
    margin-bottom: 16px;
  }

  .title {
    font-size: 1.65rem;
    margin-bottom: 8px;
  }

  .subtitle {
    font-size: 0.88rem;
    line-height: 1.5;
  }

  /* 调整双栏卡片间距 */
  .main-grid {
    gap: 14px;
  }

  /* 卡片内边距放小 */
  .card {
    padding: 16px;
    border-radius: 12px;
  }

  .card h2 {
    font-size: 1.05rem;
  }

  /* 移动端文章列表调整 */
  .article-item {
    padding: 11px 12px;
    /* 加高触摸区域，更方便点击 */
  }

  .article-title {
    font-size: 0.88rem;
  }

  /* 移动端无 Hover 态，直接将右侧箭头默认展示为半透明状态 */
  .arrow-icon {
    opacity: 0.5;
    transform: translateX(0);
  }

  .sidebar {
    gap: 14px;
  }
}
</style>
<script setup>
// 导入社交链接组件
import SocialLinks from './SocialLinks.vue';

// 可以在这里定义一些动态数据，比如欢迎语、博客标题等
const blogTitle = "欢迎来到我的技术博客";
const welcomeMessage = "当我不敲代码的时候，我在思考人生 🤔...";
</script>

<template>
    <div class="homepage">
        <!-- 背景图 + 欢迎文字 -->
        <div class="hero">
            <h1 class="title">{{ blogTitle }}</h1>
            <p class="subtitle">{{ welcomeMessage }}</p>
        </div>

        <!-- 博客简介 -->
        <div class="intro">
            <h2>🔥 关于本站</h2>
            <p>这是一个专注于分享技术干货的个人博客，涵盖前端、后端、算法、工具使用等内容。</p>
            <p>希望这里的内容能为你带来帮助，一起成长！</p>
        </div>

        <!-- 最新文章展示 -->
        <div class="recent-posts">
            <h2>📚 最新文章</h2>
            <ul>
                <li>📖 <a href="#">Vue 3 响应式原理详解</a></li>
                <li>📖 <a href="#">Webpack 优化实战指南</a></li>
                <li>📖 <a href="#">TypeScript 高级技巧分享</a></li>
                <li>📖 <a href="#">如何设计一个高可用的微服务架构</a></li>
            </ul>
        </div>

        <!-- 底部关于我 -->
        <div class="about-me">
            <h2>🙋 关于我</h2>
            <p>一名热爱技术的全栈开发者，喜欢分享知识，解决问题。</p>

            <!-- 使用SVG社交链接组件 -->
            <SocialLinks />
        </div>
    </div>
</template>

<style scoped>
/* 背景样式 */
.homepage {
    max-width: 800px;
    margin: 0 auto;
    padding: 20px;
    font-family: "Arial", sans-serif;
    line-height: 1.6;
    color: #333;
}

/* 顶部欢迎区样式 */
.hero {
    text-align: center;
    padding: 50px 20px;
    background: linear-gradient(135deg, #f5dfff, #e0c3fc);
    /* 动漫风渐变色 */
    border-radius: 10px;
    margin-bottom: 30px;
}

.title {
    font-size: 2.5rem;
    margin-bottom: 10px;
    color: #4a154b;
    /* 深紫色，技术感 + 动漫感 */
}

.subtitle {
    font-size: 1.2rem;
    color: #666;
}

/* 简介区样式 */
.intro {
    margin-bottom: 30px;
}

.intro h2 {
    color: #e91e63;
    /* 粉色，突出标题 */
    margin-bottom: 10px;
}

/* 最新文章样式 */
.recent-posts h2 {
    color: #3f51b5;
    /* 蓝色，技术感 */
    margin-bottom: 15px;
}

.recent-posts ul {
    list-style: none;
    padding: 0;
}

.recent-posts li {
    margin-bottom: 10px;
}

.recent-posts a {
    text-decoration: none;
    color: #e91e63;
    /* 粉色链接 */
    transition: color 0.3s;
}

.recent-posts a:hover {
    color: #c2185b;
    /* 深粉色，悬停效果 */
}

/* 关于我模块 */
.about-me {
    margin-top: 40px;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 10px;
    text-align: center;
}

.about-me h2 {
    color: #e91e63;
    /* 粉色标题 */
    margin-bottom: 15px;
}

.about-me p {
    color: #666;
    margin-bottom: 20px;
}
</style>

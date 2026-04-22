<template>
  <div class="social-links">
    <!-- GitHub -->
    <a 
      href="https://github.com/yourusername" 
      target="_blank" 
      rel="noopener noreferrer"
      class="social-link"
    >
      <svg class="social-icon" viewBox="0 0 24 24" width="20" height="20">
        <path d="M12 .3a12.3 12.3 0 0 0-3.8 24c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.5-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.2 1 .1-.8.4-1.2.7-1.5-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.5.1-3 0 0 .9-.3 3.1 1.2a10.8 10.8 0 0 1 5.5 0c2.2-1.5 3.1-1.2 3.1-1.2.6 1.5.2 2.7.1 3 .7.8 1.1 1.8 1.1 3 0 4.3-2.6 5.2-5.1 5.5.4.3.8 1 .8 2v2.2c0 .2.1.5.8.4A12.3 12.3 0 0 0 12 .3z" fill="currentColor"/>
      </svg>
      GitHub
    </a>

    <!-- Gitee -->
    <a 
      href="https://gitee.com/yourusername" 
      target="_blank" 
      rel="noopener noreferrer"
      class="social-link"
    >
      <!-- 移除内联width/height，通过CSS统一控制尺寸 -->
      <svg class="social-icon" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
        <path d="M512 1024C229.222 1024 0 794.778 0 512S229.222 0 512 0s512 229.222 512 512-229.222 512-512 512z m259.149-568.883h-290.74a25.293 25.293 0 0 0-25.292 25.293l-0.026 63.206c0 13.952 11.315 25.293 25.267 25.293h177.024c13.978 0 25.293 11.315 25.293 25.267v12.646a75.853 75.853 0 0 1-75.853 75.853h-240.23a25.293 25.293 0 0 1-25.267-25.293V417.203a75.853 75.853 0 0 1 75.827-75.853h353.946a25.293 25.293 0 0 0 25.267-25.292l0.077-63.207a25.293 25.293 0 0 0-25.268-25.293H417.152a189.62 189.62 0 0 0-189.62 189.645V771.15c0 13.977 11.316 25.293 25.294 25.293h372.94a170.65 170.65 0 0 0 170.65-170.65V480.384a25.293 25.293 0 0 0-25.293-25.267z" fill="#C71D23"/>
      </svg>
      Gitee
    </a>

    <!-- LeetCode (直接使用原始SVG但调整尺寸) -->
    <a 
      href="https://leetcode.cn/u/yourusername/" 
      target="_blank" 
      rel="noopener noreferrer"
      class="social-link"
    >
      <svg class="social-icon" viewBox="0 0 1024 1024" width="20" height="20">
        <path d="M701.28 766.86a58.9 58.9 0 0 1 83.1 83.52l-102.24 102c-94.3 94.16-248 95.52-344 3.16-0.56-0.52-43.26-42.4-184.12-180.54-93.72-92-103.06-238.94-14.88-333.36l164.44-176C391.12 172 552.46 161.68 652.54 242.6l149.34 120.78a58.92 58.92 0 0 1-74 91.76l-149.34-120.78c-52.34-42.34-144-36.52-189.06 11.84l-164.44 176c-42.94 46-38.22 120 11.26 168.54l183.26 179.7c49.86 48 130.48 47.3 179.42-1.58z" fill="#FFA116"/>
        <path d="M452.94 664.7a58.96 58.96 0 0 1 0-118h434a58.96 58.96 0 0 1 0 118z" fill="#B3B3B3"/>
        <path d="M534.22 18.68a58.9 58.9 0 1 1 86 80.56L225.1 522.28c-42.92 46-38.22 120 11.24 168.54l182.46 178.9A58.92 58.92 0 0 1 336.46 954L154.06 775.08c-93.7-92-103.04-238.94-14.84-333.36z" fill="currentColor"/>
      </svg>
      LeetCode
    </a>
  </div>
</template>

<style scoped>
.social-links {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 15px;
}

.social-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 15px;
  background: #f0f0f0;
  border-radius: 20px;
  text-decoration: none;
  color: #333;
  transition: all 0.3s;
}

.social-link:hover {
  background: #e91e63;
  color: white;
  transform: translateY(-3px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.social-icon {
  /* 关键调整：强制统一尺寸 */
  width: 20px !important;
  height: 20px !important;
  fill: currentColor; /* 继承父级颜色 */
}
</style>

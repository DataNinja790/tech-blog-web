import DOMPurify from 'dompurify'

/**
 * 清洗 Markdown 渲染后的 HTML。
 *
 * Markdown 语法本身允许内嵌原始 HTML（CommonMark 的 Raw HTML 规则），
 * md-editor-v3 内部又是 `html: true` + 直接 innerHTML 渲染，
 * 所以文章正文里的 <img onerror> / <svg onload> 这类标签会被浏览器执行。
 *
 * 这里用 DOMPurify 做一层白名单过滤，作为渲染前的最后一道防线。
 * 保留 svg / mathMl 配置，避免把 mermaid、KaTeX 生成的标签洗掉。
 */
export const sanitizeHtml = (html) =>
  DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true, svg: true, mathMl: true },
    ADD_ATTR: ['target', 'rel'],
  })

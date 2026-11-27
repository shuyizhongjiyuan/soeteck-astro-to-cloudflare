import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';

export default defineConfig({
  site: 'https://soeteck.com',
  output: 'static',
  // 并发渲染页面。默认 1（串行）时，1465 个页面每页都要串行等 Content API 响应：
  // 本地实测 2.94 s/页 → 72 分钟；构建机（CF）实测 1.35 s/页 → 30+ 分钟，已两次撞 30 分钟超时。
  // 并发后本地实测 0.61 s/页 → 15.9 分钟（4.6×）。瓶颈是网络等待而非 CPU，故用此选项。
  // 注意：Astro 官方建议仅在无法批处理/缓存 fetch 时使用，且「过高会因内存不足 + JS 单线程反而变慢」；
  // 实际上限由 CMS（单台 VPS）承受力决定，不是 Astro 或构建机。
  build: {
    concurrency: 6,
  },
  adapter: node({ mode: 'standalone' }),
  integrations: [sitemap({
    // 草稿预览路由（draft-mode）不参与静态 sitemap；防御性过滤，防未来回归。
    filter: (page) => !page.includes('/preview'),
  })],
  vite: {
    server: {
      proxy: {
        '/wp-json': {
          target: 'https://cms.soeteck.com',
          changeOrigin: true,
        },
        '/resources': {
          target: 'https://cms.soeteck.com',
          changeOrigin: true,
        },
      },
    },
  },
});

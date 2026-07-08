import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  // 显式把 build.outDir 设成字符串：vite-plugin-pwa 1.3.0 在 Vite 8 下
  // 读取 configResolved 时，build.outDir 尚未规范化，传进来是对象会导致
  // `path.resolve` 抛 "paths[2] must be of type string"。这里给个明确值绕开。
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  plugins: [
    vue(),
    VitePWA({
      // 注册方式：'prompt' 让用户确认更新时机，体验更可控；
      // 'autoUpdate' 则 SW 激活后自动接管页面。
      registerType: "prompt",

      // 自动注入 register SW 的客户端脚本。
      injectRegister: "auto",

      // 开发期也启用 SW，方便在浏览器里直接验证离线/缓存行为。
      devOptions: {
        enabled: true,
        type: "module",
        navigateFallback: "index.html",
      },

      // PWA manifest —— 写到构建产物根目录，由插件自动 link 进 index.html。
      manifest: {
        id: "/",
        name: "小蓝账本",
        short_name: "小蓝账本",
        description:
          "面向学生日常消费管理的本地记账应用，纯前端存储，支持离线使用。",
        lang: "zh-CN",
        dir: "ltr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        theme_color: "#257fd3",
        background_color: "#eaf6ff",
        categories: ["finance", "productivity", "utilities"],
        icons: [
          {
            src: "pwa-icon.svg",
            sizes: "192x192",
            type: "image/svg+xml",
            purpose: "any",
          },
          {
            src: "pwa-icon.svg",
            sizes: "512x512",
            type: "image/svg+xml",
            purpose: "any",
          },
          {
            src: "pwa-maskable-icon.svg",
            sizes: "512x512",
            type: "image/svg+xml",
            purpose: "maskable",
          },
        ],
      },

      // Workbox 缓存策略。
      // 小蓝账本是纯本地存储，记账数据走 localStorage，没有后端接口要代理，
      // 所以缓存对象主要是构建产物 + 静态资源；下面这套策略正好可以
      // 当作"离线能力 + 缓存策略选择"在面试里展开讲。
      workbox: {
        // 预缓存构建产物（HTML / JS / CSS / 图标等）。
        globPatterns: ["**/*.{js,css,html,svg,png,ico,webmanifest}"],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false,

        // SPA 路由 fallback：未匹配到任何静态资源时回 index.html，
        // 这样 /records、/stats 等深链刷新/离线访问都不会 404。
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/api\//],

        // 运行时缓存：对纯静态 SPA 来说非必需，但写出来能体现策略选择。
        runtimeCaching: [
          {
            // 字体文件：CacheFirst，长期复用，离线时仍可正常渲染。
            urlPattern: /\.(?:woff2?|ttf|otf|eot)$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "fonts-cache",
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365, // 1 年
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // 图片资源：CacheFirst，命中即用，回源兜底。
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "images-cache",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 天
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // 页面导航：NetworkFirst，优先拿最新版本，离线回退缓存。
            urlPattern: ({ request }) => request.mode === "navigate",
            handler: "NetworkFirst",
            options: {
              cacheName: "pages-cache",
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 7, // 7 天
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },

      // 构建期默认生成 sw.js / registerSW.js / manifest.webmanifest，
      // 这里不覆盖 filename，沿用插件默认值即可。
    }),
  ],
});
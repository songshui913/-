# 小蓝账本

小蓝账本是一款面向学生日常消费管理的移动端 Web App。项目围绕快速记账、预算管理、明细筛选、周期统计、分类维护和本地数据备份，完整跑通一个轻量账本的核心使用闭环。

## 项目截图

| 首页 | 记一笔 | 明细 |
| --- | --- | --- |
| ![首页](docs/screenshots/home.png) | ![记一笔](docs/screenshots/entry.png) | ![明细](docs/screenshots/records.png) |

| 统计 | 设置 |
| --- | --- |
| ![统计](docs/screenshots/stats.png) | ![设置](docs/screenshots/settings.png) |

## 技术栈

- Vue 3
- Vite
- Pinia
- Vue Router
- localStorage
- @lucide/vue
- vite-plugin-pwa（Service Worker + manifest，离线可用 / 可安装）
- 原生 CSS 移动端响应式布局

## 核心功能

- 记账录入：支持金额、日期、分类、备注和必要/非必要消费类型。
- 一句话记账：基于正则和关键词规则解析消费描述，自动回填表单后由用户确认保存。
- 明细管理：支持消费记录新增、编辑、删除、关键词搜索、分类/类型组合筛选和排序。
- 预算管理：支持周预算、月预算、年预算单独设置。
- 周/月/年统计：按周期切换统计总支出、预算进度、分类支出、消费趋势和消费类型分布。
- 分类维护：支持新增和编辑自定义分类，并通过色块选择分类颜色。
- 金额精度：内部以“分”为单位保存和汇总金额，展示时再格式化为“元”，避免浮点数加减导致的金额误差。
- 本地持久化：消费记录、分类、预算通过 localStorage 保存，支持版本迁移和异常提示。
- 数据备份：支持导出备份文件、选择本地 JSON 文件导入，并可清空消费记录或重置演示数据。
- PWA 离线能力：基于 `vite-plugin-pwa` 生成 manifest 与 Service Worker，预缓存构建产物，支持"添加到主屏幕"和断网访问。
- 更新与离线提示：内置 `PwaUpdatePrompt` 组件，在新版本可用时给出"刷新"提示，首次缓存完成时给出"已可离线使用"提示。

## 项目亮点

- 使用 Pinia 将消费记录、分类、预算和应用级备份逻辑拆分到独立 store，页面通过组合式 API 获取状态和派生数据。
- 统计页基于当前周期动态计算筛选范围，支持周、月、年三种维度，趋势图会随周期切换自动调整。
- 明细页实现关键词搜索、分类筛选、消费类型筛选和排序组合，提升记录查找效率。
- 面向几百到上千条本地记录做性能优化：明细搜索加入防抖并缓存搜索索引，统计页通过单次遍历生成总额、分类、趋势和类型分布，减少重复计算。
- 消费金额在写入 store 前转换为整数分，统计、排序和预算进度都基于整数计算，规避 `0.1 + 0.2` 这类精度问题。
- 一句话记账保留在前端实现，使用规则解析金额、日期、分类和消费类型，功能轻量且可降级。
- 本地数据带版本迁移逻辑，兼容旧分类、旧预算和旧消费类型字段，减少本地数据结构升级带来的风险。
- PWA 缓存策略：`precache` 构建产物保证离线可打开；导航请求使用 `NetworkFirst`（3 秒超时兜底缓存）保证最新版本优先；字体走 `CacheFirst` 长期复用，图片走 `CacheFirst` + 30 天过期，纯前端 SPA 不需要给 API 加代理策略。

## 本地运行

```bash
npm install
npm run dev:local
```

浏览器打开：

```text
http://localhost:8085
```

## 构建检查

```bash
npm run build
```

构建产物中包含 PWA 相关文件：

- `dist/manifest.webmanifest` —— 应用清单（name / theme_color / icons 等）。
- `dist/sw.js` + `dist/workbox-*.js` —— Service Worker 与 Workbox runtime。
- `dist/registerSW.js`（自动注入） —— 客户端注册脚本。

部署到 Vercel / Netlify 后可直接 "添加到主屏幕"；首次访问完成后即可离线使用。

## 离线与缓存策略

| 资源类型 | 策略 | 说明 |
| --- | --- | --- |
| 构建产物（HTML/JS/CSS/icons） | `precache` | 发布时打进 SW，首次访问即可离线打开。 |
| 页面导航（`request.mode === "navigate"`） | `NetworkFirst`（3s 超时） | 优先拿最新版本，断网或超时回退缓存。 |
| 字体（woff/woff2/ttf/otf） | `CacheFirst`（1 年过期） | 字体基本不变，长期复用收益高。 |
| 图片（png/jpg/svg/...） | `CacheFirst`（30 天过期） | 复用概率高，过期时间保守一些避免膨胀。 |

> 应用本身没有后端接口，所有数据都在 `localStorage` 里，所以无需为 API 设计单独的 runtime caching 策略——这也是 PWA 与"纯本地存储应用"最自然的组合方式。

## 部署说明

项目可部署到 Vercel 或 Netlify。构建命令为 `npm run build`，输出目录为 `dist`。仓库已包含 SPA 路由回退配置，部署后刷新 `/records`、`/stats`、`/settings` 等页面不会出现 404。

## 目录结构

```text
src/
  components/     通用组件
  data/           默认分类和演示消费数据
  router/         页面路由
  stores/         Pinia 状态管理
  utils/          日期、金额、本地存储和一句话记账解析
  views/          首页、记账、明细、统计、设置页面
```

## 项目总结

小蓝账本完整实现了移动端个人账本的核心流程，重点覆盖本地数据持久化、周期统计、金额精度处理、明细筛选搜索和备份恢复。项目适合作为 Vue 3 + Pinia 状态管理、前端数据建模和移动端交互设计的练习项目。

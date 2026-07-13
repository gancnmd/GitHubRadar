# Changelog

All notable changes to GitHubRadar will be documented in this file.

## [0.9.0] - 2026-07-13

### Added
- 多端打包支持：electron-builder Windows NSIS 安装包
- Capacitor Android 项目（@capacitor/core + @capacitor/cli + @capacitor/android）
- 完整 README.md 文档（8 Phase 特性 / 技术栈 / 快速上手 / 项目结构）
- CHANGELOG.md 版本变更日志

### Changed
- 代码质量优化：清理所有未使用 import（ThemeState / Lang / getCacheAge）
- useAutoRefresh localStorage 初始读取增加 try-catch
- package.json version 从 1.0.0 修正为 0.9.0
- .gitignore 添加 android/ 排除规则

### Fixed
- 全量 useEffect cleanup 完整性验证通过
- 所有 async 函数错误处理完整
- 所有 localStorage 读写均含 try-catch 保护

## [0.8.0] - 2026-07-13

### Added
- 主题系统：暗色/亮色/自定义三模式，5 种品牌色（Indigo / Emerald / Rose / Amber / Cyan）
- 通知订阅：Web Notification API，5 类分类，每日 18:00 Top 3 推送
- Electron 自动更新：electron-updater 集成 GitHub Releases，底部提示条
- PWA 渐进式 Web 应用：vite-plugin-pwa + Service Worker（Stale-While-Revalidate）

### Changed
- CSS 变量 --color-* 全局注入，所有组件自动响应主题切换
- meta theme-color 跟随品牌色变化
- 粒子背景颜色、徽章金属色跟随品牌色变化

## [0.7.0] - 2026-07-12

### Added
- 启动闪屏动画（300 粒子汇聚效果 + 进度条）
- 项目对比 Modal（表格视图，自动高亮最大/最小值）
- 分享卡片生成（Canvas PNG，含项目名/描述/Star数/趋势数据）
- PWA Service Worker 离线缓存

### Changed
- 项目卡片重构：TiltCard 3D 倾斜 + 鼠标光晕 + ContextMenu 右键菜单
- 滚动性能优化：react-window 虚拟列表 + ProjectCard memo
- ErrorBoundary 全局错误捕获

## [0.6.0] - 2026-07-12

### Added
- 项目详情滑出面板（Star 趋势柱状图 / 四维热度 / Topics / Meta）
- Sparkline 迷你折线图组件
- 语言分布环形图（SVG 10 种语言色 + 悬停提示）
- GitHub 全局搜索（GitHub API + 403 限流处理）
- 工具栏搜索框 + 快捷键 G 切换搜索模式

## [0.5.0] - 2026-07-11

### Added
- 离线缓存（localStorage 持久化 TrendingData）
- 30 分钟自动轮询刷新
- 数据归档功能（每月自动导出 JSON）
- 重新加载按钮 + 手动刷新

## [0.4.0] - 2026-07-11

### Added
- 粒子背景引擎（Canvas 60 粒子 + 连线 + 颜色渐变过渡）
- 项目卡片入场动画（staggerChildren + 视差滚动）
- 全局切换动画（AnimatePresence + layout 动画）
- 擦玻璃模糊背景效果

## [0.3.0] - 2026-07-10

### Added
- 排序切换（7 种维度 + Tab 动画指示器）
- 排序下拉菜单（移动端适配）
- 数据面板（总项目数 / 平均星数 / 语言分布）
- 排名徽章（金属色渐变 + 发光效果）

## [0.2.0] - 2026-07-10

### Added
- 键盘快捷键（R / 1-5 / / / Esc / B / ?）
- 收藏夹系统（localStorage 持久化 + 自定义排序 + 拖拽重排）
- 右键上下文菜单（复制 clone 命令 / 打开 GitHub / 收藏 / 对比）
- 中英文国际化（Ctrl+Shift+L 切换）

## [0.1.0] - 2026-07-09

### Added
- Electron + React + Vite + TypeScript 项目脚手架
- 模拟数据加载（16 个项目，覆盖 8 种语言）
- 项目卡片组件（Star 数 / 语言标签 / 话题标签）
- 分页加载 + Skeleton 骨架屏
- 暗色主题基础样式

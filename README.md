# GitHubRadar

GitHub 前沿科技雷达 - 实时追踪最新开源项目与技术趋势。

一个跨平台桌面应用，让你像看股票行情一样追踪 GitHub 热门项目，第一时间发现前沿技术。

## 核心特性（8 Phase）

### Phase 1：智能仪表盘
- 7 种排序维度（今日最热 / 黑马 / 本周飙升 / 月度黑马 / 按星数 / 按增速 / 按复刻数）
- 实时概览数据面板（总项目数 / 平均星数 / 语言分布 / 热门话题）

### Phase 2：多维度交互
- 键盘快捷键支持（R 刷新 / 1-5 排序 / / 搜索 / Esc 关闭）
- 收藏夹管理（本地持久化 + 自定义排序）
- 右键上下文菜单（复制命令 / 打开主页 / 对比）
- 中英文切换（Ctrl+Shift+L）

### Phase 3：多维数据增强
- Sparkline 趋势折线图
- 语言分布环形图
- 四维热度指标（总星/今日/本周/本月）
- 项目详情面板（滑出式侧栏）

### Phase 4：华丽动画系统
- framer-motion 动效驱动
- 粒子背景引擎（Canvas 60 帧）
- TiltCard 3D 倾斜卡牌
- 启动闪屏动画（粒子汇聚）

### Phase 5：数据持久化
- 离线缓存（localStorage + Service Worker）
- 自动刷新（30 分钟轮询）
- 数据归档（每月自动导出 JSON）

### Phase 6：自动更新与分享
- 分享卡片生成（Canvas PNG）
- 项目对比 Modal
- 滚动性能优化（react-window + memo）
- 错误边界保护

### Phase 7：平台能力与主题
- 主题系统（暗色/亮色/自定义 5 种品牌色）
- 通知订阅（每日 18:00 Top 3 推送）
- Electron 自动更新（GitHub Releases 检测）
- PWA 渐进式 Web 应用（离线可访问）

### Phase 8：最终优化与多端打包
- 代码质量优化（0 未使用导入 / complete useEffect cleanup / async 错误处理 / localStorage try-catch）
- 多端打包：Windows NSIS（.exe）/ Android（Capacitor）
- 完整 README + CHANGELOG
- Git 规范发布（commit + tag + push）

## 技术栈

| 层 | 技术 |
|---|---|
| 框架 | Electron 43 + React 19 + TypeScript 7 |
| 构建 | Vite 8 |
| 样式 | TailwindCSS v4 |
| 动效 | framer-motion 12 |
| PWA | vite-plugin-pwa（SW + Manifest） |
| 桌面打包 | electron-builder（NSIS / dmg / AppImage） |
| 移动端打包 | Capacitor（Android） |
| 自动更新 | electron-updater（GitHub Releases） |

## 快速上手

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 类型检查
npm run lint

# Windows 打包
npm run build:win

# Android 打包（需先安装 Android Studio）
npm run build:android
```

## 打包产物

| 命令 | 产物 |
|---|---|
| `npm run build:win` | `dist/GitHubRadar-0.9.0-Setup.exe` |
| `npm run build:android` | `android/app/build/outputs/apk/debug/app-debug.apk` |

## 项目结构

```
GitHubRadar/
├── src/
│   ├── main/           # Electron 主进程
│   │   ├── index.ts
│   │   ├── auto-updater.ts
│   │   ├── ipc-handlers.ts
│   │   └── services/
│   ├── preload/        # 预加载脚本
│   └── renderer/       # React 渲染进程
│       ├── App.tsx
│       ├── components/ # 14 个组件
│       ├── hooks/      # 8 个自定义 Hook
│       ├── data/       # 数据层
│       ├── i18n/       # 国际化
│       └── styles/     # 全局样式
├── electron-builder.yml
├── capacitor.config.json
├── vite.config.ts
└── package.json
```

## 许可证

MIT

---

![screenshot-placeholder](screenshots/app-dark.png)

<!-- 截图建议：亮色主题 / 暗色主题 / 详情面板 / 分享卡片 -->

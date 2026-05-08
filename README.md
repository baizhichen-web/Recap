# 阅读回顾工具 - Reading Reviewer

利用 AI 等待的碎片时间，回顾阅读过的书籍，生成知识卡片。

## 技术栈

- **Tauri v2** - 轻量级桌面应用框架
- **React 18** - 前端框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架
- **Zustand** - 状态管理

## 功能特性

- [x] 悬浮窗/桌面应用形式
- [x] 本地书籍目录扫描（支持 PDF/EPUB/MOBI/TXT/MD 等）
- [x] 文件拖拽导入
- [x] 知识卡片展示（翻转动画）
- [x] 标记已掌握
- [x] 本地数据持久化
- [x] 与 bAI 知识库集成预留
- [ ] AI 自动生成知识卡片（待实现）

## 开发

```bash
# 安装依赖
npm install

# 开发模式运行
npm run tauri:dev

# 构建发布版本
npm run tauri:build
```

## 项目结构

```
reading-reviewer/
├── src/                 # React 前端代码
│   ├── components/      # 组件
│   ├── pages/          # 页面
│   ├── store/          # Zustand 状态管理
│   ├── types/          # TypeScript 类型
│   └── utils/          # 工具函数
├── src-tauri/          # Rust 后端代码
│   └── src/main.rs     # 主入口和 API 实现
└── ...
```

## 注意事项

1. UI 保持简单，方便后续设计修改
2. 数据存储在用户目录下的 `.reading-reviewer` 文件夹
3. 支持 PDF/EPUB 等常见电子书格式

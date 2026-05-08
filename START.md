# 项目启动指南

## 前置条件

1. **Node.js** - 已安装 (当前环境已具备)
2. **Rust** - 需要安装，用于编译 Tauri
   - Windows: 访问 https://www.rust-lang.org/tools/install 下载安装
   - 安装后重启终端

## 步骤

### 1. 安装 Rust (如果尚未安装)

下载并运行 https://www.rust-lang.org/tools/install 的安装程序

### 2. 初始化 Tauri (仅首次)

```bash
cd studio/projects/ai-collab-flow/reading-reviewer
npm run tauri init
```

或者跳过，因为我们已经创建了基础结构

### 3. 开发模式运行

```bash
npm run tauri:dev
```

这将：
- 启动 Vite 开发服务器
- 启动 Tauri 窗口
- 开启热重载

### 4. 构建发布版本

```bash
npm run tauri:build
```

构建产物在 `src-tauri/target/release/` 目录

## 当前项目状态

✅ **已完成：**
- Tauri + React 项目结构
- 本地文件系统 API
- 书籍目录扫描 (PDF/EPUB/MOBI/TXT/MD)
- 拖拽导入功能
- 知识卡片展示与翻转
- 标记已掌握
- 简洁的 UI (方便后续设计)
- 数据持久化 (本地 JSON)
- 设置页面 (目录选择)

⏳ **待实现：**
- 与 bAI 知识库集成
- AI 自动生成知识卡片
- 完善的添加书籍/卡片 UI
- 应用图标

## 目录结构

```
reading-reviewer/
├── src/                      # React 前端
│   ├── components/           # 组件
│   ├── store/               # Zustand 状态
│   ├── types/               # TS 类型
│   └── utils/               # 工具函数
├── src-tauri/               # Rust 后端
│   ├── src/main.rs          # 核心后端代码
│   └── tauri.conf.json      # Tauri 配置
└── package.json
```

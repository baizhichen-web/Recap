# Tauri 开发环境配置指南

## 问题诊断

Tauri 需要 Visual Studio Build Tools 来编译 Rust 代码。错误 `link.exe not found` 表示编译器工具链未正确配置。

## 解决方案

### 方案 1：使用 Developer Command Prompt（推荐）

**步骤：**

1. **打开正确的方法**
   - 按 `Win` 键
   - 搜索 `x64 Native Tools Command Prompt for VS 2022`
   - 如果没有，搜索 `Developer Command Prompt for VS 2022`

2. **在命令行中运行**
   ```cmd
   cd "e:\Desktop\AI_itself\workspace_with_aiworkspace_with_ai\studio\projects\ai-collab-flow\reading-reviewer"
   npm run tauri:dev
   ```

### 方案 2：安装 Visual Studio Build Tools

**如果方案 1 不成功，按以下步骤安装：**

1. **下载安装程序**
   - 访问：https://visualstudio.microsoft.com/downloads/
   - 向下滚动到 "Tools for Visual Studio"
   - 下载 "Build Tools for Visual Studio 2022"

2. **安装过程**
   - 运行安装程序
   - 选择 **"使用 C++ 的桌面开发"** (Desktop development with C++)
   - 确保勾选：
     - ✓ MSVC v143 - VS 2022 C++ x64/x86 生成工具
     - ✓ Windows 11 SDK (或 Windows 10 SDK)
   - 安装大小：约 6-8 GB

3. **验证安装**
   - 安装完成后
   - 打开 `x64 Native Tools Command Prompt for VS 2022`
   - 运行：
     ```cmd
     cl.exe
     ```
   - 应该显示编译器版本信息

### 方案 3：使用一键启动脚本

我已经创建了 `start-tauri.bat` 脚本，它会：
- 自动查找 Visual Studio Build Tools
- 配置必要的环境变量
- 启动 Tauri 开发服务器

**使用方式：**
1. 在文件资源管理器中打开
2. 双击 `start-tauri.bat`

## 验证配置

在 Developer Command Prompt 中运行：

```cmd
rustc --version
cargo --version
cl.exe
```

应该看到：
- Rust 版本信息
- MSVC 编译器版本信息

## 常见问题

### Q: 找不到 "x64 Native Tools Command Prompt"
A: 
- 确保已安装 Visual Studio Build Tools 2022
- 在开始菜单搜索 "Developer" 或 "x64"

### Q: cl.exe 可以运行，但 npm run tauri:dev 仍然失败
A: 
- 确保在 Developer Command Prompt 中运行 npm 命令
- 普通 PowerShell/CMD 可能没有配置环境变量

### Q: 安装后仍然报错
A:
- 重启电脑（确保环境变量生效）
- 重新打开 Developer Command Prompt

## 项目状态

- ✅ Rust 已安装（1.95.0）
- ⏳ Visual Studio Build Tools（待配置）
- ⏳ Tauri 编译（待配置）

## 下一步

配置完成后，运行：

```cmd
npm run tauri:dev
```

这将启动完整的 Tauri 桌面应用，支持：
- 本地文件访问
- Obsidian Vault 集成
- 原生窗口管理
- 系统级功能

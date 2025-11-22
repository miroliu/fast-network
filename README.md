# 网络学习平台 - 从入门到精通

一个现代化的网络知识学习平台，通过可视化图表和互动演示，帮助用户快速掌握网络知识。

## ✨ 特性

- 📚 **系统化学习路径** - 从基础概念到高级应用，循序渐进
- 🎨 **可视化图表** - 直观展示OSI模型、网络拓扑等复杂概念
- 🎮 **互动演示** - 动态演示数据包流动、网络通信过程
- 🧠 **知识测验** - 通过测验巩固所学知识
- 📱 **响应式设计** - 支持桌面和移动设备
- 🎯 **现代化UI** - 美观的用户界面，优秀的用户体验

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 `http://localhost:3000` 启动

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 📖 功能模块

### 1. OSI七层模型
- 详细展示OSI模型的每一层
- 点击查看各层的功能描述和典型协议
- 数据封装/解封装过程演示

### 2. TCP/IP协议栈
- TCP/IP四层模型详解
- 与OSI模型对比
- 核心协议（TCP、UDP、IP）详细介绍

### 3. 网络拓扑
- 可视化展示不同网络拓扑结构
- 支持星型、总线型、环型、网状拓扑
- 可拖拽的交互式网络图
- 拓扑特点和应用场景说明

### 4. 数据包流动
- 动态演示数据包在网络中的传输
- 展示数据封装过程
- 可视化路由和转发过程

### 5. 网络协议
- 详细介绍各种网络协议
- HTTP、HTTPS、TCP、UDP、IP、DNS等
- 协议特性、应用场景对比

### 6. 知识测验
- 10道精选网络知识题目
- 实时反馈和详细解析
- 进度跟踪和成绩统计

## 🛠️ 技术栈

- **React 18** - 用户界面框架
- **TypeScript** - 类型安全
- **Vite** - 快速构建工具
- **React Router** - 路由管理
- **D3.js** - 数据可视化
- **Framer Motion** - 动画效果
- **Lucide React** - 图标库

## 📁 项目结构

```
Fast-network/
├── src/
│   ├── components/      # 公共组件
│   │   ├── Layout.tsx   # 布局组件
│   │   └── Layout.css
│   ├── pages/           # 页面组件
│   │   ├── Home.tsx     # 首页
│   │   ├── OSIModel.tsx # OSI模型
│   │   ├── TCPIP.tsx    # TCP/IP
│   │   ├── NetworkTopology.tsx  # 网络拓扑
│   │   ├── PacketFlow.tsx       # 数据包流动
│   │   ├── Protocols.tsx        # 网络协议
│   │   └── Quiz.tsx             # 知识测验
│   ├── App.tsx          # 主应用
│   ├── main.tsx         # 入口文件
│   └── index.css        # 全局样式
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 🎓 学习路径

1. **基础概念** - 从OSI模型和TCP/IP协议栈开始
2. **网络结构** - 了解网络拓扑和数据包传输
3. **协议深入** - 学习各种网络协议的工作原理
4. **实践测试** - 通过测验巩固所学知识

## 📝 开发说明

### 添加新内容

- 在 `src/pages/` 目录下创建新页面组件
- 在 `src/App.tsx` 中添加路由
- 在 `src/components/Layout.tsx` 中添加导航项

### 样式定制

- 全局样式变量定义在 `src/index.css` 的 `:root` 中
- 各页面样式在对应的 `.css` 文件中

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🙏 致谢

感谢所有为网络教育做出贡献的开发者！

---

**让网络知识学习变得简单有趣！** 🚀


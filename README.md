# 🔮 AI占卜师 - 神秘学风格数字人

> 基于魔珐星云3D数字人技术的AI占卜师，支持自定义知识库和RAG向量检索。

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E=18.0.0-brightgreen)](https://nodejs.org)

## ✨ 功能特性

| 功能 | 描述 |
|------|------|
| 🃏 **塔罗占卜** | 支持单张/三张/凯尔特十字等多种牌阵 |
| 📚 **知识库** | 支持上传 txt/md/pdf 格式的占卜资料 |
| 🧠 **RAG检索** | 智能召回相关知识，增强解读准确性 |
| 🤖 **3D数字人** | 魔珐星云驱动的神秘学风格数字人 |
| 💬 **流式对话** | 实时流式输出，数字人同步讲解 |
| 🎨 **神秘UI** | 星空背景、星座元素等视觉效果 |

## 🚀 快速开始

### 1️⃣ 克隆项目

```bash
git clone https://github.com/pickstar-2002/fortune-teller.git
cd fortune-teller
```

### 2️⃣ 安装依赖

```bash
npm install
```

### 3️⃣ 启动服务

```bash
npm run dev
```

启动成功后会看到：

```
╔════════════════════════════════════════════════════════════╗
║          🔮 AI占卜师 - 统一服务已启动                       ║
╠════════════════════════════════════════════════════════════╣
║  📍 地址: http://localhost:5176
║  🌐 前端: http://localhost:5176/
║  🔧 API:  http://localhost:5176/api/*
║  📚 知识库: /api/knowledge/*
║  🃏 塔罗牌: /api/tarot/*
║  💬 对话: /api/chat, /api/chat-rag
╚════════════════════════════════════════════════════════════╝
```

### 4️⃣ 访问应用

在浏览器中打开：**http://localhost:5176**

## 📖 使用说明

### 首次使用

1. **配置密钥**（可选）
   - 项目已内置演示密钥，可直接体验
   - 如需使用自己的密钥，点击设置按钮配置：
     - **ModelScope API Key**: [获取地址](https://modelscope.cn/)
     - **星云 App ID/Secret**: [获取地址](https://nebula.xingyun3d.com/)

2. **连接数字人**
   - 点击"连接数字人"按钮
   - 等待数字人资源加载完成

3. **开始占卜**
   - 选择牌阵类型
   - 抽取塔罗牌
   - 输入问题（可选）
   - 获得AI解读

### 知识库功能

1. 点击"知识库管理"
2. 上传占卜相关文件（txt/md/pdf）
3. 系统自动向量化并建立索引
4. 占卜时会自动召回相关知识

## 🛠️ 技术栈

### 前端
```yaml
框架: React 18.x + TypeScript
构建: Vite 5.x
状态: Zustand
样式: TailwindCSS
```

### 后端
```yaml
运行时: Node.js 18.x
框架: Express + TypeScript
```

### AI服务
```yaml
对话模型: Qwen/Qwen3-VL-235B-A22B-Instruct
嵌入模型: Qwen/Qwen3-Embedding-8B
提供商: 魔搭社区 (ModelScope)
```

### 数字人
```yaml
SDK: 魔珐星云具身驱动SDK
版本: 0.1.0-alpha.72
```

## 📁 项目结构

```
fortune-teller/
├── src/
│   ├── client/              # 前端代码
│   │   ├── components/      # React组件
│   │   │   ├── Avatar/      # 数字人相关
│   │   │   ├── Chat/        # 对话相关
│   │   │   ├── Tarot/       # 塔罗牌相关
│   │   │   └── Knowledge/   # 知识库相关
│   │   ├── store/           # Zustand状态管理
│   │   ├── services/        # API服务
│   │   └── App.tsx          # 主应用
│   │
│   ├── server/              # 后端代码
│   │   ├── routes/          # API路由
│   │   ├── services/        # 业务服务
│   │   ├── utils/           # 工具函数
│   │   └── main.ts          # 入口文件
│   │
│   └── data/                # 数据文件
│       ├── tarot/           # 塔罗牌数据
│       ├── knowledge/       # 知识库数据
│       └── uploads/         # 用户上传
│
├── public/                  # 静态资源
├── .env.server             # 后端环境变量（已配置）
├── .env.example            # 环境变量示例
└── README.md               # 本文件
```

## ⚙️ 配置说明

项目已包含内置演示密钥，直接运行即可使用。

如需自定义配置，编辑 `.env.server` 文件：

```bash
# 服务器配置
PORT=5176
NODE_ENV=development

# 魔搭AI配置
MODELSCOPE_API_KEY=your_api_key_here
MODELSCOPE_BASE_URL=https://api-inference.modelscope.cn/v1
MODELSCOPE_CHAT_MODEL=Qwen/Qwen3-VL-235B-A22B-Instruct
MODELSCOPE_EMBEDDING_MODEL=Qwen/Qwen3-Embedding-8B

# 向量化配置
CHUNK_SIZE=800
CHUNK_OVERLAP=150
TOP_K_RETRIEVAL=5
SIMILARITY_THRESHOLD=0.6

# 文件上传配置
UPLOAD_DIR=./src/data/uploads
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=.txt,.md,.pdf
```

## 🔑 获取API密钥

### ModelScope API Key
1. 访问 [ModelScope](https://modelscope.cn/)
2. 登录/注册账号
3. 进入个人中心 → 阿里云PAI-授权Token管理
4. 创建新的Token

### 星云 App ID/Secret
1. 访问 [魔珐星云](https://nebula.xingyun3d.com/)
2. 登录/注册账号
3. 进入应用管理 → 创建应用
4. 获取 App ID 和 App Secret

## 📝 开发命令

```bash
# 安装依赖
npm install

# 启动开发环境
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

## 🌐 部署

### 生产环境构建

```bash
# 构建前端
npm run build

# 启动后端（使用PM2）
pm2 start src/server/main.ts --name fortune-teller
```

### 环境要求

- Node.js >= 18.x
- npm >= 9.x
- 现代浏览器（Chrome 90+, Firefox 88+, Safari 14+）

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🔗 相关链接

- [魔搭社区](https://modelscope.cn/)
- [魔珐星云](https://nebula.xingyun3d.com/)
- [项目文档](./CLAUDE.md)

---

<div align="center">

**🔮 用AI点亮神秘之路 🔮**

Made with ❤️ by [pickstar-2002](https://github.com/pickstar-2002)

</div>

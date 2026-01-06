# AI占卜师 - 开发文档

## 文档信息

| 项目 | 内容 |
|------|------|
| 项目名称 | AI占卜师 - 神秘学风格数字人 |
| 赛道 | AI 创意 / 灵感交互 |
| 方向 | AI占卜师：神秘学风格，提供卡牌解读与心理按摩 |
| 文档版本 | v2.2 |
| 创建日期 | 2025-12-31 |
| 最后更新 | 2026-01-05 |

---

## 目录

1. [项目进度](#项目进度)
2. [项目简介](#项目简介)
3. [技术栈](#技术栈)
4. [技术架构](#技术架构)
5. [目录结构](#目录结构)
6. [环境配置](#环境配置)
7. [核心功能](#核心功能)
   - 7.1 密钥管理
   - 7.2 [NEW v2.2] 数字人连接管理（基于官方文档完整实现）
   - 7.3 塔罗抽牌系统
   - 7.4 AI占卜解读
   - 7.5 魔搭社区两个AI模型的完整实现
   - 7.6 [UPDATED v2.2] 数字人流式说话 + AI富文本流式输出
   - 7.7 神秘学UI设计
8. [知识库系统](#知识库系统)
9. [密钥管理](#密钥管理)
10. [部署说明](#部署说明)

---

## 项目进度

### 待开发 ⏳

| 模块 | 功能 | 状态 |
|------|------|------|
| 项目基础 | 项目初始化、配置文件 | ⏳ |
| 前端 | React + Vite + TypeScript + TailwindCSS | ⏳ |
| 前端状态管理 | Zustand (chatStore, tarotStore, keyStore, kbStore) | ⏳ |
| 前端组件 | AvatarContainer, AvatarController, ChatInput, TarotCardSelector | ⏳ |
| 密钥管理 | KeyInputModal 弹窗，localStorage 持久化 | ⏳ |
| 后端 | Express + TypeScript | ⏳ |
| AI服务 | ModelScope 集成，流式对话 | ⏳ |
| 向量服务 | Qwen3-Embedding-8B 向量化与检索 | ⏳ |
| 知识库管理 | 文件上传、分割、向量化、存储 | ⏳ |
| RAG检索 | 相似度计算、上下文召回 | ⏳ |
| 塔罗系统 | 78张塔罗牌数据库，多种牌阵选择 | ⏳ |
| 占卜解读 | AI驱动的牌义解读与心理按摩 | ⏳ |
| 神秘学UI | 星空、星座、神秘符号等视觉元素 | ⏳ |

---

## 项目简介

### 项目描述

基于魔珐星云3D数字人技术，打造一个神秘学风格的AI占卜师。用户可以通过抽取塔罗牌，获得AI数字人驱动的个性化解读与心理按摩。支持用户上传自定义知识库（如占卜案例、解牌经验、神秘学资料等），通过向量检索增强占卜解读的准确性和个性化。

### 核心功能

| 模块 | 功能描述 |
|------|----------|
| **密钥管理** | 首次访问引导用户配置密钥，支持使用内置演示密钥 |
| **数字人连接** | 手动控制数字人连接与断开，避免不必要的积分消耗 |
| **知识库上传** | 支持 txt、md、pdf 等格式文件上传，自动向量化存储 |
| **向量检索** | 基于用户问题检索相关知识库内容，增强解读准确性 |
| **塔罗抽牌** | 支持多种牌阵（单张、三张、凯尔特十字等） |
| **AI解读** | 基于抽取的牌，结合知识库进行个性化解读 |
| **心理按摩** | 温暖的心理支持话语，缓解焦虑、提供正能量 |
| **神秘学UI** | 星空背景、星座元素、神秘符号等视觉效果 |
| **占卜历史** | 保存用户的占卜记录，可回溯查看 |

### 技术亮点

- 魔珐星云3D数字人（神秘学装扮，神秘感十足）
- 魔搭社区 Qwen3-VL-235B（支持视觉理解，解读更精准）
- 密钥管理（支持自定义密钥或使用内置演示密钥）
- **用户自定义知识库**（支持上传文件，自动向量化）
- **RAG向量检索**（Qwen3-Embedding-8B，智能召回相关知识）
- 完整的78张塔罗牌数据库
- 多种经典牌阵选择
- 神秘学风格UI设计
- 占卜记录本地持久化

---

## 技术栈

### 前端技术栈

```yaml
框架: React 18.x + TypeScript
构建工具: Vite 5.x
状态管理: Zustand
样式方案: TailwindCSS
HTTP客户端: Fetch API
文件上传: FormData API
其他: 无额外UI库依赖
```

### 后端技术栈

```yaml
运行环境: Node.js 18.x
框架: Express + TypeScript
AI服务: 魔搭社区 (ModelScope)
对话模型: Qwen/Qwen3-VL-235B-A22B-Instruct
嵌入模型: Qwen/Qwen3-Embedding-8B
文件处理: multer (文件上传), pdf-parse (PDF解析)
文本处理: 自然语言分割、重叠窗口
向量计算: 余弦相似度
其他: cors, dotenv
```

### 具身驱动SDK

```yaml
SDK名称: 魔珐星云具身驱动SDK
版本: 0.1.0-alpha.72
接入方式: JavaScript CDN
CDN地址: https://media.xingyun3d.com/xingyun3d/general/litesdk/xmovAvatar@latest.js
```

### ModelScope API配置

```yaml
Base URL: https://api-inference.modelscope.cn/v1
对话模型: Qwen/Qwen3-VL-235B-A22B-Instruct
嵌入模型: Qwen/Qwen3-Embedding-8B
认证方式: Bearer Token (API Key)
```

---

## 技术架构

### 系统架构图

```
┌────────────────────────────────────────────────────────────────────┐
│                          客户端层 (Browser)                         │
├────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │  React UI    │  │  星云SDK层   │  │  状态管理    │             │
│  │              │  │              │  │  (Zustand)   │             │
│  │ - 塔罗抽牌   │◄─┤ - 3D数字人   │◄─┤              │             │
│  │ - 占卜解读   │  │ - 神秘语音   │  │ - 对话历史   │             │
│  │ - 知识库管理 │  │ - 动作控制   │  │ - 知识库数据 │             │
│  │ - 文件上传   │  │ - 连接管理   │  │ - 密钥存储   │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└────────────────────────────────────────────────────────────────────┘
                                  │
                                  │ HTTP/WebSocket
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│                          服务端层 (Node.js)                         │
├────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │  API服务     │  │  AI服务      │  │  知识库服务   │             │
│  │  (Express)   │  │  (魔搭)      │  │  (RAG系统)   │             │
│  │              │  │              │  │              │             │
│  │ - /chat      │─►│ - 占卜解读   │─►│ - 文件上传   │             │
│  │ - /tarot     │  │ - 流式响应   │  │ - 文本分割   │             │
│  │ - /knowledge │  │ - 向量化     │  │ - 向量检索   │             │
│  │ - /upload    │  │ - 相似度计算 │  │ - 知识召回   │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
│                                  │                                     │
│                                  ▼                                     │
│  ┌──────────────┐  ┌──────────────┐                               │
│  │  塔罗系统    │  │  向量存储     │                               │
│  │  - 78张塔罗牌 │  │  - 内存存储   │                               │
│  │  - 牌阵逻辑   │  │  - 持久化存储 │                               │
│  └──────────────┘  └──────────────┘                               │
└────────────────────────────────────────────────────────────────────┘
                                  │
                                  ▼
┌────────────────────────────────────────────────────────────────────┐
│                          数据存储层                                 │
├────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │  localStorage │  │  文件系统     │  │  ModelScope  │             │
│  │  - 占卜历史  │  │  (知识库)    │  │  API服务     │             │
│  │  - 向量缓存  │  │  - 塔罗牌数据 │  │  - Qwen3-VL  │             │
│  │  - API密钥   │  │  - 上传文件  │  │  - Embedding │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└────────────────────────────────────────────────────────────────────┘
```

### RAG检索流程

```
用户上传知识库文件
    │
    ▼
文件解析 (txt/md/pdf)
    │
    ▼
┌─────────────────────────┐
│  文本分割 (Chunking)    │
│  - 分块大小: 500-1000字 │
│  - 重叠窗口: 100-200字  │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│  向量化 (Embedding)     │
│  - API: Qwen3-Embedding │
│  - 输出: 8B维向量       │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│  向量存储               │
│  - 内存/文件持久化      │
│  - 索引: 文档ID + 分块ID│
└──────────┬──────────────┘
           │
           ▼
        [知识库就绪]
           │
           │ (用户提问时)
           ▼
┌─────────────────────────┐
│  问题向量化             │
│  - 同样的Embedding模型  │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│  相似度计算             │
│  - 余弦相似度           │
│  - Top-K 召回 (K=3-5)   │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│  上下文构建             │
│  - 召回的知识片段       │
│  - 作为系统提示词       │
└──────────┬──────────────┘
           │
           ▼
    发送给LLM生成回复
```

---

## 目录结构

```
fortune-teller/
├── src/                         # 源代码目录
│   ├── client/                  # 前端代码 (React + TypeScript)
│   │   ├── components/
│   │   │   ├── Avatar/
│   │   │   │   ├── AvatarController.ts      # SDK控制器
│   │   │   │   └── AvatarContainer.tsx      # 数字人容器（含连接管理）
│   │   │   ├── Chat/
│   │   │   │   ├── ChatInput.tsx            # 对话输入组件
│   │   │   │   └── ChatMessage.tsx          # 消息展示组件
│   │   │   ├── Tarot/
│   │   │   │   ├── TarotCardSelector.tsx    # 塔罗牌选择器
│   │   │   │   ├── TarotSpreadSelector.tsx  # 牌阵选择器
│   │   │   │   ├── TarotCard.tsx            # 单张塔罗牌组件
│   │   │   │   └── ReadingDisplay.tsx       # 解读展示组件
│   │   │   ├── Knowledge/                   # 知识库组件 (新增)
│   │   │   │   ├── KnowledgeUploader.tsx    # 知识库上传组件
│   │   │   │   ├── KnowledgeList.tsx        # 知识库列表
│   │   │   │   └── ChunkViewer.tsx          # 分块查看器
│   │   │   └── Common/
│   │   │       ├── KeyInputModal.tsx        # 密钥输入弹窗
│   │   │       └── MysticBackground.tsx     # 神秘学背景组件
│   │   ├── store/
│   │   │   ├── chatStore.ts                 # 对话状态管理
│   │   │   ├── tarotStore.ts                # 塔罗状态管理
│   │   │   ├── keyStore.ts                  # API密钥管理
│   │   │   ├── avatarStore.ts               # 数字人状态管理 (v2.2新增)
│   │   │   └── knowledgeStore.ts            # 知识库状态管理
│   │   ├── services/
│   │   │   ├── chatService.ts               # 前端API服务
│   │   │   └── knowledgeService.ts          # 知识库API服务 (新增)
│   │   ├── App.tsx                           # 主应用组件
│   │   └── main.tsx                          # 入口文件
│   │
│   ├── server/                 # 后端代码 (Node.js + TypeScript)
│   │   ├── routes/
│   │   │   ├── chat.routes.ts                # 对话路由
│   │   │   ├── tarot.routes.ts               # 塔罗占卜路由
│   │   │   ├── history.routes.ts             # 历史记录路由
│   │   │   └── knowledge.routes.ts           # 知识库路由 (新增)
│   │   ├── services/
│   │   │   ├── chatService.ts                # 对话处理服务
│   │   │   ├── modelscopeService.ts          # 魔搭AI服务
│   │   │   ├── embeddingService.ts           # 向量化服务 (新增)
│   │   │   ├── vectorService.ts              # 向量存储与检索 (新增)
│   │   │   ├── chunkingService.ts            # 文本分割服务 (新增)
│   │   │   ├── fileService.ts               # 文件处理服务 (新增)
│   │   │   ├── ragService.ts                # RAG检索服务 (新增)
│   │   │   ├── tarotService.ts               # 塔罗占卜服务
│   │   │   └── readingService.ts             # 解读生成服务
│   │   ├── utils/
│   │   │   ├── vector.ts                     # 向量计算工具 (新增)
│   │   │   └── text.ts                       # 文本处理工具 (新增)
│   │   ├── types/
│   │   │   ├── knowledge.ts                  # 知识库类型定义 (新增)
│   │   │   └── vector.ts                     # 向量类型定义 (新增)
│   │   ├── app.ts                            # Express应用入口
│   │   └── main.ts                           # 后端入口
│   │
│   └── data/                   # 数据文件
│       ├── knowledge/
│       │   ├── tarot-meanings.json           # 塔罗牌义知识库
│       │   ├── spread-definitions.json       # 牌阵定义
│       │   └── reading-templates.json        # 解读模板
│       ├── tarot/
│       │   ├── major-arcana.json             # 大阿卡纳22张
│       │   └── minor-arcana.json             # 小阿卡纳56张
│       └── uploads/                          # 用户上传文件目录 (新增)
│
├── public/                      # 静态资源
│   └── tarot-cards/             # 塔罗牌图片
├── package.json                 # 项目配置
├── vite.config.ts              # Vite配置
├── tsconfig.json               # TypeScript配置
├── tsconfig.server.json        # TypeScript配置 (后端)
├── tailwind.config.js          # TailwindCSS配置
├── postcss.config.js           # PostCSS配置
├── .env                         # 前端环境变量
├── .env.server                  # 后端环境变量
├── CLAUDE.md                    # 开发文档（本文件）
└── README.md                    # 项目说明
```

---

## 环境配置

### 安装依赖

```bash
# 安装所有依赖
npm install

# 新增依赖
npm install multer pdf-parse cors
npm install -D @types/multer
```

### 前端环境变量

**.env**

```bash
# API服务地址
VITE_API_BASE_URL=http://localhost:5176

# 文件上传限制
VITE_MAX_FILE_SIZE=10485760
```

### 后端环境变量

**.env.server**

```bash
# 服务器配置
PORT=5176
NODE_ENV=development

# 魔搭AI配置
MODELSCOPE_API_KEY=ms-de3c153b-5a19-41d1-bd3e-257a7eef7922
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

---

## 核心功能

### 1. 密钥管理

首次访问时自动弹出密钥配置窗口，支持：
- **使用内置演示密钥**：快速体验功能
- **自定义密钥**：用户输入自己的 API 密钥

密钥保存在 localStorage 中，可随时通过设置按钮重新配置。

**文件位置**：
- `src/client/store/keyStore.ts` - 密钥状态管理
- `src/client/components/Common/KeyInputModal.tsx` - 密钥输入弹窗

**内置演示密钥**：
```typescript
const DEFAULT_KEYS: ApiKeys = {
  modelscopeApiKey: 'ms-de3c153b-5a19-41d1-bd3e-257a7eef7922',
  xingyunAppId: '208f4a55794243fbbb76cf63ef2c8d2f',
  xingyunAppSecret: 'c66b0b5df2ce49a9821fec36603d2f2e'
};
```

### 2. 数字人连接管理（v2.2 基于官方文档完整实现）

基于魔珐星云官方文档（v0.1.0-alpha.72）完整实现数字人连接功能，包含以下增强：

#### 2.1 核心架构

```
┌────────────────────────────────────────────────────────────────────┐
│                        数字人连接层架构                            │
├────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐│
│  │                    AvatarStore (全局状态)                       ││
│  │  - connectionStatus: idle/connecting/connected/error          ││
│  │  - currentAvatarState: offlineMode/idle/listen/think/speak    ││
│  │  - voiceState: voice_start/voice_end                         ││
│  │  - networkInfo: { rtt, downlink }                            ││
│  │  - widgetEvents: 事件历史记录                                 ││
│  │  - errors: 错误记录                                           ││
│  │  - performanceMetrics: 性能指标                                ││
│  └────────────────────────────────────────────────────────────────┘│
│                              │                                     │
│                              ▼                                     │
│  ┌────────────────────────────────────────────────────────────────┐│
│  │              AvatarContainer (连接管理组件)                     ││
│  │  - 连接/断开控制                                               ││
│  │  - 离线/在线模式切换                                           ││
│  │  - 实时状态显示（网络延迟、语音状态、Widget事件）               ││
│  └────────────────────────────────────────────────────────────────┘│
│                              │                                     │
│                              ▼                                     │
│  ┌────────────────────────────────────────────────────────────────┐│
│  │              AvatarController (SDK控制器)                      ││
│  │  - SDK初始化与生命周期管理                                     ││
│  │  - speak(): 流式说话                                           ││
│  │  - speakWithSSML(): SSML格式支持                               ││
│  │  - speakStream(): 智能流式分段                                  ││
│  │  - 状态切换: idle/listen/think/interactiveIdle                  ││
│  │  - proxyWidget: Widget事件代理                                 ││
│  └────────────────────────────────────────────────────────────────┘│
│                              │                                     │
│                              ▼                                     │
│  ┌────────────────────────────────────────────────────────────────┐│
│  │                    星云SDK (官方JS SDK)                        ││
│  │  - XmovAvatar                                                ││
│  │  - gatewayServer: https://nebula-agent.xingyun3d.com/...     ││
│  └────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────┘
```

#### 2.2 文件结构

| 文件 | 功能 | 新增/更新 |
|------|------|-----------|
| `src/client/store/avatarStore.ts` | 数字人全局状态管理 | v2.2 新增 |
| `src/client/components/Avatar/AvatarController.ts` | SDK控制器（增强） | v2.2 重写 |
| `src/client/components/Avatar/AvatarContainer.tsx` | 连接管理组件 | v2.2 重写 |
| `src/client/App.tsx` | 流式说话逻辑（增强） | v2.2 更新 |

#### 2.3 AvatarStore 状态管理

**文件位置**：`src/client/store/avatarStore.ts`

**状态结构**：
```typescript
interface AvatarState {
  // 连接状态
  connectionStatus: 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';
  connectionError: string | null;

  // 数字人状态
  currentAvatarState: 'offlineMode' | 'onlineMode' | 'idle' | 'interactive_idle' | 'listen' | 'think' | 'speak';
  voiceState: 'voice_start' | 'voice_end' | null;

  // 网络信息
  networkInfo: { rtt: number; downlink: number } | null;

  // 资源下载进度
  downloadProgress: number;

  // Widget事件历史（最近50条）
  widgetEvents: Array<{ id, type, data, timestamp }>;

  // 错误记录（最近20条）
  errors: Array<{ code, message, timestamp, resolved }>;

  // 性能指标
  performanceMetrics: {
    totalSpeakCount: number;
    totalConnectionTime: number;
    averageSpeakDuration: number | null;
  };

  // 统计信息
  stats: {
    connectionCount: number;
    errorCount: number;
    widgetEventCount: number;
  };
}
```

**使用示例**：
```typescript
import { useAvatarStore, selectIsConnected, selectIsSpeaking } from './store/avatarStore';

// 在组件中使用
function MyComponent() {
  const connectionStatus = useAvatarStore((s) => s.connectionStatus);
  const setConnectionStatus = useAvatarStore((s) => s.setConnectionStatus);
  const voiceState = useAvatarStore((s) => s.voiceState);

  // 使用选择器
  const isConnected = selectIsConnected();
  const isSpeaking = selectIsSpeaking();
}
```

#### 2.4 AvatarController 增强功能

**文件位置**：`src/client/components/Avatar/AvatarController.ts`

**新增功能**：

1. **proxyWidget 支持**
```typescript
const controller = new AvatarController({
  // ... 其他配置
  proxyWidget: {
    'widget_slideshow': (data) => {
      console.log('自定义处理图片轮播:', data);
    },
    'widget_video': (data) => {
      console.log('自定义处理视频播放:', data);
    },
  },
});
```

2. **SSML 格式支持**
```typescript
// 语义KA指令
controller.speakWithSSML('欢迎各位贵宾！', {
  kaIntent: 'Welcome',
  isStart: true,
  isEnd: false
});

// 技能KA指令
controller.speakWithSSML('让我为你展示塔罗牌的力量', {
  kaAction: 'Hello',
  isStart: true,
  isEnd: true
});
```

3. **智能流式说话**
```typescript
const chunks = ['欢迎', '来到', 'AI占卜师'];
await controller.speakStream(chunks, (index, chunk) => {
  console.log(`已发送第${index}段: ${chunk}`);
});
// 流式结束后自动切换到 interactive_idle
```

4. **资源下载失败处理**
```typescript
// 自动检测下载进度
if (lastDownloadProgress < 100) {
  throw new Error('资源下载失败');
}
```

5. **增强错误处理**
```typescript
private handleSDKMessage(message: SDKMessage): void {
  switch (message.code) {
    case EErrorCode.NETWORK_DOWN:
    case EErrorCode.NETWORK_BREAK:
      // 网络断开特殊处理
      break;
    case EErrorCode.AUDIO_DECODE_ERROR:
      // 音频解码错误
      break;
    // ... 其他错误
  }
}
```

#### 2.5 AvatarContainer UI 增强

**新增UI功能**：

1. **实时网络状态显示**
- 延迟指示器（极佳/良好/一般/较差）
- 下载速率显示

2. **语音状态可视化**
- 说话中：紫色动画指示器
- 待机中：绿色连接指示器

3. **Widget事件面板**
- 显示最近50条Widget事件
- 可折叠的事件详情

4. **下载进度条**
- 实时显示资源下载进度

#### 2.6 数字人状态切换

| 状态 | 英文名 | API方法 | 说明 |
|------|--------|---------|------|
| 离线模式 | offlineMode | `offlineMode()` | 节省积分 |
| 在线模式 | onlineMode | `onlineMode()` | 恢复连接 |
| 待机等待 | idle | `idle()` | 长时间无交互 |
| 互动待机 | interactive_idle | `interactiveIdle()` | 交互前循环状态 |
| 倾听 | listen | `listen()` | 用户输入时 |
| 思考 | think | `think()` | AI处理时 |
| 说话 | speak | `speak(text, isStart, isEnd)` | 数字人说话 |

**最佳实践**：
- 流式对话结束后，自动切换到 `interactive_idle`
- 长时间无交互时，切换到 `offlineMode` 节省积分
- 用户输入时，切换到 `listen` 状态

#### 2.7 流式说话策略（v2.2 改进）

**智能分段条件**：
1. 首段积攒：累积 >= 15 字符
2. 句子结束：遇到 。！？！?
3. 停顿符号：遇到 ，、；：, 且累积 >= 10 字符
4. 时间间隔：距离上次说话 >= 300ms，且累积 >= 8 字符

**实现代码**（App.tsx）：
```typescript
const shouldSpeak =
  (isFirstChunk && speakingBuffer.length >= 15) ||
  /[。！？!?]/.test(chunk) ||
  (/[，、；,:]/.test(chunk) && speakingBuffer.length >= 10) ||
  (timeSinceLastSpeak >= 300 && speakingBuffer.length >= 8);

if (shouldSpeak) {
  controllerRef.current.speak(speakingBuffer, isFirstChunk, false);
  speakingBuffer = '';
  isFirstChunk = false;
  lastSpeakTime = Date.now();
}
```

#### 2.8 连接管理最佳实践

1. **避免积分消耗**
- 调试时使用基础音色
- 长时间不互动时切换到离线模式
- 完成对话后切换到离线模式

2. **错误处理**
- 网络断开时自动重连
- 资源下载失败时显示友好提示
- 支持手动重试

3. **性能优化**
- Widget事件限制最近50条
- 错误记录限制最近20条
- 使用 AvatarStore 避免重复渲染

### 3. 塔罗抽牌系统

#### 3.1 牌阵类型

| 牌阵 | 卡牌数量 | 适用场景 |
|------|---------|---------|
| 单张牌 | 1张 | 日常占卜、简单问题 |
| 三张牌 | 3张 | 过去-现在-未来 |
| 凯尔特十字 | 10张 | 复杂问题深度分析 |
| 圣三角 | 3张 | 问题分析解决 |

#### 3.2 塔罗牌数据

大阿卡纳（22张）：
0. 愚者, 1. 魔术师, 2. 女祭司, 3. 皇后, 4. 皇帝, 5. 教皇,
6. 恋人, 7. 战车, 8. 力量, 9. 隐士, 10. 命运之轮, 11. 正义,
12. 倒吊人, 13. 死神, 14. 节制, 15. 恶魔, 16. 高塔, 17. 星星,
18. 月亮, 19. 太阳, 20. 审判, 21. 世界

小阿卡纳（56张）：
- 权杖 (Wands): 1-14 (火元素，行动与激情)
- 圣杯 (Cups): 1-14 (水元素，情感与关系)
- 宝剑 (Swords): 1-14 (风元素，思想与冲突)
- 星币 (Pentacles): 1-14 (土元素，物质与财富)

### 4. AI占卜解读

#### 4.1 解读流程（集成RAG）

```
用户选择牌阵
    │
    ▼
抽牌动画
    │
    ▼
输入问题（可选）
    │
    ▼
发送到后端 (/api/tarot/reading)
    │
    ▼
┌─────────────────────────┐
│  问题向量化             │
│  - Qwen3-Embedding-8B   │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│  RAG检索                │
│  - 召回相关知识库片段   │
│  - Top-K相似度匹配      │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│  tarotService           │
│  - 获取牌义             │
│  - 分析牌位关系         │
│  - 结合RAG上下文        │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│  modelscopeService      │
│  - Qwen3-VL生成解读     │
│  - 流式响应             │
│  - 添加心理按摩         │
└──────────┬──────────────┘
           │
           ▼
返回前端展示
    │
    ▼
数字人语音播报
```

#### 4.2 解读内容结构

1. **整体概况**：牌阵整体能量基调
2. **逐牌解读**：每张牌在对应位置的含义
3. **综合分析**：牌与牌之间的关联
4. **建议指引**：实用的行动建议
5. **心理按摩**：温暖的鼓励话语

### 5. 魔搭社区两个AI模型的完整实现

本项目集成魔搭社区的两种AI模型，实现RAG增强的智能对话功能：

| 模型 | 用途 | API端点 |
|------|------|---------|
| Qwen3-Embedding-8B | 文本向量化，用于RAG检索 | `/embeddings` |
| Qwen3-VL-235B-A22B-Instruct | 多模态对话，支持图片理解 | `/chat/completions` |

#### 5.1 ModelScopeService 类封装

**文件位置**：`src/server/services/modelscopeService.ts`

```typescript
export class ModelScopeService {
  private client: OpenAI;
  private embeddingModel: string;
  private chatModel: string;

  constructor(apiKey: string) {
    this.client = new OpenAI({
      apiKey: apiKey,
      baseURL: 'https://api-inference.modelscope.cn/v1'
    });
    this.embeddingModel = 'Qwen/Qwen3-Embedding-8B';
    this.chatModel = 'Qwen/Qwen3-VL-235B-A22B-Instruct';
  }

  // 生成文本向量
  async generateEmbedding(text: string): Promise<number[]>

  // 批量生成向量
  async generateEmbeddingsBatch(texts: string[]): Promise<number[][]>

  // 普通对话
  async chat(messages: ChatMessage[]): Promise<string>

  // 流式对话
  async *chatStream(messages: ChatMessage[]): AsyncGenerator<string>

  // 图片理解对话（多模态）
  async chatWithImage(imageUrl: string, question: string): Promise<string>
}
```

#### 5.2 向量化实现（Qwen3-Embedding-8B）

```typescript
async generateEmbedding(text: string): Promise<number[]> {
  const response = await this.client.embeddings.create({
    model: this.embeddingModel,
    input: text,
    encoding_format: 'float'
  });

  return Array.from(response.data[0].embedding);
}
```

#### 5.3 流式对话实现（Qwen3-VL-235B-A22B-Instruct）

```typescript
async *chatStream(messages: ChatMessage[]): AsyncGenerator<string> {
  const stream = await this.client.chat.completions.create({
    model: this.chatModel,
    messages: messages as any,
    stream: true
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      yield content;
    }
  }
}
```

#### 5.4 图片理解对话（多模态）

```typescript
async chatWithImage(imageUrl: string, question: string): Promise<string> {
  const messages: ChatMessage[] = [{
    role: 'user',
    content: [
      { type: 'text', text: question },
      { type: 'image_url', image_url: { url: imageUrl } }
    ]
  }];

  return await this.chat(messages);
}
```

### 6. 数字人流式说话 + AI富文本流式输出

本功能实现核心整合逻辑：AI回答逐字流式显示的同时，数字人实时同步讲解。

#### 6.1 技术架构

```
┌────────────────────────────────────────────────────────────────────┐
│                        前端 (React)                               │
├────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │ ChatInput    │  │ MessageList  │  │ AvatarController │         │
│  │ (用户输入)    │  │ (富文本显示) │  │ (流式说话)    │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
│          │                  │                  │                   │
│          └──────────────────┴──────────────────┘                   │
│                              │                                     │
│                              ▼                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │                  handleSendMessage (并行整合)               │  │
│  │  - SSE流式接收AI回复                                        │  │
│  │  - 同时更新UI和数字人说话                                    │  │
│  │  - 智能分段策略（10字或标点）                                │  │
│  └─────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTP POST /api/chat/stream
                              ▼
┌────────────────────────────────────────────────────────────────────┐
│                        后端 (Node.js)                              │
├────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │ chat.routes  │  │ ModelScope   │  │ ragService   │             │
│  │ (SSE响应)    │  │ Service      │  │ (知识检索)    │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
└────────────────────────────────────────────────────────────────────┘
```

#### 6.2 后端SSE流式响应

**文件位置**：`src/server/routes/chat.routes.ts`

```typescript
router.post('/stream', async (req, res) => {
  // 设置SSE响应头
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const sendSSE = (type: string, data?: any) => {
    res.write(`data: ${JSON.stringify({ type, data })}\n\n`);
  };

  sendSSE('start');

  // 知识库检索
  const { sources } = await retrieveContext(message);
  if (sources.length > 0) {
    sendSSE('sources', sources);
  }

  // 流式生成回复
  for await (const chunk of aiService.chatStream(messages)) {
    sendSSE('content', chunk);
  }

  sendSSE('end');
});
```

#### 6.3 前端SSE流式接收

**文件位置**：`src/client/services/chatService.ts`

```typescript
export async function sendMessageStream(
  request: ChatRequest,
  onChunk: (chunk: string) => void,
  onComplete: (sources?: VectorSource[]) => void,
  onError: (error: string) => void
): Promise<void> {
  const response = await fetch('/api/chat/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  });

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const parsed = JSON.parse(line.slice(6));
        if (parsed.type === 'content') {
          onChunk(parsed.data);
        } else if (parsed.type === 'sources') {
          // 保存知识库引用
        } else if (parsed.type === 'end') {
          onComplete(sources);
        }
      }
    }
  }
}
```

#### 6.4 数字人流式说话 + UI并行逻辑

**文件位置**：`src/client/App.tsx`

```typescript
const handleSendMessage = async (text: string) => {
  setProcessing(true);
  setCurrentResponse('');

  let isFirstChunk = true;       // 标记是否第一段
  let speakingBuffer = '';        // 数字人说话缓冲区

  await sendMessageStream(
    { message: text, /* ... */ },

    // onChunk: 每收到文本块
    (chunk: string) => {
      // 1. 更新UI显示
      appendCurrentResponse(chunk);

      // 2. 数字人说话 - 智能分段策略
      speakingBuffer += chunk;

      // 分段条件：累积长度 >= 10 字符 或 遇到标点符号
      if (speakingBuffer.length >= 10 || /[。！？，、；：.!?,:;]/.test(chunk)) {
        controllerRef.current?.speak(
          speakingBuffer,  // 文本片段
          isFirstChunk,    // 首段标记
          false           // 非结束
        );
        speakingBuffer = '';
        isFirstChunk = false;
      }
    },

    // onComplete: 流式完成
    (sources?: VectorSource[]) => {
      // 发送剩余内容给数字人
      if (controllerRef.current && speakingBuffer) {
        controllerRef.current.speak(speakingBuffer, isFirstChunk, true);
      }

      // 保存到历史消息
      addMessage({
        role: 'assistant',
        content: currentResponse,
        sources: sources
      });

      setProcessing(false);
    },

    // onError: 错误处理
    (error: string) => {
      addMessage({
        role: 'assistant',
        content: `抱歉，我遇到了一些问题：${error}`
      });
      setProcessing(false);
    }
  );
};
```

#### 6.5 富文本消息展示

**文件位置**：`src/client/components/Chat/MessageList.tsx`

```typescript
// 富文本格式化 - 支持**粗体**等标记
const formatContent = (content: string) => {
  return content
    .split('\n')
    .map((line, i) => {
      // 将 **文本** 转换为 <strong>标签
      line = line.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      // 将 *文本* 转换为 <em>标签（斜体）
      line = line.replace(/\*([^*]+)\*/g, '<em>$1</em>');
      return <p key={i} dangerouslySetInnerHTML={{ __html: line || '&nbsp;' }} />;
    });
};
```

#### 6.6 数字人流式说话方法

**文件位置**：`src/client/components/Avatar/AvatarController.ts`

```typescript
/**
 * 让数字人说话（流式）
 * @param text 要说的内容
 * @param isStart 是否是流式输出的开始
 * @param isEnd 是否是流式输出的结束
 */
speak(text: string, isStart: boolean = false, isEnd: boolean = false): void {
  if (this.sdk && this.isConnected && !this.isDestroyed) {
    this.sdk.speak(text, isStart, isEnd);
  }
}
```

### 7. 神秘学UI设计

#### 7.1 视觉元素

- **背景**：深蓝紫色渐变 + 星空效果
- **装饰**：星座符号、月亮、星星、神秘符号
- **配色**：
  - 主色：深紫 (#2D1B4E)
  - 辅色：金色 (#D4AF37)
  - 强调色：深蓝 (#1A237E)
  - 文字：浅金/白色

#### 7.2 交互动效

- 卡牌翻转动画
- 抽牌时的粒子效果
- 数字人状态切换过渡
- 消息渐入渐出

---

## 知识库系统

### 概述

知识库系统允许用户上传自定义的占卜相关资料（如占卜案例、解牌经验、神秘学文献等），系统会自动处理文件、向量化内容，并在占卜解读时智能召回相关知识。

### 支持的文件格式

| 格式 | 说明 | 大小限制 |
|------|------|---------|
| .txt | 纯文本文件 | 10MB |
| .md | Markdown文档 | 10MB |
| .pdf | PDF文档 | 10MB |

### 核心组件

#### 1. 文件上传组件 (KnowledgeUploader)

**功能**：
- 支持拖拽上传
- 文件类型验证
- 上传进度显示
- 多文件批量上传

**文件位置**：`src/client/components/Knowledge/KnowledgeUploader.tsx`

#### 2. 文件处理服务 (fileService)

**功能**：
- 接收上传文件
- 解析文件内容
- 文本提取

**文件位置**：`src/server/services/fileService.ts`

```typescript
// PDF解析示例 (使用pdf-parse)
import pdfParse from 'pdf-parse';

async function parsePdf(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return data.text;
}
```

#### 3. 文本分割服务 (chunkingService)

**功能**：
- 智能文本分割（按段落/句子）
- 可配置分块大小
- 重叠窗口保持上下文连贯

**文件位置**：`src/server/services/chunkingService.ts`

**配置参数**：
```typescript
const CHUNK_CONFIG = {
  chunkSize: 800,        // 分块大小（字符数）
  chunkOverlap: 150,     // 重叠大小（字符数）
  minChunkSize: 100,     // 最小分块大小
};
```

**分割策略**：
```typescript
// 示例：按段落优先，其次按句子
function splitText(text: string): string[] {
  // 1. 按双换行分割段落
  const paragraphs = text.split(/\n\s*\n/);

  // 2. 每个段落按句子细分
  const chunks: string[] = [];
  for (const para of paragraphs) {
    const sentences = para.match(/[^。！？.!?]+[。！？.!?]+/g) || [para];
    // ... 组装逻辑
  }

  // 3. 应用重叠窗口
  return applyOverlap(chunks);
}
```

#### 4. 向量化服务 (embeddingService)

**功能**：
- 调用 ModelScope Embedding API
- 批量向量化
- 错误重试机制

**文件位置**：`src/server/services/embeddingService.ts`

**API调用示例**：
```typescript
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://api-inference.modelscope.cn/v1',
  apiKey: process.env.MODELSCOPE_API_KEY,
});

async function getEmbeddings(texts: string[]): Promise<number[][]> {
  const response = await client.embeddings.create({
    model: 'Qwen/Qwen3-Embedding-8B',
    input: texts,
    encoding_format: 'float',
  });

  return response.data.map(item => item.embedding);
}
```

#### 5. 向量存储与检索 (vectorService)

**功能**：
- 向量存储（内存 + 持久化）
- 余弦相似度计算
- Top-K 检索

**文件位置**：`src/server/services/vectorService.ts`

**数据结构**：
```typescript
interface VectorDocument {
  id: string;                  // 文档唯一ID
  knowledgeBaseId: string;     // 所属知识库ID
  chunkIndex: number;          // 分块索引
  text: string;                // 原始文本
  embedding: number[];         // 向量
  metadata: {
    fileName: string;
    fileType: string;
    uploadTime: string;
  };
}
```

**相似度计算**：
```typescript
function cosineSimilarity(a: number[], b: number[]): number {
  const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dotProduct / (magnitudeA * magnitudeB);
}
```

**检索接口**：
```typescript
interface SearchResult {
  document: VectorDocument;
  score: number;              // 相似度分数 [0, 1]
}

async function search(
  queryEmbedding: number[],
  topK: number = 5,
  threshold: number = 0.6
): Promise<SearchResult[]> {
  // 计算所有文档的相似度
  // 过滤低于阈值的结果
  // 返回 Top-K
}
```

#### 6. RAG检索服务 (ragService)

**功能**：
- 问题向量化
- 知识召回
- 上下文构建

**文件位置**：`src/server/services/ragService.ts`

**完整流程**：
```typescript
async function retrieve(query: string): Promise<string> {
  // 1. 问题向量化
  const queryEmbedding = await embeddingService.getEmbedding(query);

  // 2. 检索相关知识
  const results = await vectorService.search(queryEmbedding, 5);

  // 3. 构建上下文
  const context = results
    .map((r, i) => `[知识${i + 1}] ${r.document.text}`)
    .join('\n\n');

  return context;
}
```

### API接口

#### 1. 上传知识库

```
POST /api/knowledge/upload

Request:
- FormData:
  - file: File
  - apiKey: string (可选，默认使用环境变量)

Response:
{
  "success": true,
  "data": {
    "knowledgeBaseId": "kb_xxx",
    "fileName": "tarot-cases.txt",
    "chunkCount": 15,
    "status": "processing"
  }
}
```

#### 2. 查询知识库列表

```
GET /api/knowledge/list

Response:
{
  "success": true,
  "data": [
    {
      "id": "kb_xxx",
      "fileName": "tarot-cases.txt",
      "chunkCount": 15,
      "uploadTime": "2025-12-31T10:00:00Z",
      "status": "ready"
    }
  ]
}
```

#### 3. 删除知识库

```
DELETE /api/knowledge/:id

Response:
{
  "success": true,
  "message": "知识库已删除"
}
```

#### 4. 测试检索

```
POST /api/knowledge/search

Request:
{
  "query": "如何在事业占卜中解读命运之轮？",
  "topK": 3
}

Response:
{
  "success": true,
  "data": [
    {
      "text": "命运之轮在事业位置...",
      "score": 0.85,
      "source": "tarot-cases.txt"
    }
  ]
}
```

### 数据流示例

```
用户上传 tarot-guide.pdf
    │
    ▼
后端接收文件
    │
    ▼
PDF解析 → 文本提取
    │
    ▼
文本分割 → 20个分块
    │
    ▼
批量向量化 → 调用 Embedding API (20次)
    │
    ▼
向量存储 → 保存到向量数据库
    │
    ▼
返回结果 → "知识库已就绪，包含20个片段"
```

---

## 密钥管理

### 密钥类型

| 密钥 | 用途 | 获取地址 |
|------|------|---------|
| ModelScope API Key | AI对话+向量化服务 | https://modelscope.cn/ |
| 星云 App ID | 数字人服务 | https://nebula.xingyun3d.com/ |
| 星云 App Secret | 数字人服务 | https://nebula.xingyun3d.com/ |

### 密钥存储

存储位置：`localStorage`

存储结构：
```json
{
  "fortune_teller_keys": {
    "modelscopeApiKey": "ms-de3c153b-5a19-41d1-bd3e-257a7eef7922",
    "xingyunAppId": "208f4a55794243fbbb76cf63ef2c8d2f",
    "xingyunAppSecret": "c66b0b5df2ce49a9821fec36603d2f2e"
  }
}
```

---

## 部署说明

### 开发环境启动

```bash
# 启动前端和后端
npm run dev

# 前端: http://localhost:5173
# 后端: http://localhost:5176
```

### 生产环境构建

```bash
# 构建前端
npm run build

# 启动后端
npx tsx src/server/main.ts
```

### 环境要求

- Node.js >= 18.x
- npm >= 9.x
- 现代浏览器（Chrome 90+, Firefox 88+, Safari 14+）

---

## 附录

### ModelScope API 调用示例

#### 1. 嵌入向量

```typescript
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://api-inference.modelscope.cn/v1',
  apiKey: 'ms-de3c153b-5a19-41d1-bd3e-257a7eef7922',
});

// 获取单个文本的向量
const response = await client.embeddings.create({
  model: 'Qwen/Qwen3-Embedding-8B',
  input: '你好',
  encoding_format: 'float',
});

console.log(response.data[0].embedding); // 数组: [0.1, -0.2, ...]

// 批量获取向量
const batchResponse = await client.embeddings.create({
  model: 'Qwen/Qwen3-Embedding-8B',
  input: ['文本1', '文本2', '文本3'],
  encoding_format: 'float',
});

console.log(batchResponse.data.length); // 3
```

#### 2. 对话生成

```typescript
// 流式对话
const response = await client.chat.completions.create({
  model: 'Qwen/Qwen3-VL-235B-A22B-Instruct',
  messages: [
    {
      role: 'system',
      content: '你是一位专业的塔罗占卜师...'
    },
    {
      role: 'user',
      content: '请帮我解读一下抽到的愚者牌'
    }
  ],
  stream: true,
});

for await (const chunk of response) {
  if (chunk.choices[0]?.delta?.content) {
    process.stdout.write(chunk.choices[0].delta.content);
  }
}
```

### 塔罗牌数据格式

```json
{
  "id": "0",
  "name": "愚者",
  "nameEn": "The Fool",
  "type": "major",
  "number": 0,
  "meaningUp": ["新的开始", "冒险", "无限可能", "纯真"],
  "meaningReversed": ["鲁莽", "冒险", "缺乏计划", "幼稚"],
  "keywords": ["开始", "自由", "自发性"],
  "element": "air",
  "astrology": "天王星"
}
```

### SDK配置参考

```typescript
const avatarConfig = {
  containerId: '#avatar-container',
  appId: getXingyunAppId(),
  appSecret: getXingyunAppSecret(),
  gatewayServer: 'https://nebula-agent.xingyun3d.com/user/v1/ttsa/session',
  onMessage(message) {
    console.log('SDK message:', message);
  },
  onStateChange(state) {
    console.log('Avatar state:', state);
  },
  onVoiceStateChange(status) {
    console.log('Voice status:', status);
  }
};
```

### 向量相关工具函数

```typescript
// 余弦相似度
function cosineSimilarity(a: number[], b: number[]): number {
  const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dotProduct / (magnitudeA * magnitudeB);
}

// 向量归一化
function normalize(vector: number[]): number[] {
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  return vector.map(val => val / magnitude);
}

// 欧氏距离
function euclideanDistance(a: number[], b: number[]): number {
  return Math.sqrt(
    a.reduce((sum, val, i) => sum + Math.pow(val - b[i], 2), 0)
  );
}
```

---

*文档版本: v2.0 | 最后更新: 2025-12-31*

## 待确认事项

请用户确认以下设计决策后开始开发：

1. **AI模型确认**：使用 Qwen3-VL-235B-A22B-Instruct 对话模型 + Qwen3-Embedding-8B 嵌入模型，是否OK？
2. **塔罗牌图片**：是否使用真实的塔罗牌图片，还是用程序生成简约风格？
3. **牌阵数量**：实现几种牌阵？（建议至少3种：单张、三张、凯尔特十字）
4. **知识库存储**：向量数据存储方式（内存/文件/数据库）？
5. **UI风格确认**：神秘学风格的具体视觉偏好？

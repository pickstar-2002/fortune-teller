// Express应用入口 - 统一服务（前端+后端）

import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config({ path: '.env.server' });

const app = express();
const PORT = process.env.PORT || 5173;
const isDev = process.env.NODE_ENV !== 'production';

// 基础中间件
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 动态导入路由
async function loadRoutes() {
  const knowledgeRoutes = (await import('./routes/knowledge.routes.js')).default;
  const tarotRoutes = (await import('./routes/tarot.routes.js')).default;
  const chatRoutes = (await import('./routes/chat.routes.js')).default;

  app.use('/api/knowledge', knowledgeRoutes);
  app.use('/api/tarot', tarotRoutes);
  app.use('/api/chat', chatRoutes);
}

// 启动服务器
async function startServer() {
  // 初始化服务
  await (await import('./services/modelscopeService.js'));
  await (await import('./services/tarotService.js'));

  // 加载 API 路由
  await loadRoutes();

  // API 404 处理（只针对 /api 路径）
  app.use('/api*', (req, res) => {
    res.status(404).json({
      success: false,
      error: 'API endpoint not found',
    });
  });

  // 全局错误处理
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Server error:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Internal server error',
    });
  });

  if (isDev) {
    // 开发模式：使用 Vite 中间件处理前端请求
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,  // 禁用 HMR 避免循环刷新
        watch: null,  // 完全禁用文件监听
      },
      appType: 'spa',
      optimizeDeps: {
        include: ['react', 'react-dom', 'react-dom/client', 'zustand'],  // 必须预构建这些核心依赖
      },
      resolve: {
        alias: {
          react: 'react',
          'react-dom': 'react-dom',
        },
      },
    });

    // 先挂载 Vite 中间件（处理静态资源）
    app.use(vite.middlewares);

    // 处理 SPA 路由 - 所有非 API 请求返回 index.html
    // 缓存转换后的 HTML 避免每次都重新转换
    let cachedHtml: string | null = null;
    app.use((req, res, next) => {
      if (req.path.startsWith('/api')) {
        // API 请求交给下一个处理者
        next();
      } else {
        // 页面请求 - 使用缓存的 HTML 或首次转换
        if (cachedHtml) {
          res.status(200).set({ 'Content-Type': 'text/html' }).end(cachedHtml);
        } else {
          vite.transformIndexHtml(req.url, fs.readFileSync('./index.html', 'utf-8')).then((html: string) => {
            cachedHtml = html;  // 缓存转换结果
            res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
          }).catch(next);
        }
      }
    });
  } else {
    // 生产模式：服务静态文件
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  }

  // 启动 HTTP 服务器
  app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║          🔮 AI占卜师 - 统一服务已启动                       ║
╠════════════════════════════════════════════════════════════╣
║  📍 地址: http://localhost:${PORT}
║  🌐 前端: http://localhost:${PORT}/
║  🔧 API:  http://localhost:${PORT}/api/*
║  📚 知识库: /api/knowledge/*
║  🃏 塔罗牌: /api/tarot/*
║  💬 对话: /api/chat, /api/chat-rag
╚════════════════════════════════════════════════════════════╝
    `);
  });
}

startServer().catch(console.error);

export default app;

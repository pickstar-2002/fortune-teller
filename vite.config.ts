import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      // 使用新的 JSX 运行时（自动启用 Fast Refresh）
      jsxRuntime: 'automatic',
      // 启用 React Fast Refresh
      jsxImportSource: 'react',
    }),
  ],
  root: '.',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    // HMR 配置 - 禁用来解决无限刷新问题
    hmr: false,
    // 文件监听配置
    watch: {
      // 使用轮询，解决 Windows 下文件监听问题
      usePolling: false,
      ignored: [
        '**/node_modules/**',
        '**/src/server/**',
        '**/dist/**',
        '**/.git/**',
      ],
    },
    strictPort: false,
    open: false,
  },
  // 优化依赖预构建
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'zustand'],
  },
  clearScreen: false,
});

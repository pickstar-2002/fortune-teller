// 后端服务入口 - 直接启动

import './services/modelscopeService.js';
import './services/tarotService.js';

console.log('🔮 AI占卜师后端服务初始化中...');

// 延迟导入Express应用，确保初始化完成
setTimeout(() => {
  import('./app.js').then(({ default: app }) => {
    console.log('✅ 后端服务已就绪');
  });
}, 100);

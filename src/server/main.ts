// 后端入口文件 - 启动统一服务

import './services/modelscopeService.js';
import './services/tarotService.js';

console.log('🔮 AI占卜师服务初始化中...');

// 启动Express应用（包含前端+后端）
import('./app.js');

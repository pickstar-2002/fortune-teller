import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// 检查 SDK 是否已加载
declare global {
  interface Window {
    XmovAvatar?: any;
  }
}

// 检查 SDK 加载状态
if (typeof window !== 'undefined') {
  if (window.XmovAvatar) {
    console.log('[Main] 星云SDK 已加载:', typeof window.XmovAvatar);
  } else {
    console.warn('[Main] 星云SDK 尚未加载，将在后续初始化时检查');
    console.warn('[Main] 请检查 index.html 中的 CDN 地址是否正确');
  }
}

// 创建 root 实例
const root = ReactDOM.createRoot(document.getElementById('root')!);

// 渲染应用
root.render(<App />);

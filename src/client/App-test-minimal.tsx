// 最小化测试组件 - 用于排查无限刷新问题
import { useEffect, useState } from 'react';

function App() {
  const [count, setCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    console.log('[App] Component mounted');
    setMounted(true);
    return () => {
      console.log('[App] Component unmounted');
    };
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>🔮 AI占卜师 - 最小化测试</h1>
      <p>如果你能看到这个页面并且它没有不停刷新，说明基础框架是正常的。</p>
      <p>计数器: {count}</p>
      <button onClick={() => setCount(c => c + 1)} style={{ padding: '10px 20px' }}>
        点击测试
      </button>
      <p>组件状态: {mounted ? '已挂载' : '未挂载'}</p>
      <p style={{ color: 'gray', fontSize: '12px' }}>
        打开浏览器控制台 (F12) 查看是否有错误信息
      </p>
    </div>
  );
}

export default App;

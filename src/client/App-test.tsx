// 极简测试版本
import React from 'react';

function App() {
  const [count, setCount] = React.useState(0);

  return (
    <div style={{ padding: '20px', background: '#0D0D1A', color: '#D4AF37', minHeight: '100vh' }}>
      <h1>🔮 AI占卜师 - 测试版</h1>
      <p>如果你能看到这个且不会刷新，说明 React 正常工作！</p>
      <p>点击计数: {count}</p>
      <button onClick={() => setCount(count + 1)} style={{ padding: '10px 20px', cursor: 'pointer' }}>
        点击我
      </button>
    </div>
  );
}

export default App;

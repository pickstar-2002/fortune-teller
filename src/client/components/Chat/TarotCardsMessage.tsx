// 塔罗卡牌展示组件 - 在对话框中展示抽到的牌

import { useState } from 'react';
import { useChatStore } from '../../store/chatStore';

export default function TarotCardsMessage() {
  // 直接从 store 获取数据，避免 Proxy 解包问题
  const tarotReading = useChatStore(state => {
    const reading = state.tarotReading;
    // 安全检查
    if (!reading || !reading.cards || !Array.isArray(reading.cards)) {
      console.error('[TarotCardsMessage] 数据无效:', reading);
      return {
        cards: [],
        question: '',
        spreadName: '',
        isReading: false,
        reading: ''
      };
    }
    console.log('[TarotCardsMessage] 从 store 获取的数据:', reading);
    return reading;
  });

  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());

  const toggleFlip = (index: number) => {
    setFlippedCards((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  // 安全检查
  if (!tarotReading || !tarotReading.cards || !Array.isArray(tarotReading.cards) || tarotReading.cards.length === 0) {
    console.error('[TarotCardsMessage] 数据无效:', tarotReading);
    return (
      <div className="mystic-card bg-mystic-dark/50 p-4">
        <p className="mystic-text-secondary">卡牌数据加载中...</p>
      </div>
    );
  }

  return (
    <div className="space-y-3" style={{ animation: 'flyIn 0.6s ease-out' }}>
      {/* 牌阵信息 */}
      <div className="flex items-center gap-2 text-sm mystic-text-secondary">
        <span>🔮 {tarotReading.spreadName}</span>
        {tarotReading.question && <span>• {tarotReading.question}</span>}
      </div>

      {/* 卡牌展示 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {tarotReading.cards.map((drawn, index) => {
          const isFlipped = flippedCards.has(index);
          return (
            <div
              key={index}
              onClick={() => toggleFlip(index)}
              className={`aspect-[3/5] relative cursor-pointer select-none ${
                isFlipped ? 'scale-105' : ''
              }`}
              style={{ transition: 'transform 0.2s' }}
            >
              <div className={`card-flip w-full h-full ${isFlipped ? 'flipped' : ''}`}>
                <div className="card-flip-inner w-full h-full relative shadow-lg">
                  {/* 牌背 */}
                  <div className="card-flip-front absolute w-full h-full">
                    <div className="w-full h-full bg-gradient-to-br from-mystic-purple to-mystic-blue rounded-lg border-2 border-mystic-gold/50 flex items-center justify-center">
                      <div className="text-3xl">🌙</div>
                    </div>
                  </div>
                  {/* 牌面 */}
                  <div className="card-flip-back absolute w-full h-full">
                    <div
                      className={`w-full h-full rounded-lg border-2 p-2 flex flex flex-col ${
                        drawn.isReversed
                          ? 'bg-red-900/30 border-red-500/50'
                          : 'bg-mystic-dark/80 border-mystic-gold/50'
                      }`}
                    >
                      <div className="text-xs mystic-text-muted mb-1">
                        {drawn.position.name}
                      </div>
                      <div className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-xl mb-1">
                            {drawn.isReversed ? '⬇️' : '⬆️'}
                          </div>
                          <div className="mystic-text font-bold text-sm">
                            {drawn.card.name}
                          </div>
                          <div className="mystic-text-secondary text-xs mt-1">
                            {drawn.card.nameEn}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 提示文字 */}
      <p className="text-xs mystic-text-secondary text-center">
        ✨ 点击卡牌翻面查看 • AI解读即将开始...
      </p>
    </div>
  );
}

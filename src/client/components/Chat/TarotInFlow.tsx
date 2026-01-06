// 塔罗占卜内联组件 - 直接显示在对话中

import { useState, useEffect } from 'react';
import { useTarotStore, type DrawnCard } from '../../store/tarotStore';
import { Sparkles } from 'lucide-react';
import { getSpreads } from '../../services/tarotService';

interface TarotInFlowProps {
  onStartReading: (cards: DrawnCard[], question: string, spreadId: string) => void;
  onCancel: () => void;
}

export default function TarotInFlow({ onStartReading, onCancel }: TarotInFlowProps) {
  const {
    spreads,
    setSpreads,
    selectedSpread,
    selectSpread,
    drawnCards,
    drawCards,
  } = useTarotStore();

  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());
  const [question, setLocalQuestion] = useState('');
  const [isLoadingSpreads, setIsLoadingSpreads] = useState(true);

  // 加载牌阵数据
  useEffect(() => {
    const loadSpreads = async () => {
      setIsLoadingSpreads(true);
      try {
        const data = await getSpreads();
        setSpreads(data);
        console.log('[TarotInFlow] Loaded spreads:', data.length);
      } catch (error) {
        console.error('[TarotInFlow] Failed to load spreads:', error);
      } finally {
        setIsLoadingSpreads(false);
      }
    };
    loadSpreads();
  }, [setSpreads]);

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

  const handleDrawCards = async () => {
    if (!selectedSpread) return;
    await drawCards();
    setFlippedCards(new Set());
  };

  const handleStartReading = () => {
    if (!selectedSpread || drawnCards.length === 0) return;
    onStartReading(drawnCards, question || '请为我解读这次占卜', selectedSpread.id);
  };

  return (
    <div className="mystic-card p-4 space-y-4">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold mystic-text flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          塔罗占卜
        </h3>
        <button
          onClick={onCancel}
          className="text-xs mystic-text-secondary hover:text-mystic-text underline"
        >
          取消
        </button>
      </div>

      {/* 步骤1: 选择牌阵 */}
      <div>
        <div className="text-sm font-semibold mystic-text mb-2">1️⃣ 选择牌阵</div>
        {isLoadingSpreads ? (
          <div className="flex items-center justify-center py-4">
            <div className="spinner"></div>
            <span className="ml-2 mystic-text-secondary text-sm">加载牌阵中...</span>
          </div>
        ) : spreads.length === 0 ? (
          <div className="mystic-card bg-mystic-dark/50 py-4 text-center text-sm">
            暂无可用牌阵
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {spreads.map((spread) => (
              <button
                key={spread.id}
                onClick={() => {
                  console.log('[TarotInFlow] 选择牌阵:', spread);
                  selectSpread(spread);
                }}
                className={`p-3 rounded-lg border-2 transition-all text-left ${
                  selectedSpread?.id === spread.id
                    ? 'border-mystic-gold bg-mystic-gold/20 scale-105 shadow-lg'
                    : 'border-mystic-gold/30 bg-mystic-dark/50 hover:border-mystic-gold/60'
                }`}
              >
                <div className="mystic-text font-semibold text-sm mb-1">{spread.name}</div>
                <div className="mystic-text-muted text-xs">{spread.cardCount}张牌</div>
                {spread.description && (
                  <div className="mystic-text-secondary text-xs mt-1 line-clamp-2">
                    {spread.description}
                  </div>
                )}
              </button>
            ))}
          </div>
        )}

        {/* 已选择牌阵提示 */}
        {selectedSpread && !isLoadingSpreads && (
          <div className="mt-2 text-xs mystic-gold/70 fade-in">
            ✅ 已选择：{selectedSpread.name}
          </div>
        )}
      </div>

      {/* 步骤2: 输入问题 */}
      {selectedSpread && (
        <div>
          <div className="text-sm font-semibold mystic-text mb-2">2️⃣ 您的问题（可选）</div>
          <div className="mb-2 mystic-text-secondary text-xs">
            💡 问题不影响抽卡结果，但能让AI的解读更贴合你的需求
          </div>
          <textarea
            value={question}
            onChange={(e) => setLocalQuestion(e.target.value)}
            placeholder="例如：我的事业发展如何？&#10;或者留空获取整体运势解读"
            className="w-full mystic-input h-16 resize-none text-sm"
          />
          <div className="mt-2 flex flex-wrap gap-1">
            {[
              { label: '💼 事业', q: '我的事业发展如何？' },
              { label: '💕 感情', q: '我的感情运势如何？' },
              { label: '💰 财运', q: '最近财运怎么样？' },
              { label: '🌟 运势', q: '近期整体运势如何？' },
            ].map((item) => (
              <button
                key={item.label}
                onClick={() => setLocalQuestion(item.q)}
                className="text-xs px-2 py-1 rounded border border-mystic-gold/30 text-mystic-gold/70 hover:bg-mystic-gold/10 transition"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 步骤3: 抽牌 */}
      {selectedSpread && drawnCards.length === 0 && (
        <div className="text-center fade-in">
          <button
            onClick={handleDrawCards}
            className="mystic-button px-6 py-2 hover:scale-105 transition-transform"
          >
            🃏 开始抽牌
          </button>
        </div>
      )}

      {/* 步骤4: 查看抽牌结果 */}
      {drawnCards.length > 0 && (
        <div>
          <div className="text-sm font-semibold mystic-text mb-2">3️⃣ 抽牌结果</div>
          <p className="mystic-text-secondary text-xs mb-3">✨ 点击卡牌翻面查看</p>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mb-4">
            {drawnCards.map((drawn, index) => {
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
                          className={`w-full h-full rounded-lg border-2 p-2 flex flex-col ${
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
                              <div className="text-base mb-1">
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

          {/* 步骤5: 开始解读 */}
          <div className="text-center fade-in">
            <button
              onClick={handleStartReading}
              className="mystic-button px-6 py-2 hover:scale-105 transition-transform"
            >
              🔮 开始解读
            </button>
            <p className="text-xs mystic-text-secondary mt-2">
              点击后AI开始流式解读
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

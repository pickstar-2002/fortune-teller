// 塔罗占卜气泡弹窗组件

import { useState, useEffect, useRef } from 'react';
import { useTarotStore, type DrawnCard } from '../../store/tarotStore';
import { X, Sparkles } from 'lucide-react';
import { getSpreads } from '../../services/tarotService';

interface TarotModalProps {
  onClose: () => void;
  onDrawComplete?: (cards: DrawnCard[], question: string, spreadName: string) => void;
  onStartReading?: (cards: DrawnCard[], question: string, spreadName: string) => void;
}

/**
 * 富文本格式化器 - 复用App.tsx中的逻辑
 */
function formatRichText(content: string): JSX.Element {
  const lines = content.split('\n');

  return (
    <>
      {lines.map((line, lineIdx) => {
        if (!line.trim()) return <br key={lineIdx} />;

        let formattedLine = line;

        // **粗体** -> <strong>
        formattedLine = formattedLine.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        // *斜体* -> <em>
        formattedLine = formattedLine.replace(/\*([^*]+)\*/g, '<em>$1</em>');

        // 数字列表添加emoji
        if (/^\d+\./.test(formattedLine)) {
          const num = formattedLine.match(/^(\d+)\./)?.[1];
          const emojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
          const emoji = num && parseInt(num) <= 10 ? emojis[parseInt(num) - 1] : `${num}.`;
          formattedLine = formattedLine.replace(/^\d+\./, emoji);
        }

        // 无序列表添加sparkle emoji
        if (/^[\-\•]\s/.test(formattedLine)) {
          formattedLine = formattedLine.replace(/^[\-\•]\s/, '✨ ');
        }

        // 特定关键词添加emoji
        const emojiMap: Record<string, string> = {
          '整体': '🌟', '能量': '⚡', '建议': '💡', '指引': '🧭',
          '命运': '🔮', '转折': '🌀', '挑战': '⚔️', '机会': '🎯',
          '爱情': '💕', '事业': '💼', '财富': '💰', '健康': '🏥',
          '未来': '🚀', '过去': '🕰️', '现在': '⏳',
          '牌义': '🃏', '解读': '📖', '正位': '✅', '逆位': '🔄',
          '阿卡纳': '🎴', '塔罗': '🔮', '牌阵': '🎴',
        };

        for (const [keyword, emoji] of Object.entries(emojiMap)) {
          const regex = new RegExp(`(?<!^.*${emoji}.*)${keyword}`, 'g');
          formattedLine = formattedLine.replace(regex, `${emoji}${keyword}`);
        }

        return (
          <p
            key={lineIdx}
            dangerouslySetInnerHTML={{ __html: formattedLine }}
            className="leading-relaxed"
          />
        );
      })}
    </>
  );
}

export default function TarotModal({ onClose, onDrawComplete, onStartReading }: TarotModalProps) {
  const {
    spreads,
    setSpreads,
    selectedSpread,
    selectSpread,
    drawnCards,
    currentQuestion,
    setQuestion,
    drawCards,
    clearReading,
  } = useTarotStore();

  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());
  const [question, setLocalQuestion] = useState('');
  const [isLoadingSpreads, setIsLoadingSpreads] = useState(true);
  const modalRef = useRef<HTMLDivElement>(null);

  // 加载牌阵数据
  useEffect(() => {
    const loadSpreads = async () => {
      setIsLoadingSpreads(true);
      try {
        const data = await getSpreads();
        setSpreads(data);
        console.log('[TarotModal] Loaded spreads:', data.length);
      } catch (error) {
        console.error('[TarotModal] Failed to load spreads:', error);
      } finally {
        setIsLoadingSpreads(false);
      }
    };
    loadSpreads();
  }, [setSpreads]);

  // 点击外部关闭
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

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

    // 调用父组件传递的开始解读函数
    if (onStartReading) {
      onStartReading(drawnCards, question || currentQuestion, selectedSpread.name);
      // 关闭弹窗
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div
        ref={modalRef}
        className="mystic-card max-w-4xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-mystic-gold/20">
          <h2 className="text-2xl font-bold mystic-text flex items-center gap-2">
            <Sparkles className="w-6 h-6" />
            塔罗占卜
          </h2>
          <button
            onClick={onClose}
            className="text-mystic-text-secondary hover:text-mystic-text p-1"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* 步骤1: 选择牌阵 */}
          <div>
            <h3 className="text-lg font-semibold mystic-text mb-3">1️⃣ 选择牌阵</h3>
            {isLoadingSpreads ? (
              <div className="flex items-center justify-center py-8">
                <div className="spinner"></div>
                <span className="ml-3 mystic-text-secondary">加载牌阵中...</span>
              </div>
            ) : spreads.length === 0 ? (
              <div className="mystic-card bg-mystic-dark/50 py-8 text-center">
                <p className="mystic-text-secondary">暂无可用牌阵</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-3">
                {spreads.map((spread) => (
                  <button
                    key={spread.id}
                    onClick={() => {
                      console.log('[TarotModal] 选择牌阵:', spread);
                      selectSpread(spread);
                    }}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedSpread?.id === spread.id
                        ? 'border-mystic-gold bg-mystic-gold/20 scale-105 shadow-lg'
                        : 'border-mystic-gold/30 bg-mystic-dark/50 hover:border-mystic-gold/60'
                    }`}
                  >
                    <div className="mystic-text font-semibold mb-1">{spread.name}</div>
                    <div className="mystic-text-muted text-sm">{spread.cardCount}张牌</div>
                    {spread.description && (
                      <div className="mystic-text-secondary text-xs mt-1">
                        {spread.description}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* 已选择牌阵提示 */}
            {selectedSpread && !isLoadingSpreads && (
              <div className="mt-3 text-sm mystic-gold/70 fade-in">
                ✅ 已选择：{selectedSpread.name}
              </div>
            )}
          </div>

          {/* 步骤2: 输入问题 */}
          {selectedSpread && (
            <div>
              <h3 className="text-lg font-semibold mystic-text mb-3">2️⃣ 您的问题（可选）</h3>
              <div className="mb-2 mystic-text-secondary text-xs">
                💡 问题不影响抽卡结果，但能让AI的解读更贴合你的需求
              </div>
              <textarea
                value={question}
                onChange={(e) => setLocalQuestion(e.target.value)}
                placeholder="例如：我的事业发展如何？&#10;或者留空获取整体运势解读"
                className="w-full mystic-input h-20 resize-none"
              />
              <div className="mt-2 flex flex-wrap gap-2">
                {[
                  { label: '💼 事业发展', q: '我的事业发展如何？' },
                  { label: '💕 感情婚姻', q: '我的感情运势如何？' },
                  { label: '💰 财运投资', q: '最近财运怎么样？' },
                  { label: '🏥 健康状况', q: '我的健康状况如何？' },
                  { label: '🌟 整体运势', q: '近期整体运势如何？' },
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
                className="mystic-button px-8 py-3 text-lg hover:scale-105 transition-transform"
              >
                🃏 开始抽牌
              </button>
            </div>
          )}

          {/* 调试信息 */}
          {process.env.NODE_ENV === 'development' && (
            <div className="text-xs mystic-text-secondary mt-4 p-2 bg-mystic-dark/30 rounded">
              调试: selectedSpread={!!selectedSpread}, drawnCards.length={drawnCards.length}
            </div>
          )}

          {/* 步骤4: 查看抽牌结果 */}
          {drawnCards.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mystic-text mb-3">3️⃣ 抽牌结果</h3>
              <p className="mystic-text-secondary text-sm mb-4">✨ 点击卡牌翻面查看</p>
              <div className="grid grid-cols-3 md:grid-cols-5 gap-4 mb-6">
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
                              <div className="text-4xl">🌙</div>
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
                                  <div className="text-lg mb-1">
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
                  className="mystic-button px-8 py-3 text-lg hover:scale-105 transition-transform"
                >
                  🔮 开始解读
                </button>
                <p className="text-xs mystic-text-secondary mt-2">
                  点击后卡牌将飞入对话框，AI开始解读
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

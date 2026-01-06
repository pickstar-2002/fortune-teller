// 塔罗牌展示组件

import { useTarotStore } from '../../store/tarotStore';
import { useState } from 'react';

/**
 * 富文本格式化器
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

export default function TarotCardDisplay() {
  const { drawnCards, isReading, currentReading } = useTarotStore();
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

  if (drawnCards.length === 0) {
    return (
      <div className="mystic-card text-center py-12">
        <div className="text-4xl mb-4">🃏</div>
        <p className="mystic-text-secondary">请先选择牌阵并抽牌</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 卡牌展示 */}
      <div>
        <h3 className="text-lg font-semibold mystic-text mb-3">🃏 抽牌结果</h3>
        <p className="mystic-text-secondary text-sm mb-4">✨ 点击卡牌翻面查看</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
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
                        className={`w-full h-full rounded-lg border-2 p-3 flex flex-col ${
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
                            <div className="text-2xl mb-1">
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
      </div>

      {/* 解读内容 */}
      {isReading || currentReading ? (
        <div className="mystic-card fade-in">
          <h3 className="text-xl font-bold mystic-text mb-4 flex items-center gap-2">
            🔮 占卜解读
          </h3>
          {isReading && !currentReading && (
            <div className="flex items-center gap-3 mb-4">
              <div className="spinner"></div>
              <span className="mystic-text-secondary">AI正在解读中...</span>
            </div>
          )}
          <div className="rich-text-content">
            {formatRichText(currentReading)}
          </div>
        </div>
      ) : null}
    </div>
  );
}

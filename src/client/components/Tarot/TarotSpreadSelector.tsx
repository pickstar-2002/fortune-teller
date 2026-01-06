// 牌阵选择组件

import { useEffect } from 'react';
import { useTarotStore } from '../../store/tarotStore';
import { getSpreads } from '../../services/tarotService';

export default function TarotSpreadSelector() {
  const { spreads, selectedSpread, selectSpread, setSpreads } = useTarotStore();

  useEffect(() => {
    const loadSpreads = async () => {
      try {
        const data = await getSpreads();
        setSpreads(data);
      } catch (error) {
        console.error('Failed to load spreads:', error);
      }
    };
    loadSpreads();
  }, [setSpreads]);

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold mystic-text">选择牌阵</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {spreads.map((spread) => (
          <button
            key={spread.id}
            onClick={() => selectSpread(spread)}
            className={`p-4 rounded-lg border-2 transition-all ${
              selectedSpread?.id === spread.id
                ? 'border-mystic-gold bg-mystic-gold/20'
                : 'border-mystic-gold/30 bg-mystic-dark/50 hover:border-mystic-gold/60'
            }`}
          >
            <div className="mystic-text font-semibold mb-1">{spread.name}</div>
            <div className="mystic-text-muted text-sm">{spread.cardCount}张牌</div>
            {spread.description && (
              <div className="mystic-text-secondary text-xs mt-2">
                {spread.description}
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

// 塔罗状态管理

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface TarotCard {
  id: string;
  name: string;
  nameEn: string;
  type: 'major' | 'minor';
  number?: number;
  suit?: string;
  meaningUp: string[];
  meaningReversed: string[];
  keywords: string[];
}

export interface SpreadPosition {
  id: string;
  name: string;
  meaning: string;
}

export interface TarotSpread {
  id: string;
  name: string;
  description?: string;
  cardCount: number;
  positions: SpreadPosition[];
}

export interface DrawnCard {
  card: TarotCard;
  position: SpreadPosition;
  isReversed: boolean;
}

interface ReadingHistory {
  id: string;
  spreadId: string;
  spreadName: string;
  question: string;
  cards: DrawnCard[];
  reading: string;
  timestamp: number;
}

interface TarotStore {
  // 状态
  allCards: TarotCard[];
  spreads: TarotSpread[];
  selectedSpread: TarotSpread | null;
  drawnCards: DrawnCard[];
  currentQuestion: string;
  isReading: boolean;
  currentReading: string;
  readingHistory: ReadingHistory[];

  // 操作
  setAllCards: (cards: TarotCard[]) => void;
  setSpreads: (spreads: TarotSpread[]) => void;
  selectSpread: (spread: TarotSpread) => void;
  drawCards: () => Promise<void>;
  setQuestion: (question: string) => void;
  setIsReading: (isReading: boolean) => void;
  setCurrentReading: (reading: string) => void;
  appendReading: (text: string) => void;
  clearReading: () => void;
  resetTarotState: () => void;
  addToHistory: (reading: ReadingHistory) => void;
  clearHistory: () => void;
}

export const useTarotStore = create<TarotStore>()(
  persist(
    (set, get) => ({
      // 初始状态
      allCards: [],
      spreads: [],
      selectedSpread: null,
      drawnCards: [],
      currentQuestion: '',
      isReading: false,
      currentReading: '',
      readingHistory: [],

      // 设置所有塔罗牌
      setAllCards: (cards) => {
        set({ allCards: cards });
      },

      // 设置牌阵列表
      setSpreads: (spreads) => {
        set({ spreads });
      },

      // 选择牌阵
      selectSpread: (spread) => {
        set({ selectedSpread: spread, drawnCards: [], currentReading: '' });
      },

      // 抽牌
      drawCards: async () => {
        const { selectedSpread } = get();
        if (!selectedSpread) {
          return;
        }

        try {
          const response = await fetch('/api/tarot/draw', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ spreadId: selectedSpread.id }),
          });

          const data = await response.json();
          if (data.success) {
            set({ drawnCards: data.data });
          }
        } catch (error) {
          console.error('Failed to draw cards:', error);
        }
      },

      // 设置问题
      setQuestion: (question) => {
        set({ currentQuestion: question });
      },

      // 设置解读状态
      setIsReading: (isReading) => {
        set({ isReading });
      },

      // 设置解读内容
      setCurrentReading: (reading) => {
        set({ currentReading: reading });
      },

      // 追加解读内容（流式）
      appendReading: (text) => {
        set((state) => ({
          currentReading: state.currentReading + text,
        }));
      },

      // 清空解读
      clearReading: () => {
        set({ currentReading: '', drawnCards: [] });
      },

      // 重置塔罗状态（完整重置，包括选择的牌阵）
      resetTarotState: () => {
        set({
          selectedSpread: null,
          drawnCards: [],
          currentQuestion: '',
          currentReading: '',
          isReading: false,
        });
      },

      // 添加到历史记录（防抖动，避免频繁写入 localStorage）
      addToHistory: (reading) => {
        set((state) => ({
          readingHistory: [...state.readingHistory, reading],
        }));
      },

      // 清空历史
      clearHistory: () => {
        set({ readingHistory: [] });
      },
    }),
    {
      name: 'fortune-teller-tarot',
      partialize: (state) => ({
        readingHistory: state.readingHistory,
      }),
      // 跳过 hydration，避免状态同步导致的无限刷新
      skipHydration: true,
      // 防止频繁写入
      version: 1,
    }
  )
);

// 塔罗牌类型定义

export interface TarotCard {
  id: string;
  name: string;
  nameEn: string;
  type: 'major' | 'minor';
  number?: number;
  suit?: 'wands' | 'cups' | 'swords' | 'pentacles';
  meaningUp: string[];
  meaningReversed: string[];
  keywords: string[];
  element?: string;
  astrology?: string;
  isReversed?: boolean;
}

export interface SpreadPosition {
  id: string;
  name: string;
  meaning: string;
}

export interface TarotSpread {
  id: string;
  name: string;
  cardCount: number;
  positions: SpreadPosition[];
}

export interface DrawnCard {
  card: TarotCard;
  position: SpreadPosition;
  isReversed: boolean;
}

export interface ReadingRequest {
  spreadId: string;
  question?: string;
  cards: DrawnCard[];
}

export interface ReadingResponse {
  overview: string;
  cardReadings: Array<{
    cardName: string;
    position: string;
    meaning: string;
  }>;
  synthesis: string;
  guidance: string;
  comfort: string;
}

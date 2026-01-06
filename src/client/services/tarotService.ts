// 塔罗API服务

export interface TarotCard {
  id: string;
  name: string;
  nameEn: string;
  type: string;
  suit?: string;
  number?: number;
  meaningUp: string[];
  meaningReversed: string[];
  keywords: string[];
}

export interface TarotSpread {
  id: string;
  name: string;
  description?: string;
  cardCount: number;
  positions: Array<{
    id: string;
    name: string;
    meaning: string;
  }>;
}

export interface DrawnCard {
  card: TarotCard;
  position: {
    id: string;
    name: string;
    meaning: string;
  };
  isReversed: boolean;
}

/**
 * 获取所有塔罗牌
 */
export async function getAllCards(): Promise<TarotCard[]> {
  const response = await fetch('/api/tarot/cards');
  const data = await response.json();
  if (data.success) {
    return data.data;
  }
  throw new Error(data.error);
}

/**
 * 获取所有牌阵
 */
export async function getSpreads(): Promise<TarotSpread[]> {
  const response = await fetch('/api/tarot/spreads');
  const data = await response.json();
  if (data.success) {
    return data.data;
  }
  throw new Error(data.error);
}

/**
 * 抽牌
 */
export async function drawCards(spreadId: string): Promise<DrawnCard[]> {
  const response = await fetch('/api/tarot/draw', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ spreadId }),
  });
  const data = await response.json();
  if (data.success) {
    return data.data;
  }
  throw new Error(data.error);
}

/**
 * AI解读（流式）
 */
export async function* streamReading(
  spreadId: string,
  question: string,
  cards: DrawnCard[],
  useKnowledge = false
): AsyncGenerator<string> {
  const response = await fetch('/api/tarot/reading', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      spreadId,
      question,
      cards,
      useKnowledge,
    }),
  });

  if (!response.ok) {
    throw new Error(`Reading failed: ${response.statusText}`);
  }

  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error('No response body');
  }

  const decoder = new TextDecoder();

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const text = decoder.decode(value, { stream: true });
      yield text;
    }
  } finally {
    reader.releaseLock();
  }
}

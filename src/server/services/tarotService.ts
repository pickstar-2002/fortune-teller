// 塔罗服务 - 牌库管理和解读

import { TarotCard, TarotSpread, DrawnCard, ReadingRequest, ReadingResponse } from '../types/tarot.js';
import { streamChat } from './modelscopeService.js';
import fs from 'fs/promises';
import path from 'path';

// 塔罗牌数据缓存
let allCards: TarotCard[] = [];
let spreads: TarotSpread[] = [];

const DATA_DIR = './src/data/tarot';

/**
 * 加载塔罗牌数据
 */
export async function loadTarotData(): Promise<void> {
  try {
    const majorData = await fs.readFile(path.join(DATA_DIR, 'major-arcana.json'), 'utf-8');
    // 加载所有四个小阿卡纳牌组
    const wandsData = await fs.readFile(path.join(DATA_DIR, 'minor-arcana.json'), 'utf-8');
    const swordsData = await fs.readFile(path.join(DATA_DIR, 'minor-arcana-swords.json'), 'utf-8');
    const pentaclesData = await fs.readFile(path.join(DATA_DIR, 'minor-arcana-pentacles.json'), 'utf-8');
    const spreadsData = await fs.readFile(path.join(DATA_DIR, 'spreads.json'), 'utf-8');

    const majorCards: TarotCard[] = JSON.parse(majorData);
    const wandsCards: TarotCard[] = JSON.parse(wandsData);
    const swordsCards: TarotCard[] = JSON.parse(swordsData);
    const pentaclesCards: TarotCard[] = JSON.parse(pentaclesData);

    // 合并所有牌组：大阿卡纳(22) + 权杖(28) + 宝剑(14) + 星币(14) = 78张
    allCards = [...majorCards, ...wandsCards, ...swordsCards, ...pentaclesCards];
    spreads = JSON.parse(spreadsData);

    console.log(`Loaded ${allCards.length} tarot cards (22 Major + ${allCards.length - 22} Minor) and ${spreads.length} spreads`);
  } catch (error) {
    console.error('Failed to load tarot data:', error);
    // 使用默认数据
    allCards = getDefaultCards();
    spreads = getDefaultSpreads();
  }
}

/**
 * 获取所有塔罗牌
 */
export function getAllCards(): TarotCard[] {
  return allCards;
}

/**
 * 根据ID获取塔罗牌
 */
export function getCardById(id: string): TarotCard | undefined {
  return allCards.find(card => card.id === id);
}

/**
 * 获取所有牌阵
 */
export function getAllSpreads(): TarotSpread[] {
  return spreads;
}

/**
 * 根据ID获取牌阵
 */
export function getSpreadById(id: string): TarotSpread | undefined {
  return spreads.find(spread => spread.id === id);
}

/**
 * 随机抽牌
 */
export function drawCards(count: number, allowRepeats: boolean = false): TarotCard[] {
  if (allowRepeats) {
    return Array.from({ length: count }, () =>
      allCards[Math.floor(Math.random() * allCards.length)]
    );
  }

  // 不重复抽牌
  const shuffled = [...allCards].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, allCards.length));
}

/**
 * 执行占卜（抽牌+随机正逆位）
 */
export function performReading(spreadId: string): DrawnCard[] {
  const spread = getSpreadById(spreadId);
  if (!spread) {
    throw new Error(`牌阵不存在: ${spreadId}`);
  }

  const cards = drawCards(spread.cardCount, false);

  return spread.positions.map((position, index) => {
    const card = cards[index];
    const isReversed = Math.random() > 0.5;

    return {
      card: {
        ...card,
        isReversed,
      },
      position,
      isReversed,
    };
  });
}

/**
 * AI解读占卜结果（流式）
 */
export async function* interpretReading(
  request: ReadingRequest,
  knowledgeContext?: string
): AsyncGenerator<string, void, unknown> {
  const { spreadId, question, cards } = request;
  const spread = getSpreadById(spreadId);
  if (!spread) {
    throw new Error(`牌阵不存在: ${spreadId}`);
  }

  // 构建系统提示词
  let systemPrompt = `你是一位专业的塔罗占卜师，擅长通过塔罗牌为人们提供指导和心理按摩。

你的解读风格：
- 神秘而温暖，富有洞察力
- 结合牌义、牌位和用户问题进行深入分析
- 提供实用而积极的建议
- 给予温暖的心理支持和鼓励

回答格式要求：
- 使用Markdown格式增强可读性
- **关键词**用粗体标注（如 **整体能量**、**建议**、**命运**）
- 使用列表组织内容（数字列表 1. 2. 3. 或无序列表 - ）
- 段落之间用空行分隔，便于阅读
- 开头可以有简短的问候语

解读结构：
1. **整体概况**：牌阵整体的能量基调
2. **逐牌解读**：每张牌在对应位置的含义
3. **综合分析**：牌与牌之间的关联和启示
4. **建议指引**：实用的行动建议
5. **心理按摩**：温暖的鼓励话语

示例格式：
🔮 欢迎来到塔罗占卜

**整体能量**
这张牌阵展现了...

**逐牌解读**
1. 过去位置：...
2. 现在位置：...
3. 未来位置：...

**建议**
- 相信自己的直觉
- ...

请用温暖、专业的语调进行解读。`;

  if (knowledgeContext) {
    systemPrompt += `\n\n【参考知识库】\n${knowledgeContext}\n\n请结合以上知识库内容进行解读。`;
  }

  // 构建用户消息
  let userMessage = `请为我解读以下塔罗牌占卜结果：

**牌阵**：${spread.name}
**问题**：${question || '无特定问题'}

**抽牌结果**：
`;

  cards.forEach((drawn, index) => {
    const meaning = drawn.isReversed
      ? drawn.card.meaningReversed.join('、')
      : drawn.card.meaningUp.join('、');
    userMessage += `\n${index + 1}. **${drawn.position.name}**：${drawn.card.name}（${drawn.isReversed ? '逆位' : '正位'}）\n   含义：${meaning}\n`;
  });

  userMessage += `\n请按照上述结构进行详细解读。`;

  // 流式生成解读
  try {
    yield* streamChat([{ role: 'user', content: userMessage }], systemPrompt);
  } catch (error: any) {
    console.error('Tarot interpretation error:', error);
    throw new Error(`解读生成失败: ${error.message}`);
  }
}

/**
 * 获取默认塔罗牌数据（大阿卡纳）
 */
function getDefaultCards(): TarotCard[] {
  return [
    {
      id: '0',
      name: '愚者',
      nameEn: 'The Fool',
      type: 'major',
      number: 0,
      meaningUp: ['新的开始', '冒险', '无限可能', '纯真', '自由'],
      meaningReversed: ['鲁莽', '缺乏计划', '幼稚', '冒险', '不稳定'],
      keywords: ['开始', '自由', '自发性'],
      element: 'air',
      astrology: '天王星',
    },
    {
      id: '1',
      name: '魔术师',
      nameEn: 'The Magician',
      type: 'major',
      number: 1,
      meaningUp: ['创造力', '能力', '技能', '意志力', '自信'],
      meaningReversed: ['欺骗', '能力不足', '意志薄弱', '缺乏方向'],
      keywords: ['创造', '能力', '意志'],
      element: 'mercury',
      astrology: '水星',
    },
    // ... 其他大阿卡纳牌
  ];
}

/**
 * 获取默认牌阵数据
 */
function getDefaultSpreads(): TarotSpread[] {
  return [
    {
      id: 'single',
      name: '单张牌',
      cardCount: 1,
      positions: [
        { id: 'present', name: '当下', meaning: '当前状况和能量' },
      ],
    },
    {
      id: 'three-card',
      name: '三张牌阵',
      cardCount: 3,
      positions: [
        { id: 'past', name: '过去', meaning: '事情过去的背景' },
        { id: 'present', name: '现在', meaning: '当前的状况' },
        { id: 'future', name: '未来', meaning: '可能的发展方向' },
      ],
    },
    {
      id: 'celtic-cross',
      name: '凯尔特十字',
      cardCount: 10,
      positions: [
        { id: 'present', name: '当下', meaning: '当前状况' },
        { id: 'challenge', name: '挑战', meaning: '面临的障碍' },
        { id: 'past', name: '过去', meaning: '过去的影响' },
        { id: 'future', name: '未来', meaning: '未来的可能' },
        { id: 'above', name: '上方', meaning: '最佳结果' },
        { id: 'below', name: '下方', meaning: '根本原因' },
        { id: 'advice', name: '建议', meaning: '应采取的行动' },
        { id: 'external', name: '外部', meaning: '外部影响' },
        { id: 'hopes', name: '希望', meaning: '内心期望' },
        { id: 'outcome', name: '结果', meaning: '最终 outcome' },
      ],
    },
  ];
}

// 初始化时加载数据
loadTarotData().catch(console.error);

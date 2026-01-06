// 塔罗占卜路由

import { Router } from 'express';
import {
  getAllCards,
  getAllSpreads,
  performReading,
  interpretReading,
} from '../services/tarotService.js';
import { retrieveContext } from '../services/ragService.js';

const router = Router();

/**
 * 获取所有塔罗牌
 */
router.get('/cards', (req, res) => {
  try {
    const cards = getAllCards();
    res.json({
      success: true,
      data: cards,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * 获取所有牌阵
 */
router.get('/spreads', (req, res) => {
  try {
    const spreads = getAllSpreads();
    res.json({
      success: true,
      data: spreads,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * 抽牌占卜
 */
router.post('/draw', (req, res) => {
  try {
    const { spreadId } = req.body;

    if (!spreadId) {
      return res.status(400).json({
        success: false,
        error: '请选择牌阵',
      });
    }

    const result = performReading(spreadId);
    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * AI解读占卜结果（SSE 流式）
 */
router.post('/reading', async (req, res) => {
  try {
    const { spreadId, question, cards, useKnowledge = false } = req.body;

    if (!spreadId || !cards || !Array.isArray(cards)) {
      return res.status(400).json({
        success: false,
        error: '请求参数错误',
      });
    }

    // 设置 SSE 响应头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const sendSSE = (type: string, data?: any) => {
      res.write(`data: ${JSON.stringify({ type, data })}\n\n`);
    };

    sendSSE('start');

    // 获取知识库上下文
    let knowledgeContext = '';
    if (useKnowledge && question) {
      try {
        const { sources } = await retrieveContext(question);
        if (sources.length > 0) {
          sendSSE('sources', sources);
          knowledgeContext = sources.map(s => s.text).join('\n\n');
        }
      } catch (error) {
        console.error('Failed to retrieve knowledge:', error);
      }
    }

    // 生成解读
    const generator = interpretReading(
      { spreadId, question, cards },
      knowledgeContext
    );

    for await (const chunk of generator) {
      sendSSE('content', chunk);
    }

    sendSSE('end');
    res.end();
  } catch (error: any) {
    console.error('Reading error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    } else {
      res.write(`data: ${JSON.stringify({ type: 'error', data: error.message })}\n\n`);
      res.end();
    }
  }
});

export default router;

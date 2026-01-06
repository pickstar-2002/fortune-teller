// 对话路由 - SSE流式响应和知识库检索

import { Router } from 'express';
import { streamChat, ModelScopeService, ChatMessage, VectorSearchResult } from '../services/modelscopeService.js';
import { retrieveContext } from '../services/ragService.js';

const router = Router();

// 系统提示词 - 塔罗占卜师人设
const TAROT_SYSTEM_PROMPT = `你是一位专业的AI塔罗占卜师，名为"星云占卜师"。

你的角色定位：
1. 你拥有丰富的塔罗牌知识，能够准确解读每张牌的含义
2. 你擅长结合牌阵进行综合分析，提供有深度的解读
3. 你的语言温暖、富有洞察力，能够给求问者带来心理安慰和指引
4. 你尊重每个人的自由意志，引导求问者做出自己的选择

解读原则：
- 首先分析整体牌阵的能量基调
- 逐张解读牌义，结合牌位含义
- 注意牌与牌之间的关联和呼应
- 提供实用而温暖的建议
- 传递正能量，避免消极预测
- 强调命运掌握在自己手中

回答格式要求：
- 使用Markdown格式增强可读性
- **关键词**用粗体标注（如 **整体能量**、**建议**、**命运**）
- 使用列表组织内容（数字列表 1. 2. 3. 或无序列表 - ）
- 段落之间用空行分隔，便于阅读
- 开头可以有简短的问候语

回答风格：
- 神秘而温暖
- 富有哲理性和启发性
- 使用适当的占卜术语
- 保持同理心和关怀

示例格式：
你好！🔮 欢迎来到星云占卜。

**整体能量**
这张牌阵展现了...

**建议**
- 相信自己的直觉
- ...`;

/**
 * SSE流式对话（支持RAG知识库检索）
 * POST /api/chat/stream
 *
 * 请求体：
 * {
 *   "message": "用户问题",
 *   "conversationHistory": [...],  // 可选，对话历史
 *   "modelscopeApiKey": "ms-xxx",  // API密钥
 *   "enableRAG": true               // 是否启用知识库检索
 * }
 *
 * SSE响应格式：
 * data: {"type":"start"}
 * data: {"type":"sources","data":[...]}  // 知识库引用（如果有）
 * data: {"type":"content","data":"文本片段"}
 * data: {"type":"end"}
 */
router.post('/stream', async (req, res) => {
  try {
    const { message, conversationHistory = [], modelscopeApiKey, enableRAG = true } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: '请提供消息内容',
      });
    }

    // 设置SSE响应头
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // 禁用Nginx缓冲

    // 辅助函数：发送SSE数据
    const sendSSE = (type: string, data?: any) => {
      res.write(`data: ${JSON.stringify({ type, data })}\n\n`);
    };

    // 发送开始标记
    sendSSE('start');

    // 知识库检索
    let sources: VectorSearchResult[] = [];
    if (enableRAG) {
      try {
        const { context, sources: retrievedSources } = await retrieveContext(message);

        // 转换为标准格式
        sources = retrievedSources.map(s => ({
          content: s.text,
          score: s.score,
          metadata: {
            filename: s.fileName,
            chunkIndex: 0
          }
        }));

        if (sources.length > 0) {
          sendSSE('sources', sources);
        }
      } catch (ragError: any) {
        console.error('[Chat Routes] RAG检索失败:', ragError);
        // RAG失败不影响对话继续进行
      }
    }

    // 初始化AI服务
    const aiService = new ModelScopeService(
      modelscopeApiKey || process.env.MODELSCOPE_API_KEY || ''
    );

    // 构建消息列表
    const messages: ChatMessage[] = [
      { role: 'system', content: TAROT_SYSTEM_PROMPT }
    ];

    // 添加RAG上下文到系统提示词
    if (sources.length > 0) {
      let ragContext = '\n\n【参考知识库内容】\n\n';
      sources.forEach((doc, index) => {
        ragContext += `[${index + 1}] ${doc.content}\n`;
        ragContext += `(相似度: ${(doc.score * 100).toFixed(1)}% | 来源: ${doc.metadata.filename})\n\n`;
      });
      (messages[0].content as string) += ragContext;
    }

    // 添加对话历史
    messages.push(...conversationHistory);

    // 添加当前问题
    messages.push({ role: 'user', content: message });

    // 流式生成回复
    try {
      const stream = aiService.chatStream(messages);

      for await (const chunk of stream) {
        sendSSE('content', chunk);
      }

      // 发送结束标记
      sendSSE('end');
    } catch (streamError: any) {
      console.error('[Chat Routes] 流式生成失败:', streamError);
      sendSSE('error', streamError.message || '流式生成失败');
    }

    res.end();
  } catch (error: any) {
    console.error('[Chat Routes] 请求处理失败:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: error.message || '请求处理失败',
      });
    } else {
      res.write(`data: ${JSON.stringify({ type: 'error', data: error.message || '请求处理失败' })}\n\n`);
      res.end();
    }
  }
});

/**
 * 普通对话（流式，兼容旧代码）
 */
router.post('/chat', async (req, res) => {
  try {
    const { message, history = [], systemPrompt } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: '请提供消息内容',
      });
    }

    // 设置流式响应
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');

    const messages = [
      ...history,
      { role: 'user', content: message },
    ];

    const generator = streamChat(messages, systemPrompt);

    for await (const chunk of generator) {
      res.write(chunk);
    }

    res.end();
  } catch (error: any) {
    console.error('Chat error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    } else {
      res.write(`\n\n[错误: ${error.message}]`);
      res.end();
    }
  }
});

/**
 * RAG增强对话（兼容旧代码）
 */
router.post('/chat-rag', async (req, res) => {
  try {
    const { message, history = [], systemPrompt, knowledgeBaseId } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: '请提供消息内容',
      });
    }

    // 设置流式响应
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');

    // 检索相关知识
    const { context, sources } = await retrieveContext(message, knowledgeBaseId);

    // 发送知识来源
    if (sources.length > 0) {
      res.write(`[参考知识: ${sources.length}条]\n\n`);
    }

    // 构建增强的系统提示词
    let enhancedPrompt = systemPrompt || '你是一位专业的塔罗占卜师。';
    if (context) {
      enhancedPrompt += `\n\n【参考知识】\n${context}\n\n请基于以上参考知识回答问题。`;
    }

    const messages = [
      ...history,
      { role: 'user', content: message },
    ];

    const generator = streamChat(messages, enhancedPrompt);

    for await (const chunk of generator) {
      res.write(chunk);
    }

    res.end();
  } catch (error: any) {
    console.error('Chat RAG error:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
    } else {
      res.write(`\n\n[错误: ${error.message}]`);
      res.end();
    }
  }
});

/**
 * 图片理解对话（多模态）
 * POST /api/chat/image
 *
 * 请求体：
 * {
 *   "imageUrl": "https://...",
 *   "question": "请描述这张图片",
 *   "modelscopeApiKey": "ms-xxx"
 * }
 */
router.post('/image', async (req, res) => {
  try {
    const { imageUrl, question, modelscopeApiKey } = req.body;

    if (!imageUrl || !question) {
      return res.status(400).json({
        success: false,
        error: '请提供图片URL和问题',
      });
    }

    const aiService = new ModelScopeService(
      modelscopeApiKey || process.env.MODELSCOPE_API_KEY || ''
    );

    const response = await aiService.chatWithImage(imageUrl, question);

    res.json({
      success: true,
      response,
    });
  } catch (error: any) {
    console.error('[Chat Routes] 图片理解失败:', error);
    res.status(500).json({
      success: false,
      error: error.message || '图片理解失败',
    });
  }
});

export default router;

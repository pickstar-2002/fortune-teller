// 魔搭AI服务 - 对话和向量化
// 连接魔搭社区两个AI模型：
// - Qwen3-Embedding-8B: 文本向量化（用于RAG检索）
// - Qwen3-VL-235B-A22B-Instruct: 多模态对话（支持图片理解）

import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.server' });

const MODELSCOPE_BASE_URL = process.env.MODELSCOPE_BASE_URL || 'https://api-inference.modelscope.cn/v1';
const CHAT_MODEL = process.env.MODELSCOPE_CHAT_MODEL || 'Qwen/Qwen3-VL-235B-A22B-Instruct';
const EMBEDDING_MODEL = process.env.MODELSCOPE_EMBEDDING_MODEL || 'Qwen/Qwen3-Embedding-8B';

// 聊天消息类型
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | Array<{
    type: 'text' | 'image_url';
    text?: string;
    image_url?: { url: string };
  }>;
}

// 向量搜索结果类型
export interface VectorSearchResult {
  content: string;
  score: number;
  metadata: {
    filename: string;
    chunkIndex: number;
    [key: string]: any;
  };
}

// 流式选项
export interface ChatStreamOptions {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
}

/**
 * 魔搭AI服务类
 * 封装魔搭社区两个AI模型的完整实现
 */
export class ModelScopeService {
  private client: OpenAI;
  private embeddingModel: string;
  private chatModel: string;

  constructor(apiKey: string) {
    // 使用 OpenAI 兼容 API 连接魔搭社区
    this.client = new OpenAI({
      apiKey: apiKey,
      baseURL: MODELSCOPE_BASE_URL
    });
    this.embeddingModel = EMBEDDING_MODEL;
    this.chatModel = CHAT_MODEL;
  }

  /**
   * 生成文本向量（使用 Qwen3-Embedding-8B）
   */
  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await this.client.embeddings.create({
        model: this.embeddingModel,
        input: text,
        encoding_format: 'float'
      });

      // 修复: 添加完整的空值检查链
      if (!response?.data?.[0]?.embedding) {
        console.error('[ModelScope] Invalid embedding response:', response);
        throw new Error('向量化API返回了无效的响应格式');
      }

      return Array.from(response.data[0].embedding);
    } catch (error: any) {
      console.error('[ModelScope] Embedding Error:', error);
      // 输出更详细的错误信息
      if (error.response) {
        console.error('[ModelScope] API Response Error:', {
          status: error.response.status,
          data: error.response.data
        });
        if (error.response.data?.error?.message) {
          throw new Error(error.response.data.error.message);
        }
      }
      throw error;
    }
  }

  /**
   * 批量生成向量
   */
  async generateEmbeddingsBatch(texts: string[]): Promise<number[][]> {
    const embeddings: number[][] = [];
    for (const text of texts) {
      const embedding = await this.generateEmbedding(text);
      embeddings.push(embedding);
    }
    return embeddings;
  }

  /**
   * 普通对话（使用 Qwen3-VL-235B-A22B-Instruct）
   */
  async chat(messages: ChatMessage[]): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: this.chatModel,
        messages: messages as any,
        stream: false
      });

      return response.choices[0].message.content || '';
    } catch (error) {
      console.error('[ModelScope] Chat Error:', error);
      throw new Error('对话生成失败');
    }
  }

  /**
   * 流式对话
   */
  async *chatStream(messages: ChatMessage[]): AsyncGenerator<string> {
    try {
      const stream = await this.client.chat.completions.create({
        model: this.chatModel,
        messages: messages as any,
        stream: true
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          yield content;
        }
      }
    } catch (error: any) {
      console.error('[ModelScope] Stream Error:', error);
      // 输出更详细的错误信息以便调试
      if (error.response) {
        console.error('[ModelScope] API Response Error:', {
          status: error.response.status,
          data: error.response.data
        });
      }
      throw new Error(`流式对话失败: ${error.message || '未知错误'}`);
    }
  }

  /**
   * 图片理解对话（多模态）
   */
  async chatWithImage(imageUrl: string, question: string): Promise<string> {
    const messages: ChatMessage[] = [{
      role: 'user',
      content: [
        { type: 'text', text: question },
        { type: 'image_url', image_url: { url: imageUrl } }
      ]
    }];

    return await this.chat(messages);
  }

  /**
   * 获取客户端实例（用于兼容旧代码）
   */
  getClient(): OpenAI {
    return this.client;
  }
}

// ==================== 兼容旧代码的函数导出 ====================

// 默认客户端（使用环境变量中的密钥）
const defaultClient = new OpenAI({
  baseURL: MODELSCOPE_BASE_URL,
  apiKey: process.env.MODELSCOPE_API_KEY,
});

/**
 * 流式对话（兼容旧代码）
 */
export async function* streamChat(
  messages: Array<{ role: string; content: string }>,
  systemPrompt?: string
): AsyncGenerator<string, void, unknown> {
  const fullMessages = systemPrompt
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : messages;

  try {
    const response = await defaultClient.chat.completions.create({
      model: CHAT_MODEL,
      messages: fullMessages as any,
      stream: true,
    });

    for await (const chunk of response) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  } catch (error: any) {
    console.error('ModelScope chat error:', error);
    throw new Error(`AI对话失败: ${error.message}`);
  }
}

/**
 * 非流式对话（用于简单请求）
 */
export async function chat(
  messages: Array<{ role: string; content: string }>,
  systemPrompt?: string
): Promise<string> {
  const fullMessages = systemPrompt
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : messages;

  try {
    const response = await defaultClient.chat.completions.create({
      model: CHAT_MODEL,
      messages: fullMessages as any,
      stream: false,
    });

    return response.choices[0]?.message?.content || '';
  } catch (error: any) {
    console.error('ModelScope chat error:', error);
    throw new Error(`AI对话失败: ${error.message}`);
  }
}

/**
 * 获取单个文本的嵌入向量
 */
export async function getEmbedding(text: string): Promise<number[]> {
  try {
    const response = await defaultClient.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text,
      encoding_format: 'float',
    });

    // 修复: 添加完整的空值检查链
    if (!response?.data?.[0]?.embedding) {
      console.error('[ModelScope] Invalid embedding response:', response);
      throw new Error('向量化API返回了无效的响应格式');
    }

    return Array.from(response.data[0].embedding);
  } catch (error: any) {
    console.error('ModelScope embedding error:', error);
    // 输出更详细的错误信息
    if (error.response) {
      console.error('[ModelScope] API Response Error:', {
        status: error.response.status,
        data: error.response.data
      });
    }
    throw new Error(`向量化失败: ${error.message}`);
  }
}

/**
 * 批量获取嵌入向量
 */
export async function getEmbeddings(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) {
    return [];
  }

  // 如果文本数量过多，分批处理
  const batchSize = 10;
  const results: number[][] = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);

    try {
      const response = await defaultClient.embeddings.create({
        model: EMBEDDING_MODEL,
        input: batch,
        encoding_format: 'float',
      });

      const batchEmbeddings = response.data.map(item => item.embedding);
      results.push(...batchEmbeddings);
    } catch (error: any) {
      console.error('ModelScope batch embedding error:', error);
      throw new Error(`批量向量化失败: ${error.message}`);
    }

    // 添加延迟避免限流
    if (i + batchSize < texts.length) {
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  return results;
}

/**
 * 生成图片（异步任务）
 */
export async function generateImage(prompt: string): Promise<Buffer> {
  const commonHeaders = {
    'Authorization': `Bearer ${process.env.MODELSCOPE_API_KEY}`,
    'Content-Type': 'application/json',
  };

  // 提交异步任务
  const submitResponse = await fetch(
    `${MODELSCOPE_BASE_URL}/images/generations`,
    {
      method: 'POST',
      headers: { ...commonHeaders, 'X-ModelScope-Async-Mode': 'true' },
      body: JSON.stringify({
        model: 'Qwen/Qwen-Image',
        prompt: prompt,
      }),
    }
  );

  if (!submitResponse.ok) {
    throw new Error(`图片生成任务提交失败: ${submitResponse.statusText}`);
  }

  const { task_id } = await submitResponse.json();

  // 轮询任务状态
  while (true) {
    const statusResponse = await fetch(
      `${MODELSCOPE_BASE_URL}/tasks/${task_id}`,
      {
        headers: { ...commonHeaders, 'X-ModelScope-Task-Type': 'image_generation' },
      }
    );

    if (!statusResponse.ok) {
      throw new Error(`任务状态查询失败: ${statusResponse.statusText}`);
    }

    const data = await statusResponse.json();

    if (data.task_status === 'SUCCEED') {
      // 下载图片
      const imageResponse = await fetch(data.output_images[0]);
      if (!imageResponse.ok) {
        throw new Error(`图片下载失败: ${imageResponse.statusText}`);
      }
      return Buffer.from(await imageResponse.arrayBuffer());
    } else if (data.task_status === 'FAILED') {
      throw new Error('图片生成失败');
    }

    // 等待5秒后重试
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
}

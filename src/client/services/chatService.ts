// 对话API服务 - SSE流式接收和知识库引用

export interface ChatMessage {
  role: string;
  content: string;
}

export interface VectorSource {
  content: string;
  score: number;
  metadata: {
    filename: string;
    chunkIndex: number;
  };
}

export interface ChatRequest {
  message: string;
  conversationHistory?: Array<{ role: string; content: string }>;
  modelscopeApiKey: string;
  enableRAG?: boolean;
}

/**
 * SSE流式发送对话消息
 *
 * @param request 对话请求
 * @param onChunk 每收到一个文本块触发
 * @param onComplete 完成时触发，返回知识库引用（如果有）
 * @param onError 错误时触发
 */
export async function sendMessageStream(
  request: ChatRequest,
  onChunk: (chunk: string) => void,
  onComplete: (sources?: VectorSource[]) => void,
  onError: (error: string) => void
): Promise<void> {
  try {
    const response = await fetch('/api/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('无法读取响应流');
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let sources: VectorSource[] = [];

    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        onComplete(sources.length > 0 ? sources : undefined);
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.trim() && line.startsWith('data: ')) {
          const data = line.slice(6);
          try {
            const parsed = JSON.parse(data);

            if (parsed.type === 'content') {
              onChunk(parsed.data);
            } else if (parsed.type === 'sources') {
              sources = parsed.data;
            } else if (parsed.type === 'end') {
              onComplete(sources.length > 0 ? sources : undefined);
              return;
            } else if (parsed.type === 'error') {
              onError(parsed.data);
              return;
            }
          } catch (e) {
            // 忽略解析错误
          }
        }
      }
    }
  } catch (error: any) {
    onError(error.message || '流式请求失败');
  }
}

/**
 * 图片理解对话
 */
export async function chatWithImage(
  imageUrl: string,
  question: string,
  apiKey: string
): Promise<string> {
  const response = await fetch('/api/chat/image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageUrl,
      question,
      modelscopeApiKey: apiKey
    })
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.response;
}

// ==================== 兼容旧代码的导出 ====================

export interface ChatOptions {
  message: string;
  history?: ChatMessage[];
  systemPrompt?: string;
  useKnowledge?: boolean;
  knowledgeBaseId?: string;
}

/**
 * 普通对话（流式，兼容旧代码）
 */
export async function* streamChat(options: ChatOptions): AsyncGenerator<string> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    throw new Error(`Chat failed: ${response.statusText}`);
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

/**
 * RAG增强对话（兼容旧代码）
 */
export async function* streamRagChat(options: ChatOptions): AsyncGenerator<string> {
  const response = await fetch('/api/chat-rag', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    throw new Error(`Chat failed: ${response.statusText}`);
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

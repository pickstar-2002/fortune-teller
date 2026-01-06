// 对话状态管理 - 支持流式对话和知识库引用

import { create } from 'zustand';

// 知识库引用类型
export interface VectorSource {
  content: string;
  score: number;
  metadata: {
    filename: string;
    chunkIndex: number;
  };
}

// 塔罗占卜结果类型
export interface TarotReading {
  cards: any[];
  question: string;
  spreadName: string;
  isReading: boolean;
  reading: string;
}

// 聊天消息类型
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'tarot';  // 添加 'tarot' 类型
  content: string;
  timestamp: number;
  sources?: VectorSource[];  // 知识库引用
  tarotReading?: TarotReading;  // 塔罗占卜结果
  isTarotActive?: boolean;  // 塔罗占卜流程是否活跃
}

interface ChatStore {
  // 状态
  messages: ChatMessage[];
  isStreaming: boolean;
  isProcessing: boolean;
  currentStreamContent: string;
  currentSources: VectorSource[];  // 当前流式响应的知识库引用
  tarotReading: TarotReading | null;  // 塔罗占卜结果

  // 操作
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  setMessages: (messages: ChatMessage[]) => void;
  clearMessages: () => void;
  setStreaming: (isStreaming: boolean) => void;
  setProcessing: (isProcessing: boolean) => void;
  appendStreamContent: (content: string) => void;
  resetStreamContent: () => void;
  setCurrentSources: (sources: VectorSource[]) => void;
  setTarotReading: (reading: TarotReading | null) => void;
  getConversationHistory: () => Array<{ role: string; content: string }>;

  // 别名方法（用于兼容）
  setCurrentResponse: (content: string) => void;
  appendCurrentResponse: (content: string) => void;
  currentResponse: string;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  // 初始状态
  messages: [],
  isStreaming: false,
  isProcessing: false,
  currentStreamContent: '',
  currentSources: [],
  currentResponse: '',  // currentStreamContent 的别名
  tarotReading: null,  // 塔罗占卜结果

  // 添加消息
  addMessage: (message) => {
    const newMessage: ChatMessage = {
      ...message,
      id: `${Date.now()}-${Math.random()}`,
      timestamp: Date.now(),
    };
    set((state) => ({
      messages: [...state.messages, newMessage],
    }));
  },

  // 设置消息列表
  setMessages: (messages) => {
    set({ messages });
  },

  // 清空消息
  clearMessages: () => {
    set({ messages: [], currentStreamContent: '', currentSources: [], tarotReading: null });
  },

  // 设置流式状态
  setStreaming: (isStreaming) => {
    set({ isStreaming });
  },

  // 追加流式内容
  appendStreamContent: (content) => {
    set((state) => ({
      currentStreamContent: state.currentStreamContent + content,
    }));
  },

  // 重置流式内容
  resetStreamContent: () => {
    set({ currentStreamContent: '' });
  },

  // 设置当前知识库引用
  setCurrentSources: (sources) => {
    set({ currentSources: sources });
  },

  // 设置塔罗占卜结果
  setTarotReading: (reading) => {
    set({ tarotReading: reading });
  },

  // 获取对话历史（用于发送给AI）
  getConversationHistory: () => {
    return get().messages.map(m => ({
      role: m.role,
      content: m.content
    }));
  },

  // 设置处理状态
  setProcessing: (isProcessing) => {
    set({ isProcessing });
  },

  // 设置当前响应内容（别名）
  setCurrentResponse: (content) => {
    set({ currentStreamContent: content, currentResponse: content });
  },

  // 追加当前响应内容（别名）
  appendCurrentResponse: (content) => {
    set((state) => {
      const newContent = state.currentStreamContent + content;
      return {
        currentStreamContent: newContent,
        currentResponse: newContent
      };
    });
  },
}));

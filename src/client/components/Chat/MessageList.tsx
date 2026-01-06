// 消息列表组件 - 富文本显示和知识库引用

import React from 'react';
import { useChatStore, VectorSource } from '../../store/chatStore';

interface MessageListProps {
  messages: ReturnType<typeof useChatStore>['messages'];
  currentResponse: string;
  currentSources: VectorSource[];
  isProcessing: boolean;
}

/**
 * 知识库引用组件
 */
const KnowledgeSources: React.FC<{ sources: VectorSource[] }> = ({ sources }) => {
  return (
    <div className="mt-2 p-3 bg-mystic-purple/20 rounded-lg border border-mystic-purple/30">
      <div className="text-xs mystic-text-muted mb-2">📚 参考知识库</div>
      {sources.map((source, index) => (
        <div key={index} className="text-xs mystic-text-secondary mb-1 last:mb-0">
          <span className="font-medium">[{index + 1}]</span>{' '}
          {source.content.substring(0, 50)}...
          <span className="text-xs mystic-text-muted ml-2">
            {(source.score * 100).toFixed(0)}% · {source.metadata.filename}
          </span>
        </div>
      ))}
    </div>
  );
};

/**
 * 消息列表组件
 */
export const MessageList: React.FC<MessageListProps> = ({
  messages,
  currentResponse,
  currentSources,
  isProcessing
}) => {
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, currentResponse]);

  /**
   * 富文本格式化 - 支持**粗体**等标记
   */
  const formatContent = (content: string) => {
    return content
      .split('\n')
      .map((line, i) => {
        // 将 **文本** 转换为 <strong>标签
        line = line.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        // 将 *文本* 转换为 <em>标签（斜体）
        line = line.replace(/\*([^*]+)\*/g, '<em>$1</em>');
        return (
          <p key={i} dangerouslySetInnerHTML={{ __html: line || '&nbsp;' }} />
        );
      });
  };

  return (
    <div className="h-full p-6 space-y-4 custom-scrollbar overflow-y-auto">
      {/* 历史消息 */}
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div className={`flex flex-col max-w-[85%]`}>
            <div className={`flex items-end space-x-4`}>
              {/* 头像 */}
              {message.role === 'assistant' ? (
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-mystic-purple to-mystic-blue flex-shrink-0 flex items-center justify-center text-white text-xl font-bold shadow-lg mystic-glow">
                  🔮
                </div>
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex-shrink-0 flex items-center justify-center text-white text-xl border border-white/30">
                  👤
                </div>
              )}

              {/* 消息气泡 */}
              <div className={`px-6 py-4 message-bubble ${
                message.role === 'user'
                  ? 'bg-gradient-to-r from-mystic-purple to-mystic-blue text-white rounded-3xl rounded-br-lg shadow-lg'
                  : 'bg-white/10 backdrop-blur-sm text-white rounded-3xl rounded-bl-lg border border-mystic-purple/30'
              }`}>
                <div className="text-lg leading-relaxed whitespace-pre-wrap mystic-text">
                  {formatContent(message.content)}
                </div>
              </div>
            </div>

            {/* 知识库引用 */}
            {message.sources && message.sources.length > 0 && (
              <KnowledgeSources sources={message.sources} />
            )}
          </div>
        </div>
      ))}

      {/* 当前流式响应 + 打字机光标动画 */}
      {currentResponse && (
        <div className="flex justify-start">
          <div className="flex space-x-4 max-w-[80%]">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-mystic-purple to-mystic-blue flex-shrink-0 flex items-center justify-center text-white text-xl font-bold shadow-lg mystic-glow">
              🔮
            </div>
            <div className="px-6 py-4 bg-white/10 backdrop-blur-sm text-white rounded-3xl rounded-bl-lg border border-mystic-purple/30">
              <div className="text-lg leading-relaxed whitespace-pre-wrap mystic-text">
                {formatContent(currentResponse)}
                {/* 闪烁光标 */}
                <span className="inline-block w-1 h-5 bg-mystic-gold animate-pulse ml-1 align-middle" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 当前知识库引用 */}
      {currentSources.length > 0 && (
        <div className="flex justify-start">
          <div className="w-14 flex-shrink-0"></div>
          <KnowledgeSources sources={currentSources} />
        </div>
      )}

      {/* 加载动画 */}
      {isProcessing && !currentResponse && (
        <div className="flex justify-start">
          <div className="flex space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-mystic-purple to-mystic-blue flex-shrink-0 flex items-center justify-center text-white text-xl font-bold shadow-lg mystic-glow">
              🔮
            </div>
            <div className="px-6 py-4 bg-white/10 backdrop-blur-sm rounded-2xl border border-mystic-purple/30">
              <div className="flex space-x-2">
                <div className="w-3 h-3 bg-mystic-gold rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-3 h-3 bg-mystic-gold rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-3 h-3 bg-mystic-gold rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;

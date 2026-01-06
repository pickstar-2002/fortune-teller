// 对话输入组件 - 支持文本消息和塔罗占卜触发

import { useState, FormEvent } from 'react';
import { Sparkles, Send } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  onTarotTrigger?: () => void;
  disabled?: boolean;
  placeholder?: string;
}

export default function ChatInput({
  onSend,
  onTarotTrigger,
  disabled = false,
  placeholder = '请输入您的问题...',
}: ChatInputProps) {
  const [message, setMessage] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleTarotClick = () => {
    if (onTarotTrigger && !disabled) {
      onTarotTrigger();
    }
  };

  return (
    <div className="flex gap-2">
      {/* 塔罗占卜触发按钮 */}
      <button
        type="button"
        onClick={handleTarotClick}
        disabled={disabled}
        className="mystic-button px-4 py-2 flex items-center gap-2 hover:scale-105 transition-transform"
        title="开始塔罗占卜"
      >
        <Sparkles className="w-5 h-5" />
        <span className="hidden sm:inline">塔罗占卜</span>
      </button>

      {/* 文本输入框 */}
      <form onSubmit={handleSubmit} className="flex-1 flex gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="flex-1 mystic-input"
        />
        <button
          type="submit"
          disabled={disabled || !message.trim()}
          className="mystic-button px-4 flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">发送</span>
        </button>
      </form>
    </div>
  );
}

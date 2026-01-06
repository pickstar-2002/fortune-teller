// 主应用组件 v2.1 - 增强数字人流式说话逻辑

import { useEffect, useState, useRef, useMemo } from 'react';
import { useKeyStore } from './store/keyStore';
import { useTarotStore } from './store/tarotStore';
import { useChatStore } from './store/chatStore';
import { useKnowledgeStore } from './store/knowledgeStore';
import { useAvatarStore } from './store/avatarStore';
import { streamReading } from './services/tarotService';
import { sendMessageStream, type VectorSource } from './services/chatService';
import { type AvatarController } from './components/Avatar/AvatarController';
import KeyInputModal from './components/Common/KeyInputModal';
import AvatarContainer from './components/Avatar/AvatarContainer';
import ChatInput from './components/Chat/ChatInput';
import TarotSpreadSelector from './components/Tarot/TarotSpreadSelector';
import TarotCardDisplay from './components/Tarot/TarotCardDisplay';
import KnowledgeUploader from './components/Knowledge/KnowledgeUploader';
import KnowledgeList from './components/Knowledge/KnowledgeList';
import MessageList from './components/Chat/MessageList';
import TarotCardsMessage from './components/Chat/TarotCardsMessage';
import TarotInFlow from './components/Chat/TarotInFlow';
import KnowledgeModal from './components/Modal/KnowledgeModal';
import { Settings, Menu, X, Sparkles, BookOpen, Home, Key, Send, RefreshCw } from 'lucide-react';

type TabType = 'home';

/**
 * 富文本格式化器 - 支持Markdown和emoji增强
 */
function formatRichText(content: string): JSX.Element {
  // 分割成行
  const lines = content.split('\n');

  return (
    <>
      {lines.map((line, lineIdx) => {
        if (!line.trim()) {
          return <br key={lineIdx} />;
        }

        // 处理markdown格式
        let formattedLine = line;

        // **粗体** -> <strong>
        formattedLine = formattedLine.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

        // *斜体* -> <em>
        formattedLine = formattedLine.replace(/\*([^*]+)\*/g, '<em>$1</em>');

        // 数字列表 "1." "2." 等 -> 添加emoji
        if (/^\d+\./.test(formattedLine)) {
          const num = formattedLine.match(/^(\d+)\./)?.[1];
          const emojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
          const emoji = num && parseInt(num) <= 10 ? emojis[parseInt(num) - 1] : `${num}.`;
          formattedLine = formattedLine.replace(/^\d+\./, emoji);
        }

        // 无序列表 "- " 或 "• " -> 添加sparkle emoji
        if (/^[\-\•]\s/.test(formattedLine)) {
          formattedLine = formattedLine.replace(/^[\-\•]\s/, '✨ ');
        }

        // 特定关键词添加emoji
        const emojiMap: Record<string, string> = {
          '整体': '🌟',
          '能量': '⚡',
          '建议': '💡',
          '指引': '🧭',
          '命运': '🔮',
          '转折': '🌀',
          '挑战': '⚔️',
          '机会': '🎯',
          '爱情': '💕',
          '事业': '💼',
          '财富': '💰',
          '健康': '🏥',
          '未来': '🚀',
          '过去': '🕰️',
          '现在': '⏳',
          '牌义': '🃏',
          '解读': '📖',
          '正位': '✅',
          '逆位': '🔄',
          '阿卡纳': '🎴',
          '塔罗': '🔮',
        };

        // 在关键词前添加emoji（避免重复添加）
        for (const [keyword, emoji] of Object.entries(emojiMap)) {
          const regex = new RegExp(`(?<!^.*${emoji}.*)${keyword}`, 'g');
          formattedLine = formattedLine.replace(regex, `${emoji}${keyword}`);
        }

        return (
          <p
            key={lineIdx}
            dangerouslySetInnerHTML={{ __html: formattedLine }}
            className="leading-relaxed"
          />
        );
      })}
    </>
  );
}

function App() {
  // KeyStore - 只在需要时调用函数，不订阅状态变化
  const loadFromStorage = useKeyStore(state => state.loadFromStorage);
  const getModelScopeKey = useKeyStore(state => state.getModelScopeKey);

  // TarotStore - 精确订阅需要的状态
  const selectedSpread = useTarotStore(state => state.selectedSpread);
  const currentQuestion = useTarotStore(state => state.currentQuestion);
  const setQuestion = useTarotStore(state => state.setQuestion);
  const setIsReading = useTarotStore(state => state.setIsReading);
  const appendReading = useTarotStore(state => state.appendReading);
  const clearReading = useTarotStore(state => state.clearReading);
  const addToHistory = useTarotStore(state => state.addToHistory);
  const drawCards = useTarotStore(state => state.drawCards);

  // ChatStore - 精确订阅需要的状态
  const addMessage = useChatStore(state => state.addMessage);
  const setMessages = useChatStore(state => state.setMessages);
  const clearMessages = useChatStore(state => state.clearMessages);
  const messages = useChatStore(state => state.messages);
  const setProcessing = useChatStore(state => state.setProcessing);
  const currentResponse = useChatStore(state => state.currentResponse);
  const setCurrentResponse = useChatStore(state => state.setCurrentResponse);
  const appendCurrentResponse = useChatStore(state => state.appendCurrentResponse);
  const setCurrentSources = useChatStore(state => state.setCurrentSources);
  const getConversationHistory = useChatStore(state => state.getConversationHistory);
  const isProcessing = useChatStore(state => state.isProcessing);
  const setTarotReading = useChatStore(state => state.setTarotReading);
  const tarotReading = useChatStore(state => state.tarotReading);

  // 从 tarotReading Proxy 中解包数据（用于组件渲染）
  const tarotReadingData = useChatStore(state => {
    const reading = state.tarotReading;
    // 解包 Proxy 对象
    if (!reading) return null;
    return {
      cards: reading.cards,
      question: reading.question,
      spreadName: reading.spreadName,
      isReading: reading.isReading,
      reading: reading.reading
    };
  });

  // KnowledgeStore - 精确订阅需要的状态
  const selectedKnowledgeBase = useChatStore(state => state.selectedKnowledgeBase);

  // AvatarStore - 精确订阅需要的状态
  const incrementSpeakCount = useAvatarStore((s) => s.incrementSpeakCount);

  // AvatarController 引用（传递给 AvatarContainer）
  const controllerRef = useRef<AvatarController | null>(null);

  const [showKeyModal, setShowKeyModal] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showKnowledgeModal, setShowKnowledgeModal] = useState(false);

  // 追踪活跃的塔罗占卜消息ID
  const [activeTarotMessageId, setActiveTarotMessageId] = useState<string | null>(null);

  // 组件挂载时加载 localStorage 数据（只执行一次）
  useEffect(() => {
    loadFromStorage();
  }, []);

  // 开始占卜
  const handleStartReading = async () => {
    if (!selectedSpread) return;

    try {
      clearReading();
      setIsReading(true);

      // 抽牌
      await drawCards();

      // 获取最新抽到的牌
      // 延迟一下让状态更新
      await new Promise(resolve => setTimeout(resolve, 100));

      // 开始AI解读（流式）
      const question = currentQuestion || '请为我解读这次占卜';

      // 获取当前状态的牌
      const { drawnCards } = useTarotStore.getState();

      for await (const chunk of streamReading(
        selectedSpread.id,
        question,
        drawnCards,
        selectedKnowledgeBase !== null
      )) {
        appendReading(chunk);
      }

      // 保存到历史
      addToHistory({
        id: Date.now().toString(),
        spreadId: selectedSpread.id,
        spreadName: selectedSpread.name,
        question,
        cards: drawnCards,
        reading: useTarotStore.getState().currentReading,
        timestamp: Date.now(),
      });

      addMessage({
        role: 'assistant',
        content: useTarotStore.getState().currentReading,
      });
    } catch (error: any) {
      console.error('Reading error:', error);
      addMessage({
        role: 'assistant',
        content: `解读失败: ${error.message}`,
      });
    } finally {
      setIsReading(false);
    }
  };

  /**
   * 发送消息 - 核心整合逻辑：数字人流式说话 + AI富文本流式输出
   *
   * 实现功能：
   * 1. AI回答逐字流式显示，带有打字机效果
   * 2. 数字人实时同步讲解，智能分段说话
   * 3. 富文本格式支持（粗体等）
   * 4. 知识库引用展示
   *
   * 增强功能（v2.1）：
   * 1. 使用 AvatarStore 跟踪说话次数
   * 2. 更智能的分段策略（首段积攒、句子优先）
   * 3. 支持流式结束后自动切换到 interactive_idle
   */
  const handleSendMessage = async (text: string) => {
    console.log('[App] handleSendMessage 被调用:', text);

    // 1. 添加用户消息
    addMessage({
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now()
    });

    setProcessing(true);
    setCurrentResponse('');
    setCurrentSources([]);

    const history = getConversationHistory();
    const apiKey = getModelScopeKey();

    // 流式说话状态追踪
    let isFirstChunk = true;       // 标记是否第一段
    let speakingBuffer = '';        // 数字人说话缓冲区
    let lastSpeakTime = 0;          // 上次说话时间

    try {
      await sendMessageStream(
        {
          message: text,
          conversationHistory: history,
          modelscopeApiKey: apiKey,
          enableRAG: true
        },

        // ==================== onChunk: 每收到文本块 ====================
        (chunk: string) => {
          console.log('[App] 收到流式内容:', chunk);

          // 1. 更新UI显示
          appendCurrentResponse(chunk);

          // 2. 数字人说话 - 增强智能分段策略
          if (controllerRef.current && controllerRef.current.isAvatarConnected()) {
            speakingBuffer += chunk;

            const now = Date.now();
            const timeSinceLastSpeak = now - lastSpeakTime;

            // 分段条件（改进版）：
            // 1. 首段积攒策略：累积 >= 15 字符
            // 2. 遇到句子结束标点（。！？!?）
            // 3. 遇到逗号等停顿符号，且累积长度 >= 10
            // 4. 距离上次说话 >= 300ms，且累积长度 >= 8
            const shouldSpeak =
              (isFirstChunk && speakingBuffer.length >= 15) ||
              /[。！？!?]/.test(chunk) ||
              (/[，、；,:]/.test(chunk) && speakingBuffer.length >= 10) ||
              (timeSinceLastSpeak >= 300 && speakingBuffer.length >= 8);

            if (shouldSpeak) {
              controllerRef.current.speak(
                speakingBuffer,      // 文本片段
                isFirstChunk,        // 首段标记
                false                // 非结束
              );

              console.log(`[App] 数字人说话: "${speakingBuffer}" (首段: ${isFirstChunk})`);

              speakingBuffer = '';
              isFirstChunk = false;
              lastSpeakTime = now;
              incrementSpeakCount(); // 记录说话次数
            }
          }
        },

        // ==================== onComplete: 流式完成 ====================
        (sources?: VectorSource[]) => {
          console.log('[App] 流式对话完成');

          // 发送剩余内容给数字人（如果有）
          if (controllerRef.current && controllerRef.current.isAvatarConnected()) {
            if (speakingBuffer) {
              controllerRef.current.speak(speakingBuffer, isFirstChunk, true);
              console.log(`[App] 数字人说话（最后一段）: "${speakingBuffer}"`);
              incrementSpeakCount();
            } else {
              // 如果没有剩余内容，发送空字符串标记结束
              controllerRef.current.speak('', false, true);
            }

            // 等待一小段时间后切换到 interactive_idle（官方建议）
            setTimeout(() => {
              if (controllerRef.current && controllerRef.current.isAvatarConnected()) {
                controllerRef.current.interactiveIdle();
                console.log('[App] 数字人切换到 interactive_idle 状态');
              }
            }, 500);
          }

          // 保存到历史消息
          const finalResponse = useChatStore.getState().currentResponse;
          addMessage({
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: finalResponse,
            timestamp: Date.now(),
            sources: sources
          });

          setCurrentResponse('');
          setCurrentSources([]);
          setProcessing(false);
        },

        // ==================== onError: 错误处理 ====================
        (error: string) => {
          console.error('[App] 流式对话错误:', error);
          addMessage({
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: `抱歉，我遇到了一些问题：${error}`,
            timestamp: Date.now()
          });
          setCurrentResponse('');
          setCurrentSources([]);
          setProcessing(false);
        }
      );
    } catch (error: any) {
      console.error('[App] handleSendMessage 异常:', error);
      addMessage({
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `发送消息失败：${error.message || '未知错误'}`,
        timestamp: Date.now()
      });
      setProcessing(false);
    }
  };

  // 星星背景效果 - 使用 useMemo 避免每次渲染都重新生成
  const stars = useMemo(() => Array.from({ length: 50 }, (_, i) => ({
    id: i,
    style: {
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 3}s`,
      width: `${Math.random() * 3 + 1}px`,
      height: `${Math.random() * 3 + 1}px`,
    },
  })), []); // 空依赖数组，只生成一次

  /**
   * 触发塔罗占卜流程 - 在对话中添加占卜消息
   */
  const handleTarotTrigger = () => {
    // 取消之前的活跃占卜
    if (activeTarotMessageId) {
      // 更新之前的占卜消息为非活跃状态
      setMessages(messages.map(m =>
        m.id === activeTarotMessageId ? { ...m, isTarotActive: false } : m
      ));
    }

    // 添加新的塔罗占卜消息
    const messageId = `tarot-${Date.now()}`;
    addMessage({
      id: messageId,
      role: 'tarot',
      content: '塔罗占卜',
      timestamp: Date.now(),
      isTarotActive: true
    });
    setActiveTarotMessageId(messageId);
  };

  /**
   * 取消塔罗占卜流程
   */
  const handleTarotCancel = () => {
    if (activeTarotMessageId) {
      // 使用函数式更新确保获取最新的 messages 状态
      setMessages((prevMessages) => prevMessages.filter(m => m.id !== activeTarotMessageId));
      setActiveTarotMessageId(null);

      // 重置塔罗状态（清空已抽卡牌、选择的牌阵、问题等）
      const { resetTarotState } = useTarotStore.getState();
      resetTarotState();
    }
  };

  /**
   * 开始新对话 - 清空所有对话历史和状态
   */
  const handleNewChat = () => {
    // 清空消息
    clearMessages();
    // 重置活跃的塔罗占卜消息ID
    setActiveTarotMessageId(null);
    // 数字人切换到 idle 状态
    if (controllerRef.current && controllerRef.current.isAvatarConnected()) {
      controllerRef.current.idle();
    }
  };

  /**
   * 开始塔罗占卜AI解读 - 先设置卡牌到对话框，然后开始解读
   */
  const handleTarotReadingStart = async (cards: any[], question: string, spreadId: string) => {
    console.log('[App] 塔罗解读开始:', { cards, question, spreadId });

    // 安全检查
    if (!cards || !Array.isArray(cards) || cards.length === 0) {
      console.error('[App] 错误：cards 数据无效', cards);
      return;
    }

    // 将活跃的塔罗占卜消息标记为非活跃
    if (activeTarotMessageId) {
      setMessages(messages.map(m =>
        m.id === activeTarotMessageId ? { ...m, isTarotActive: false } : m
      ));
      setActiveTarotMessageId(null);
    }

    // 1. 先设置塔罗占卜结果到对话框（触发卡牌飞入动画）
    setTarotReading({
      cards,
      question,
      spreadName: spreadId,  // 暂时用 ID 存储名称，后续可改进
      isReading: true,
      reading: ''
    });

    // 2. 延迟后开始AI解读（等待动画完成）
    setTimeout(async () => {
      await startTarotReading(cards, question, spreadId);
    }, 500);
  };

  /**
   * 执行AI解读
   */
  const startTarotReading = async (cards: any[], question: string, spreadId: string) => {
    const apiKey = getModelScopeKey();
    if (!apiKey) {
      addMessage({
        id: Date.now().toString(),
        role: 'assistant',
        content: '⚠️ 请先配置API密钥后再进行占卜解读',
        timestamp: Date.now()
      });
      return;
    }

    setProcessing(true);
    setCurrentResponse('');
    setCurrentSources([]);

    let isFirstChunk = true;
    let speakingBuffer = '';
    let lastSpeakTime = 0;

    try {
      const response = await fetch('/api/tarot/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spreadId: spreadId,
          question,
          cards,
        }),
      });

      if (!response.ok) throw new Error('解读请求失败');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullReading = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const parsed = JSON.parse(line.slice(6));
              if (parsed.type === 'content') {
                const content = parsed.data;
                fullReading += content;
                appendCurrentResponse(content);

                // 数字人流式说话
                if (controllerRef.current && controllerRef.current.isAvatarConnected()) {
                  speakingBuffer += content;
                  const now = Date.now();
                  const timeSinceLastSpeak = now - lastSpeakTime;

                  const shouldSpeak =
                    (isFirstChunk && speakingBuffer.length >= 15) ||
                    /[。！？!?]/.test(content) ||
                    (/[，、；,:]/.test(content) && speakingBuffer.length >= 10) ||
                    (timeSinceLastSpeak >= 300 && speakingBuffer.length >= 8);

                  if (shouldSpeak) {
                    controllerRef.current.speak(speakingBuffer, isFirstChunk, false);
                    speakingBuffer = '';
                    isFirstChunk = false;
                    lastSpeakTime = now;
                    incrementSpeakCount();
                  }
                }
              } else if (parsed.type === 'end') {
                // 发送剩余内容
                if (controllerRef.current && controllerRef.current.isAvatarConnected() && speakingBuffer) {
                  controllerRef.current.speak(speakingBuffer, isFirstChunk, true);
                  speakingBuffer = '';
                }
              }
            } catch (e) {
              // 忽略解析错误
            }
          }
        }
      }

      // 保存解读结果
      setTarotReading(prev => ({ ...prev, reading: fullReading, isReading: false }));

      // 添加到对话历史
      addMessage({
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fullReading,
        timestamp: Date.now(),
      });

      setCurrentResponse('');
      setProcessing(false);
    } catch (error: any) {
      console.error('[App] 塔罗解读错误:', error);
      addMessage({
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `解读失败: ${error.message || '未知错误'}`,
        timestamp: Date.now()
      });
      setProcessing(false);
    }
  };

  return (
    <div className="h-screen mystic-bg text-white flex flex-col overflow-hidden">
      {/* 星星背景 */}
      <div className="fixed inset-0 pointer-events-none">
        {stars.map((star) => (
          <div
            key={star.id}
            className="star"
            style={star.style}
          />
        ))}
      </div>

      {/* 密钥配置弹窗 */}
      {showKeyModal && <KeyInputModal onClose={() => setShowKeyModal(false)} />}

      {/* 知识库弹窗 */}
      {showKnowledgeModal && <KnowledgeModal onClose={() => setShowKnowledgeModal(false)} />}

      {/* 主界面 */}
      <div className="relative z-10 flex flex-col h-full">
        {/* 顶部导航 */}
        <header className="border-b border-mystic-gold/20 bg-mystic-dark/50 backdrop-blur-sm flex-shrink-0">
          <div className="w-full px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🔮</span>
              <h1 className="text-xl font-bold mystic-text">AI占卜师</h1>
            </div>
            <div className="flex items-center gap-4">
              {/* 桌面导航 */}
              <nav className="hidden md:flex items-center gap-6">
                <button
                  onClick={() => setActiveTab('home')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition ${
                    activeTab === 'home'
                      ? 'bg-mystic-gold/20 text-mystic-gold'
                      : 'text-mystic-text-secondary hover:text-mystic-text'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span>首页</span>
                </button>
                <button
                  onClick={() => setShowKnowledgeModal(true)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-mystic-text-secondary hover:text-mystic-text hover:bg-mystic-gold/10 transition"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>知识库</span>
                </button>
              </nav>

              {/* 设置按钮 */}
              <button
                onClick={() => setShowKeyModal(true)}
                className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg border border-mystic-gold/30 text-mystic-gold hover:bg-mystic-gold/10 transition"
                title="密钥设置"
              >
                <Key className="w-4 h-4" />
                <span>设置</span>
              </button>

              {/* 移动端菜单按钮 */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* 移动端菜单 */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-mystic-gold/20 bg-mystic-dark/90 backdrop-blur-sm">
              <nav className="w-full px-4 py-4 flex flex-col gap-2">
                <button
                  onClick={() => {
                    setActiveTab('home');
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left ${
                    activeTab === 'home' ? 'bg-mystic-gold/20' : ''
                  }`}
                >
                  <Home className="w-5 h-5" />
                  <span>首页</span>
                </button>
                <button
                  onClick={() => {
                    setShowKnowledgeModal(true);
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-left"
                >
                  <BookOpen className="w-5 h-5" />
                  <span>知识库</span>
                </button>
                <button
                  onClick={() => {
                    setShowKeyModal(true);
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-left border border-mystic-gold/30 text-mystic-gold"
                >
                  <Key className="w-5 h-5" />
                  <span>密钥设置</span>
                </button>
              </nav>
            </div>
          )}
        </header>

        {/* 主内容区 */}
        <main className="w-full flex-1 overflow-hidden">
          {/* 首页 */}
          {activeTab === 'home' && (
            <div className="h-full grid lg:grid-cols-2 gap-4 p-4 min-h-0">
              {/* 左边：数字人区域 */}
              <div className="h-full flex flex-col min-h-0">
                <AvatarContainer controllerRef={controllerRef} />
              </div>

              {/* 右边：对话框区域 */}
              <div className="h-full flex flex-col mystic-card overflow-hidden">
                {/* 对话历史 */}
                {messages.length === 0 ? (
                  <div className="flex-1 overflow-y-auto p-4">
                    <p className="mystic-text-secondary text-center mt-8">
                      点击输入框旁边的"塔罗占卜"开始，或直接向我提问
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto">
                    {/* 新对话按钮 - 仅在有消息时显示 */}
                    <div className="px-4 pt-3 pb-2 border-b border-mystic-gold/10">
                      <button
                        onClick={handleNewChat}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm mystic-text-secondary hover:text-mystic-text hover:bg-mystic-gold/10 transition"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span>新对话</span>
                      </button>
                    </div>

                    <div className="p-4 space-y-4">
                    {/* 塔罗占卜结果 - 显示在最前面 */}
                    {tarotReadingData && (
                      <div className="flex justify-start fade-in">
                        <div className="max-w-[80%] p-3 rounded-lg bg-mystic-gold/10 border border-mystic-gold/20">
                          {(() => {
                            console.log('[App] 即将渲染TarotCardsMessage, tarotReadingData:', tarotReadingData);
                            return <TarotCardsMessage />;
                          })()}
                        </div>
                      </div>
                    )}

                    {messages.map((msg, idx) => (
                      msg.role === 'tarot' ? (
                        // 塔罗占卜消息 - 渲染内联组件
                        <div key={idx} className="flex justify-start fade-in">
                          <div className="max-w-[90%]">
                            {msg.isTarotActive ? (
                              <TarotInFlow
                                onStartReading={handleTarotReadingStart}
                                onCancel={handleTarotCancel}
                              />
                            ) : (
                              <div className="mystic-card p-3 opacity-60">
                                <div className="text-sm mystic-text-secondary">
                                  🔮 塔罗占卜（已完成）
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        // 普通用户/AI消息
                        <div
                          key={idx}
                          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] p-3 rounded-lg ${
                              msg.role === 'user'
                                ? 'bg-mystic-purple/30 text-mystic-text'
                                : 'bg-mystic-gold/10 text-mystic-text-secondary'
                            }`}
                          >
                            {/* AI助手消息使用富文本，用户消息保持原样 */}
                            {msg.role === 'assistant' ? (
                              <div className="rich-text-content">{formatRichText(msg.content)}</div>
                            ) : (
                              <div className="whitespace-pre-wrap">{msg.content}</div>
                            )}
                            {msg.sources && msg.sources.length > 0 && (
                              <div className="mt-3 pt-2 border-t border-mystic-gold/20 text-xs text-mystic-gold/70">
                                📚 知识库参考: {msg.sources.map((s, i) => (
                                  <span key={i} className="inline-block mr-2">
                                    「{s.metadata.filename}」
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    ))}
                    {isProcessing && currentResponse && (
                      <div className="flex justify-start fade-in">
                        <div className="max-w-[80%] p-3 rounded-lg bg-mystic-gold/10 text-mystic-text-secondary">
                          <div className="rich-text-content">{formatRichText(currentResponse)}</div>
                          <span className="inline-block w-2 h-4 bg-mystic-gold/50 animate-pulse ml-1 align-middle"></span>
                        </div>
                      </div>
                    )}
                    </div>
                  </div>
                )}

                {/* 对话输入框 */}
                <div className="border-t border-mystic-gold/20 p-3 bg-mystic-dark/30 flex-shrink-0">
                  <ChatInput
                    onSend={handleSendMessage}
                    onTarotTrigger={handleTarotTrigger}
                    placeholder="向占卜师提问..."
                    disabled={isProcessing}
                  />
                </div>
              </div>
            </div>
          )}
        </main>

        {/* 页脚 */}
        <footer className="border-t border-mystic-gold/20 py-4 flex-shrink-0">
          <div className="w-full px-4 text-center">
            <p className="mystic-text-muted text-sm">
              🔮 AI占卜师 - 基于魔珐星云3D数字人和魔搭AI
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;

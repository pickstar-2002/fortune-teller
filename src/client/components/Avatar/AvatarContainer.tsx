// 数字人容器组件 v2.1 - 集成AvatarStore和增强UI

import { useState, useEffect, useRef } from 'react';
import {
  AvatarController,
  SDKStatus,
  EErrorCode,
  AvatarState as AvatarControllerState,
  VoiceState,
  SDKNetworkInfo,
  WidgetEvent,
  SDKMessage,
} from './AvatarController';
import { useKeyStore } from '../../store/keyStore';
import {
  useAvatarStore,
  selectIsConnected,
  selectIsSpeaking,
  selectNetworkLatencyLevel,
} from '../../store/avatarStore';

interface AvatarContainerProps {
  onSpeak?: (text: string) => void;
  // 暴露controller引用给父组件
  controllerRef?: React.MutableRefObject<AvatarController | null>;
}

// 错误消息映射
const ERROR_MESSAGES: Record<number, string> = {
  [EErrorCode.CONTAINER_NOT_FOUND]: '容器元素不存在',
  [EErrorCode.CONNECT_SOCKET_ERROR]: 'Socket 连接错误',
  [EErrorCode.START_SESSION_ERROR]: '会话启动失败',
  [EErrorCode.STOP_SESSION_ERROR]: '会话停止失败',
  [EErrorCode.VIDEO_DOWNLOAD_ERROR]: '视频资源下载失败',
  [EErrorCode.NETWORK_DOWN]: '网络连接已断开',
  [EErrorCode.NETWORK_BREAK]: '网络连接中断',
  [EErrorCode.AUDIO_DECODE_ERROR]: '音频解码错误',
  [EErrorCode.TTSA_ERROR]: 'TTS 服务异常',
};

// 网络延迟等级配置
const LATENCY_CONFIG = {
  excellent: { color: 'bg-green-500', text: '极佳' },
  good: { color: 'bg-blue-500', text: '良好' },
  fair: { color: 'bg-yellow-500', text: '一般' },
  poor: { color: 'bg-red-500', text: '较差' },
  unknown: { color: 'bg-gray-500', text: '未知' },
};

export default function AvatarContainer({ onSpeak, controllerRef }: AvatarContainerProps) {
  const { getXingyunAppId, getXingyunAppSecret } = useKeyStore();

  // AvatarStore 状态
  const connectionStatus = useAvatarStore((s) => s.connectionStatus);
  const connectionError = useAvatarStore((s) => s.connectionError);
  const downloadProgress = useAvatarStore((s) => s.downloadProgress);
  const networkInfo = useAvatarStore((s) => s.networkInfo);
  const voiceState = useAvatarStore((s) => s.voiceState);
  const currentAvatarState = useAvatarStore((s) => s.currentAvatarState);

  // AvatarStore Actions
  const setConnectionStatus = useAvatarStore((s) => s.setConnectionStatus);
  const setConnectionError = useAvatarStore((s) => s.setConnectionError);
  const setAvatarStateAction = useAvatarStore((s) => s.setAvatarState);
  const setVoiceState = useAvatarStore((s) => s.setVoiceState);
  const setSdkStatus = useAvatarStore((s) => s.setSdkStatus);
  const setNetworkInfo = useAvatarStore((s) => s.setNetworkInfo);
  const setDownloadProgress = useAvatarStore((s) => s.setDownloadProgress);
  const addError = useAvatarStore((s) => s.addError);
  const incrementConnectionCount = useAvatarStore((s) => s.incrementConnectionCount);

  // 本地状态
  const [isContainerReady, setIsContainerReady] = useState(false);
  const internalControllerRef = useRef<AvatarController | null>(null);

  // 确保容器已渲染
  useEffect(() => {
    const timer = requestAnimationFrame(() => {
      const container = document.getElementById('avatar-container');
      if (container) {
        console.log('[AvatarContainer] 容器已渲染到DOM');
        setIsContainerReady(true);
      }
    });

    return () => cancelAnimationFrame(timer);
  }, []);

  // 连接数字人
  const handleConnect = async () => {
    if (!isContainerReady) {
      setConnectionError('容器未就绪，请稍后重试');
      return;
    }

    const connectionStartTime = Date.now();
    setConnectionStatus('connecting');
    setConnectionError(null);
    setDownloadProgress(0);

    try {
      const appId = getXingyunAppId();
      const appSecret = getXingyunAppSecret();

      if (!appId || !appSecret) {
        throw new Error('请先配置星云密钥');
      }

      const container = document.getElementById('avatar-container');
      if (!container) {
        throw new Error('容器元素不存在');
      }

      console.log('[AvatarContainer] 准备创建SDK实例，容器:', container);

      const controller = new AvatarController({
        containerId: 'avatar-container',
        appId,
        appSecret,

        // 虚拟人状态变化
        onStateChange: (state: AvatarControllerState) => {
          console.log('Avatar state:', state);
          setAvatarStateAction(state);

          // 根据状态判断连接是否成功
          if (state === 'interactive_idle' || state === 'listen' || state === 'idle') {
            setConnectionStatus('connected');
          }
        },

        // SDK 状态变化
        onStatusChange: (status: SDKStatus) => {
          console.log('SDK status:', status);
          setSdkStatus(status);

          if (status === SDKStatus.online || status === SDKStatus.network_on) {
            setConnectionStatus('connected');
            incrementConnectionCount();
          } else if (status === SDKStatus.offline || status === SDKStatus.close) {
            setConnectionStatus('disconnected');
          }
        },

        // SDK 消息（错误处理）
        onMessage: (message: SDKMessage) => {
          console.log('Avatar message:', message);

          // 添加到错误记录
          if (message.code >= 10000) {
            addError(message);
          }

          // 根据错误码获取友好的错误消息
          const friendlyError = ERROR_MESSAGES[message.code] || message.message;

          if (message.code >= 50000) {
            // 网络错误
            setConnectionStatus('error');
            setConnectionError(`网络错误: ${friendlyError}`);
          } else if (message.code >= 10000 && message.code < 20000) {
            // 初始化错误
            setConnectionStatus('error');
            setConnectionError(`初始化失败: ${friendlyError}`);
          } else if (message.code >= 30000 && message.code < 40000) {
            // 资源加载错误
            setConnectionStatus('error');
            setConnectionError(`资源加载失败: ${friendlyError}`);
          }
        },

        // 音频播放状态
        onVoiceStateChange: (status: VoiceState) => {
          console.log('Voice status:', status);
          setVoiceState(status);
        },

        // 网络信息
        onNetworkInfo: (info: SDKNetworkInfo) => {
          setNetworkInfo(info);
        },

        // 下载进度
        onDownloadProgress: (progress: number) => {
          setDownloadProgress(progress);
        },

        // Widget 事件
        onWidgetEvent: (event: WidgetEvent) => {
          console.log('Widget event:', event);

          // 可以在这里处理特定的Widget事件
          switch (event.type) {
            case 'subtitle_on':
              console.log('[Widget] 字幕开启');
              break;
            case 'subtitle_off':
              console.log('[Widget] 字幕关闭');
              break;
            case 'pic':
            case 'slideshow':
              console.log('[Widget] 图片展示:', event.data);
              break;
            case 'video':
              console.log('[Widget] 视频播放:', event.data);
              break;
          }
        },
      });

      await new Promise(resolve => setTimeout(resolve, 0));

      await controller.init((progress) => {
        setDownloadProgress(progress);
      });

      // 保存到正确的ref
      if (controllerRef) {
        controllerRef.current = controller;
      } else {
        internalControllerRef.current = controller;
      }

      const connectionTime = Date.now() - connectionStartTime;
      console.log(`[AvatarContainer] 连接成功，耗时: ${connectionTime}ms`);

    } catch (error: any) {
      console.error('Connection error:', error);
      setConnectionStatus('error');
      setConnectionError(error.message || '连接失败，请检查密钥配置和网络连接');
    }
  };

  // 断开连接
  const handleDisconnect = async () => {
    console.log('[AvatarContainer] 开始断开连接...');

    try {
      if (internalControllerRef.current) {
        await internalControllerRef.current.destroy();
        internalControllerRef.current = null;
        console.log('[AvatarContainer] 内部controller已销毁');
      }
      // 同时清除父组件的 ref
      if (controllerRef && controllerRef.current) {
        await controllerRef.current.destroy();
        controllerRef.current = null;
        console.log('[AvatarContainer] 父组件controller已销毁');
      }
    } catch (error) {
      console.error('[AvatarContainer] 销毁controller时出错:', error);
    }

    // 手动清理容器内容（双重保险）
    const container = document.getElementById('avatar-container');
    if (container) {
      console.log('[AvatarContainer] 手动清理容器，当前子元素数量:', container.children.length);
      container.innerHTML = '';
      console.log('[AvatarContainer] 容器已清空');
    }

    setConnectionStatus('idle');
    setAvatarStateAction('offlineMode');
    setNetworkInfo(null);
    setVoiceState(null);
    setDownloadProgress(0);

    console.log('[AvatarContainer] 断开连接完成');
  };

  // 切换到离线模式（节省积分）
  const handleOfflineMode = () => {
    const controller = internalControllerRef.current || controllerRef?.current;
    if (controller) {
      controller.offlineMode();
    }
  };

  // 切换到在线模式
  const handleOnlineMode = () => {
    const controller = internalControllerRef.current || controllerRef?.current;
    if (controller) {
      controller.onlineMode();
    }
  };

  // 清理 - 只在组件卸载时执行（使用 ref 确保不会因为重渲染触发）
  useEffect(() => {
    return () => {
      // 使用内部 ref 避免依赖外部 props
      if (internalControllerRef.current) {
        // 组件卸载时，直接同步清理，不等待异步完成
        const controller = internalControllerRef.current;
        controller.destroy().catch(err => {
          console.error('[AvatarContainer] 卸载时清理出错:', err);
        });
        internalControllerRef.current = null;
      }
    };
  }, []); // 空依赖数组，只在卸载时清理

  // 获取网络延迟等级
  const latencyLevel = networkInfo
    ? (networkInfo.rtt < 100 ? 'excellent' :
       networkInfo.rtt < 200 ? 'good' :
       networkInfo.rtt < 500 ? 'fair' : 'poor')
    : 'unknown';

  const latencyConfig = LATENCY_CONFIG[latencyLevel];

  return (
    <div className="flex flex-col items-center w-full h-full relative">
      {/* 连接状态UI层 - 覆盖在SDK容器上方 */}
      {connectionStatus !== 'connected' && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-mystic-purple/20 to-mystic-dark/50 rounded-xl mystic-backdrop">
          {connectionStatus === 'idle' && (
            <div className="text-center p-6">
              <div className="text-5xl mb-4">🔮</div>
              <p className="mystic-text mb-6">点击下方按钮连接AI占卜师</p>
              <p className="mystic-text-muted text-sm mb-6">
                连接后将消耗星云积分
              </p>
              <button
                onClick={handleConnect}
                className="mystic-button px-8 py-3 text-lg"
              >
                ✨ 连接数字人
              </button>
            </div>
          )}

          {connectionStatus === 'connecting' && (
            <div className="flex flex-col items-center justify-center">
              {/* 增强版loading效果 */}
              <div className="relative mb-6" style={{ width: '80px', height: '80px' }}>
                {/* 外圈静态圆环 */}
                <div
                  style={{
                    width: '80px',
                    height: '80px',
                    border: '4px solid rgba(168, 85, 247, 0.3)',
                    borderRadius: '50%'
                  }}
                ></div>
                {/* 内圈旋转圆环 */}
                <div
                  className="absolute top-0 left-0"
                  style={{
                    width: '80px',
                    height: '80px',
                    border: '4px solid transparent',
                    borderTopColor: '#A855F7',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }}
                ></div>
                {/* 中心水晶球 */}
                <div
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                  style={{ fontSize: '2rem', lineHeight: 1 }}
                >
                  🔮
                </div>
              </div>
              <p className="mystic-text text-lg mb-2">正在连接AI占卜师...</p>
              {downloadProgress > 0 && downloadProgress < 100 && (
                <div className="w-64 mt-4">
                  <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-3 rounded-full transition-all duration-300"
                      style={{
                        width: `${downloadProgress}%`,
                        background: 'linear-gradient(90deg, #A855F7 0%, #EC4899 50%, #A855F7 100%)',
                        backgroundSize: '200% 100%',
                        animation: 'shimmer 2s linear infinite'
                      }}
                    />
                  </div>
                  <p className="mystic-text-secondary text-sm mt-2 text-center">
                    下载资源中... {downloadProgress}%
                  </p>
                </div>
              )}
            </div>
          )}

          {connectionStatus === 'error' && (
            <div className="text-center p-6 relative z-10">
              <div className="text-5xl mb-4">⚠️</div>
              <p className="mystic-text mb-2">连接失败</p>
              <p className="mystic-text-muted text-sm mb-6">{connectionError}</p>
              <button
                onClick={handleConnect}
                className="mystic-button px-8 py-3 text-lg cursor-pointer"
                style={{ pointerEvents: 'auto' }}
              >
                重试
              </button>
            </div>
          )}
        </div>
      )}

      {/* 数字人SDK专用容器 */}
      <div
        id="avatar-container"
        className="w-full h-full rounded-xl overflow-hidden relative"
        style={{
          minHeight: '400px',
          minWidth: '300px',
          position: 'relative'
        }}
      />


      {/* 已连接状态的控制UI */}
      {connectionStatus === 'connected' && (
        <>
          {/* 左上角：状态指示器 */}
          <div className="absolute top-3 left-3 z-20 flex flex-col gap-2">
            {/* 连接状态 */}
            <div className="flex items-center gap-2 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span>已连接</span>
            </div>

            {/* 语音状态 */}
            {voiceState === 'voice_start' && (
              <div className="flex items-center gap-2 bg-purple-500/60 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                <span className="w-2 h-2 bg-purple-300 rounded-full animate-ping"></span>
                <span>正在说话...</span>
              </div>
            )}

            {/* 当前数字人状态 */}
            {currentAvatarState && (
              <div className="bg-black/60 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                状态: {currentAvatarState}
              </div>
            )}
          </div>

          {/* 右上角：网络信息 */}
          {networkInfo && (
            <div className="absolute top-3 right-3 z-20 flex flex-col gap-2 items-end">
              {/* 网络延迟 */}
              <div className="flex items-center gap-2 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                <span className={`w-2 h-2 ${latencyConfig.color} rounded-full`}></span>
                <span>延迟: {(networkInfo.rtt / 1000).toFixed(2)}s</span>
                <span className="text-gray-300">({latencyConfig.text})</span>
              </div>
            </div>
          )}

          {/* 底部控制栏 */}
          <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/80 to-transparent p-4">
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                onClick={handleDisconnect}
                className="bg-red-500/80 hover:bg-red-500 text-white px-4 py-2 rounded-lg backdrop-blur-sm transition flex items-center gap-2 text-sm"
              >
                <span>🔌</span>
                <span>断开连接</span>
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

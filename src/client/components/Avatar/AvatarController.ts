// 数字人SDK控制器 - 基于官方文档v2.1完整实现

// 声明全局SDK类型
declare global {
  interface Window {
    XmovAvatar?: any;
  }
}

// ==================== 类型定义 ====================

// 错误码枚举
export enum EErrorCode {
  // 容器不存在
  CONTAINER_NOT_FOUND = 10001,
  // socket连接错误
  CONNECT_SOCKET_ERROR = 10002,
  // 会话错误，start_session进入catch
  START_SESSION_ERROR = 10003,
  // 会话错误，stop_session进入catch
  STOP_SESSION_ERROR = 10004,

  VIDEO_FRAME_EXTRACT_ERROR = 20001, // 视频抽帧错误
  INIT_WORKER_ERROR = 20002, // 初始化视频抽帧WORKER错误
  PROCESS_VIDEO_STREAM_ERROR = 20003, // 抽帧视频流处理错误
  FACE_PROCESSING_ERROR = 20004, // 表情处理错误

  BACKGROUND_IMAGE_LOAD_ERROR = 30001, // 背景图片加载错误
  FACE_BIN_LOAD_ERROR = 30002, // 表情数据加载错误
  INVALID_BODY_NAME = 30003, // body数据无Name
  VIDEO_DOWNLOAD_ERROR = 30004, // 视频下载错误

  AUDIO_DECODE_ERROR = 40001, // 音频解码错误
  FACE_DECODE_ERROR = 40002, // 表情解码错误
  VIDEO_DECODE_ERROR = 40003, // 身体视频解码错误
  EVENT_DECODE_ERROR = 40004, // 事件解码错误
  INVALID_DATA_STRUCTURE = 40005, // ttsa返回数据类型错误
  TTSA_ERROR = 40006, // ttsa下行发送异常信息

  NETWORK_DOWN = 50001, // 离线模式
  NETWORK_UP = 50002, // 在线模式
  NETWORK_RETRY = 50003, // 网络重试
  NETWORK_BREAK = 50004, // 网络断开
}

// SDK 消息类型
export interface SDKMessage {
  code: EErrorCode;
  message: string;
  timestamp: number;
  originalError?: string;
}

// SDK 状态枚举
export enum SDKStatus {
  online = 0,
  offline = 1,
  network_on = 2,
  network_off = 3,
  close = 4,
}

// SDK 网络信息
export interface SDKNetworkInfo {
  rtt: number; // 延迟，毫秒
  downlink: number; // 下载速率（MB/s）
}

// Widget 事件类型
export interface WidgetEvent {
  type: string;
  data: any;
}

// 数字人状态
export type AvatarState =
  | 'offlineMode'
  | 'onlineMode'
  | 'idle'
  | 'interactive_idle'
  | 'listen'
  | 'think'
  | 'speak';

// 语音状态
export type VoiceState = 'voice_start' | 'voice_end';

// SSML 选项
export interface SSMLOptions {
  kaAction?: string; // 如 "Hello", "dance", "Welcome"
  kaIntent?: string; // 如 "Welcome"
  isStart?: boolean;
  isEnd?: boolean;
}

// 控制器选项
export interface AvatarControllerOptions {
  containerId: string;
  appId: string;
  appSecret: string;

  // 回调函数
  onStateChange?: (state: AvatarState) => void;
  onStatusChange?: (status: SDKStatus) => void;
  onMessage?: (message: SDKMessage) => void;
  onVoiceStateChange?: (status: VoiceState) => void;
  onNetworkInfo?: (info: SDKNetworkInfo) => void;
  onDownloadProgress?: (progress: number) => void;
  onWidgetEvent?: (event: WidgetEvent) => void;

  // Widget 事件代理
  proxyWidget?: Record<string, (data: any) => void>;

  // 调试选项
  enableLogger?: boolean;
}

// ==================== AvatarController 类 ====================

export class AvatarController {
  private sdk: any = null;
  private containerId: string;
  private appId: string;
  private appSecret: string;
  private isConnected: boolean = false;
  private isDestroyed: boolean = false;
  private isInitialized: boolean = false;
  private options: AvatarControllerOptions;

  // 状态跟踪
  private lastDownloadProgress: number = 0;
  private isSpeaking: boolean = false;
  private currentAvatarState: AvatarState = 'offlineMode';

  // 默认的 Widget 事件处理器（按照官方文档）
  private defaultProxyWidget: Record<string, (data: any) => void>;

  constructor(options: AvatarControllerOptions) {
    this.containerId = options.containerId;
    this.appId = options.appId;
    this.appSecret = options.appSecret;
    this.options = options;

    // 注意：不在构造函数中创建SDK实例，而是延迟到init()方法中
    // 这样可以确保容器已经完全渲染，避免SDK找不到容器的问题

    console.log('[AvatarController] 构造函数完成，SDK实例将在init()时创建');
  }

  /**
   * 创建SDK实例的私有方法
   * 在容器完全就绪后调用
   */
  private createSDKInstance(): void {
    if (this.sdk) {
      console.log('[AvatarController] SDK实例已存在，跳过创建');
      return;
    }

    // 初始化默认的 Widget 事件处理器
    this.defaultProxyWidget = {
      // 图片轮播
      widget_slideshow: (data: any) => {
        console.log('[Widget] 图片轮播:', data);
        this.options.onWidgetEvent?.({ type: 'slideshow', data });
      },

      // 视频播放
      widget_video: (data: any) => {
        console.log('[Widget] 视频播放:', data);
        this.options.onWidgetEvent?.({ type: 'video', data });
      },

      // 字幕开启
      subtitle_on: (data: any) => {
        console.log('[Widget] 字幕开启:', data);
        this.options.onWidgetEvent?.({ type: 'subtitle_on', data });
      },

      // 字幕关闭
      subtitle_off: (data: any) => {
        console.log('[Widget] 字幕关闭:', data);
        this.options.onWidgetEvent?.({ type: 'subtitle_off', data });
      },

      // 图片显示
      widget_pic: (data: any) => {
        console.log('[Widget] 图片显示:', data);
        this.options.onWidgetEvent?.({ type: 'pic', data });
      },
    };

    // 合并 proxyWidget（用户定义的优先级高于默认的）
    const mergedProxyWidget = {
      ...this.defaultProxyWidget,
      ...this.options.proxyWidget,
    };

    // 创建 SDK 实例
    console.log('[AvatarController] 创建 SDK 实例，参数:', {
      containerId: this.containerId,
      appId: this.appId,
      gatewayServer: 'https://nebula-agent.xingyun3d.com/user/v1/ttsa/session',
    });

    // 创建 SDK 实例
    console.log('[AvatarController] 创建 SDK 实例，参数:', {
      containerId: this.containerId,
      appId: this.appId,
      gatewayServer: 'https://nebula-agent.xingyun3d.com/user/v1/ttsa/session',
    });

    // 确保 window.XmovAvatar 存在
    const XmovAvatarClass = (window as any).XmovAvatar;
    if (!XmovAvatarClass) {
      throw new Error('window.XmovAvatar 不存在，SDK脚本未正确加载');
    }

    this.sdk = new XmovAvatarClass({
      containerId: `#${this.containerId}`,  // SDK可能期望带 # 前缀
      appId: this.appId,
      appSecret: this.appSecret,
      gatewayServer: 'https://nebula-agent.xingyun3d.com/user/v1/ttsa/session',

      // Widget事件总回调（最高优先级）
      onWidgetEvent: (data: any) => {
        console.log('[SDK] Widget事件 (onWidgetEvent):', data);
        // 如果用户提供了 onWidgetEvent，优先调用
        // 否则使用 proxyWidget 或默认处理
        if (!this.options.onWidgetEvent) {
          const eventType = data?.type || 'unknown';
          const handler = mergedProxyWidget[eventType];
          if (handler) {
            handler(data);
          }
        } else {
          this.options.onWidgetEvent({ type: data?.type || 'unknown', data });
        }
      },

      // 代理Widget事件（中等优先级）
      proxyWidget: mergedProxyWidget,

      // 网络信息回调
      onNetworkInfo: (info: SDKNetworkInfo) => {
        console.log('[SDK] 网络信息:', info);
        this.options.onNetworkInfo?.(info);
      },

      // SDK 消息回调（重要：处理错误）
      onMessage: (message: SDKMessage) => {
        this.handleSDKMessage(message);
      },

      // 虚拟人状态变化回调
      onStateChange: (state: string) => {
        console.log('[SDK] 状态变化:', state);
        this.currentAvatarState = state as AvatarState;
        this.options.onStateChange?.(state as AvatarState);
      },

      // SDK 状态变化回调
      onStatusChange: (status: SDKStatus) => {
        console.log('[SDK] 状态码变化:', status);
        this.isConnected = status === SDKStatus.online || status === SDKStatus.network_on;
        this.options.onStatusChange?.(status);
      },

      // 状态渲染变化回调
      onStateRenderChange: (state: string, duration: number) => {
        console.log('[SDK] 状态渲染:', state, '耗时:', duration, 'ms');
      },

      // 音频播放状态回调
      onVoiceStateChange: (status: string) => {
        console.log('[SDK] 音频状态:', status);
        this.isSpeaking = status === 'voice_start';
        this.options.onVoiceStateChange?.(status as VoiceState);
      },

      // 是否打印 SDK 日志
      enableLogger: this.options.enableLogger ?? true,
    });

    console.log('[AvatarController] SDK实例已创建');
  }

  /**
   * 初始化SDK并连接
   * 必须在DOM渲染完成后调用
   */
  async init(onProgress?: (progress: number) => void): Promise<void> {
    if (this.isInitialized) {
      console.log('[AvatarController] 已初始化，跳过重复初始化');
      return;
    }

    // 检查容器是否存在
    const container = document.getElementById(this.containerId);
    if (!container) {
      throw new Error(`容器 ${this.containerId} 不存在，请确保DOM已渲染`);
    }

    console.log(`[AvatarController] 开始初始化，容器: ${this.containerId}`);

    // 等待SDK加载完成
    if (typeof window === 'undefined' || !window.XmovAvatar) {
      console.log('[AvatarController] 等待SDK加载...');
      console.log('[AvatarController] 请检查浏览器控制台是否有SDK加载错误');

      await new Promise<void>((resolve, reject) => {
        const checkInterval = setInterval(() => {
          if (window.XmovAvatar) {
            clearInterval(checkInterval);
            console.log('[AvatarController] SDK 已加载');
            resolve();
          }
        }, 100);

        // 超时处理 - 缩短到10秒，更快发现问题
        setTimeout(() => {
          clearInterval(checkInterval);
          if (!window.XmovAvatar) {
            const errorMsg: SDKMessage = {
              code: EErrorCode.CONNECT_SOCKET_ERROR,
              message: 'SDK 加载超时',
              timestamp: Date.now(),
            };
            this.options.onMessage?.(errorMsg);

            // 提供详细的错误信息
            reject(new Error(
              'SDK 加载超时（10秒）。\n' +
              '可能原因：\n' +
              '1. CDN地址无法访问（网络问题或被防火墙阻止）\n' +
              '2. 浏览器控制台有脚本加载错误（请按F12查看）\n' +
              '3. SDK脚本URL不正确\n\n' +
              'CDN地址: https://media.xingyun3d.com/xingyun3d/general/litesdk/xmovAvatar@latest.js\n\n' +
              '请检查浏览器控制台的"Network"和"Console"标签页获取更多信息。'
            ));
          }
        }, 10000); // 10秒超时
      });
    }

    // 验证 SDK 构造函数存在
    if (typeof window.XmovAvatar !== 'function') {
      throw new Error('XmovAvatar 不是一个有效的构造函数，请检查 SDK 版本');
    }

    if (this.isDestroyed) {
      throw new Error('AvatarController 已销毁');
    }

    // 验证容器
    const containerVerify = document.getElementById(this.containerId);
    if (!containerVerify) {
      throw new Error(`容器 ${this.containerId} 在SDK初始化前不存在`);
    }

    // 检查容器尺寸
    const rect = containerVerify.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      console.warn(`[AvatarController] 容器尺寸异常: ${rect.width}x${rect.height}，SDK可能无法正常工作`);
    }

    console.log(`[AvatarController] 容器验证通过，尺寸: ${rect.width}x${rect.height}`);

    // 【关键修复】使用 setTimeout 等待更长时间，确保容器完全渲染到DOM
    // React 18的并发渲染可能导致容器在DOM中但SDK查找时还未完全就绪
    console.log('[AvatarController] 等待容器完全渲染到DOM...');
    await new Promise(resolve => setTimeout(resolve, 100)); // 等待100ms

    // 再次验证容器存在
    const recheckContainer = document.getElementById(this.containerId);
    if (!recheckContainer) {
      throw new Error(`容器 ${this.containerId} 在延迟后消失`);
    }
    console.log('[AvatarController] 容器最终验证通过，准备创建SDK实例...');

    // 调试：在创建SDK前检查容器的详细状态
    const debugContainer = document.getElementById(this.containerId);
    console.log('[AvatarController] 创建SDK前的容器检查:', {
      exists: !!debugContainer,
      id: debugContainer?.id,
      className: debugContainer?.className,
      innerHTML: debugContainer?.innerHTML,
      parentElement: debugContainer?.parentElement?.tagName,
      inDOM: document.body.contains(debugContainer),
      styles: window.getComputedStyle(debugContainer!).cssText
    });

    // 【关键修改】在容器验证通过后才创建SDK实例
    // 这样可以确保SDK在构造时能找到容器
    console.log('[AvatarController] 容器已就绪，现在创建SDK实例...');
    this.createSDKInstance();

    // 等待SDK实例完全初始化
    await new Promise(resolve => setTimeout(resolve, 50)); // 等待50ms
    // 最后一次检查容器
    const finalCheck = document.getElementById(this.containerId);
    if (!finalCheck) {
      throw new Error(`容器 ${this.containerId} 在SDK.init()调用前消失`);
    }

    // 初始化SDK
    try {
      console.log('[AvatarController] 开始调用 sdk.init()...');

      // 检查 sdk.init 方法是否存在
      if (typeof this.sdk.init !== 'function') {
        throw new Error('SDK.init 方法不存在，SDK 可能未正确加载');
      }

      // 调用 init - onDownloadProgress 是可选的
      const initOptions = onProgress ? {
        onDownloadProgress: (progress: number) => {
          console.log(`[SDK] 资源下载进度: ${progress}%`);
          this.lastDownloadProgress = progress;
          onProgress(progress);
          this.options.onDownloadProgress?.(progress);
        },
      } : {};

      console.log('[AvatarController] init options:', initOptions);
      await this.sdk.init(initOptions);

      // SDK初始化成功
      this.isInitialized = true;
      this.isConnected = true;
      console.log('[AvatarController] 初始化成功');
    } catch (error: any) {
      console.error('[AvatarController] 初始化失败:', error);
      this.isConnected = false;
      throw new Error(error?.message || '初始化失败');
    }
  }

  /**
   * 处理SDK消息（增强错误处理）
   */
  private handleSDKMessage(message: SDKMessage): void {
    console.log('[SDK] 消息:', message);

    switch (message.code) {
      case EErrorCode.NETWORK_DOWN:
      case EErrorCode.NETWORK_BREAK:
        this.isConnected = false;
        this.options.onMessage?.({
          ...message,
          message: '网络连接中断，请检查网络后重新连接'
        });
        break;

      case EErrorCode.NETWORK_UP:
      case EErrorCode.NETWORK_RETRY:
        this.isConnected = true;
        this.options.onMessage?.(message);
        break;

      case EErrorCode.AUDIO_DECODE_ERROR:
        console.error('[SDK] 音频解码错误，可能影响语音播放');
        this.options.onMessage?.({
          ...message,
          message: '音频解码错误，语音播放可能异常'
        });
        break;

      case EErrorCode.TTSA_ERROR:
        console.error('[SDK] TTS服务异常:', message.originalError);
        this.options.onMessage?.(message);
        break;

      case EErrorCode.VIDEO_DOWNLOAD_ERROR:
      case EErrorCode.BACKGROUND_IMAGE_LOAD_ERROR:
      case EErrorCode.FACE_BIN_LOAD_ERROR:
        // 资源加载错误
        this.isConnected = false;
        this.options.onMessage?.({
          ...message,
          message: `资源加载失败: ${message.message}`
        });
        break;

      default:
        this.options.onMessage?.(message);
    }
  }

  /**
   * 让数字人说话（流式）
   * @param text 要说的内容
   * @param isStart 是否是流式输出的开始
   * @param isEnd 是否是流式输出的结束
   */
  speak(text: string, isStart: boolean = false, isEnd: boolean = false): void {
    if (this.sdk && this.isConnected && !this.isDestroyed) {
      try {
        this.sdk.speak(text, isStart, isEnd);
      } catch (error) {
        console.error('[AvatarController] speak 调用失败:', error);
      }
    } else {
      console.warn('[AvatarController] 数字人未连接或已销毁，无法执行 speak 操作');
    }
  }

  /**
   * 使用SSML格式让数字人说话并执行动作
   * @param text 普通文本
   * @param options SSML选项
   */
  speakWithSSML(text: string, options: SSMLOptions = {}): void {
    const { kaAction, kaIntent, isStart = false, isEnd = false } = options;

    let ssmlContent = text;

    // 如果有KA指令，构建SSML格式
    if (kaAction || kaIntent) {
      ssmlContent = '<speak>';

      // 语义KA指令（优先级高）
      if (kaIntent) {
        ssmlContent += `
  <ue4event>
    <type>ka_intent</type>
    <data><ka_intent>${kaIntent}</ka_intent></data>
  </ue4event>`;
      }

      // 技能KA指令
      if (kaAction) {
        ssmlContent += `
  <ue4event>
    <type>ka</type>
    <data><action_semantic>${kaAction}</action_semantic></data>
  </ue4event>`;
      }

      ssmlContent += `\n  ${text}\n</speak>`;
    }

    this.speak(ssmlContent, isStart, isEnd);
  }

  /**
   * 智能流式说话 - 自动处理状态切换和分段
   * @param chunks 文本块数组
   * @param onChunkComplete 每个块完成后的回调
   */
  async speakStream(
    chunks: string[],
    onChunkComplete?: (index: number, chunk: string) => void
  ): Promise<void> {
    if (!this.isConnected || this.isDestroyed) {
      console.warn('[AvatarController] 数字人未连接，无法执行流式说话');
      return;
    }

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const isStart = i === 0;
      const isEnd = i === chunks.length - 1;

      // 首段积攒策略：等待积攒更多内容以保证播放流畅
      if (isStart && chunk.length < 20) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      this.speak(chunk, isStart, isEnd);

      // 回调通知
      if (onChunkComplete) {
        onChunkComplete(i, chunk);
      }

      // 非最后一段，等待短暂时间让数字人消耗内容
      if (!isEnd) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    // 流式结束，切换到interactive_idle（官方建议）
    this.interactiveIdle();
  }

  /**
   * 设置音量
   * @param volume 音量值，范围 0-1
   */
  setVolume(volume: number): void {
    if (this.sdk && this.isConnected && !this.isDestroyed) {
      this.sdk.setVolume(Math.max(0, Math.min(1, volume)));
    }
  }

  /**
   * 切换到待机状态
   */
  idle(): void {
    if (this.sdk && this.isConnected && !this.isDestroyed) {
      this.sdk.idle();
    }
  }

  /**
   * 切换到倾听状态
   */
  listen(): void {
    if (this.sdk && this.isConnected && !this.isDestroyed) {
      this.sdk.listen();
    }
  }

  /**
   * 切换到思考状态
   */
  think(): void {
    if (this.sdk && this.isConnected && !this.isDestroyed) {
      this.sdk.think();
    }
  }

  /**
   * 切换到互动待机状态
   * 可用于打断当前状态，回到待机状态
   */
  interactiveIdle(): void {
    if (this.sdk && this.isConnected && !this.isDestroyed) {
      this.sdk.interactiveidle();
    }
  }

  /**
   * 切换到在线模式
   */
  onlineMode(): void {
    if (this.sdk && !this.isDestroyed) {
      this.sdk.onlineMode();
    }
  }

  /**
   * 切换到离线模式（节省积分）
   */
  offlineMode(): void {
    if (this.sdk && !this.isDestroyed) {
      this.sdk.offlineMode();
    }
  }

  /**
   * 检查是否已连接
   */
  isAvatarConnected(): boolean {
    return this.isConnected && !this.isDestroyed;
  }

  /**
   * 检查是否已准备好（已初始化且未销毁）
   */
  isReady(): boolean {
    return this.isInitialized && !this.isDestroyed;
  }

  /**
   * 检查是否正在说话
   */
  isAvatarSpeaking(): boolean {
    return this.isSpeaking;
  }

  /**
   * 获取当前数字人状态
   */
  getCurrentState(): AvatarState {
    return this.currentAvatarState;
  }

  /**
   * 显示调试信息
   */
  showDebugInfo(): void {
    if (this.sdk) {
      this.sdk.showDebugInfo();
    }
  }

  /**
   * 隐藏调试信息
   */
  hideDebugInfo(): void {
    if (this.sdk) {
      this.sdk.hideDebugInfo();
    }
  }

  /**
   * 断开连接并销毁SDK实例
   * 增强版：手动清理DOM，确保数字人完全消失
   */
  async destroy(): Promise<void> {
    if (this.sdk) {
      try {
        // 1. 先尝试停止会话（关闭房间）
        if (typeof this.sdk.stopSession === 'function') {
          console.log('[AvatarController] 调用 stopSession 关闭会话...');
          await this.sdk.stopSession();
          console.log('[AvatarController] 会话已关闭');
        }

        // 2. 尝试停止SDK
        if (typeof this.sdk.stop === 'function') {
          console.log('[AvatarController] 调用 stop 停止SDK...');
          this.sdk.stop();
          console.log('[AvatarController] SDK已停止');
        }

        // 3. 调用SDK的destroy方法
        if (typeof this.sdk.destroy === 'function') {
          console.log('[AvatarController] 调用 destroy 销毁SDK...');
          this.sdk.destroy();
          console.log('[AvatarController] 数字人SDK已销毁');
        }

        // 等待一段时间让SDK完全清理
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error('[AvatarController] 销毁SDK时出错:', error);
      }

      // 4. 手动清理容器内的所有DOM元素
      const container = document.getElementById(this.containerId);
      if (container) {
        console.log('[AvatarController] 手动清理容器内容');
        // 移除所有子元素（video、canvas、div等）
        while (container.firstChild) {
          container.removeChild(container.firstChild);
        }
        console.log('[AvatarController] 容器已清空');
      }

      // 5. 重置所有状态标志
      this.sdk = null;
      this.isConnected = false;
      this.isDestroyed = true;
      this.isInitialized = false;
      this.isSpeaking = false;
      this.currentAvatarState = 'offlineMode';
      this.lastDownloadProgress = 0;
    }
  }
}

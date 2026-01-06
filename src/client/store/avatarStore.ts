// 数字人状态管理 - AvatarStore
import { create } from 'zustand';
import {
  AvatarState as AvatarControllerState,  // 重命名避免冲突
  VoiceState,
  SDKStatus,
  SDKNetworkInfo,
  WidgetEvent,
  SDKMessage,
} from '../components/Avatar/AvatarController';

// ==================== 接口定义 ====================

// 连接状态
export type ConnectionStatus =
  | 'idle'        // 未连接
  | 'connecting'  // 连接中
  | 'connected'   // 已连接
  | 'disconnected' // 已断开
  | 'error';      // 错误

// Widget 事件历史记录
interface WidgetEventRecord {
  id: string;
  type: string;
  data: any;
  timestamp: number;
}

// 错误记录
interface ErrorRecord {
  code: number;
  message: string;
  timestamp: number;
  resolved: boolean;
}

// ==================== State 接口 ====================

interface AvatarStoreState {
  // 连接状态
  connectionStatus: ConnectionStatus;
  connectionError: string | null;

  // 数字人状态
  currentAvatarState: AvatarControllerState;
  voiceState: VoiceState | null;

  // SDK 状态
  sdkStatus: SDKStatus | null;

  // 网络信息
  networkInfo: SDKNetworkInfo | null;

  // 资源下载进度
  downloadProgress: number;

  // Widget 事件历史
  widgetEvents: WidgetEventRecord[];

  // 错误历史
  errors: ErrorRecord[];

  // 性能指标
  performanceMetrics: {
    totalSpeakCount: number;
    totalConnectionTime: number; // 毫秒
    lastConnectionTime: number | null;
    averageSpeakDuration: number | null;
  };

  // 统计信息
  stats: {
    connectionCount: number;
    errorCount: number;
    widgetEventCount: number;
  };
}

// ==================== Actions 接口 ====================

interface AvatarActions {
  // 连接管理
  setConnectionStatus: (status: ConnectionStatus) => void;
  setConnectionError: (error: string | null) => void;

  // 状态管理
  setAvatarState: (state: AvatarControllerState) => void;
  setVoiceState: (state: VoiceState | null) => void;
  setSdkStatus: (status: SDKStatus) => void;

  // 网络信息
  setNetworkInfo: (info: SDKNetworkInfo | null) => void;

  // 下载进度
  setDownloadProgress: (progress: number) => void;

  // Widget 事件
  addWidgetEvent: (event: WidgetEvent) => void;
  clearWidgetEvents: () => void;

  // 错误处理
  addError: (error: SDKMessage) => void;
  clearErrors: () => void;
  resolveError: (index: number) => void;

  // 性能指标
  incrementSpeakCount: () => void;
  recordConnectionTime: (time: number) => void;
  incrementConnectionCount: () => void;
  incrementErrorCount: () => void;
  incrementWidgetEventCount: () => void;

  // 重置
  reset: () => void;
}

// ==================== Store 创建 ====================

type AvatarStore = AvatarStoreState & AvatarActions;

const initialState: AvatarStoreState = {
  connectionStatus: 'idle',
  connectionError: null,
  currentAvatarState: 'offlineMode',
  voiceState: null,
  sdkStatus: null,
  networkInfo: null,
  downloadProgress: 0,
  widgetEvents: [],
  errors: [],
  performanceMetrics: {
    totalSpeakCount: 0,
    totalConnectionTime: 0,
    lastConnectionTime: null,
    averageSpeakDuration: null,
  },
  stats: {
    connectionCount: 0,
    errorCount: 0,
    widgetEventCount: 0,
  },
};

export const useAvatarStore = create<AvatarStore>((set, get) => ({
  ...initialState,

  // ==================== 连接管理 ====================

  setConnectionStatus: (status) => {
    set({ connectionStatus: status });

    // 如果连接成功，记录连接时间
    if (status === 'connected') {
      const now = Date.now();
      set((state) => ({
        performanceMetrics: {
          ...state.performanceMetrics,
          lastConnectionTime: now,
        },
      }));
    }
  },

  setConnectionError: (error) => {
    set({ connectionError: error, connectionStatus: error ? 'error' : 'connected' });
  },

  // ==================== 状态管理 ====================

  setAvatarState: (state) => {
    set({ currentAvatarState: state });
  },

  setVoiceState: (state) => {
    set({ voiceState: state });
  },

  setSdkStatus: (status) => {
    set({ sdkStatus: status });
  },

  // ==================== 网络信息 ====================

  setNetworkInfo: (info) => {
    set({ networkInfo: info });
  },

  // ==================== 下载进度 ====================

  setDownloadProgress: (progress) => {
    set({ downloadProgress: progress });
  },

  // ==================== Widget 事件 ====================

  addWidgetEvent: (event) => {
    const newEvent: WidgetEventRecord = {
      id: `${event.type}-${Date.now()}`,
      type: event.type,
      data: event.data,
      timestamp: Date.now(),
    };

    set((state) => ({
      widgetEvents: [newEvent, ...state.widgetEvents].slice(0, 50), // 保留最近50条
      stats: {
        ...state.stats,
        widgetEventCount: state.stats.widgetEventCount + 1,
      },
    }));
  },

  clearWidgetEvents: () => {
    set({ widgetEvents: [] });
  },

  // ==================== 错误处理 ====================

  addError: (error) => {
    const newError: ErrorRecord = {
      code: error.code,
      message: error.message,
      timestamp: error.timestamp,
      resolved: false,
    };

    set((state) => ({
      errors: [newError, ...state.errors].slice(0, 20), // 保留最近20条
      stats: {
        ...state.stats,
        errorCount: state.stats.errorCount + 1,
      },
    }));
  },

  clearErrors: () => {
    set({ errors: [] });
  },

  resolveError: (index) => {
    set((state) => ({
      errors: state.errors.map((err, i) =>
        i === index ? { ...err, resolved: true } : err
      ),
    }));
  },

  // ==================== 性能指标 ====================

  incrementSpeakCount: () => {
    set((state) => ({
      performanceMetrics: {
        ...state.performanceMetrics,
        totalSpeakCount: state.performanceMetrics.totalSpeakCount + 1,
      },
    }));
  },

  recordConnectionTime: (time) => {
    set((state) => ({
      performanceMetrics: {
        ...state.performanceMetrics,
        totalConnectionTime: state.performanceMetrics.totalConnectionTime + time,
      },
    }));
  },

  incrementConnectionCount: () => {
    set((state) => ({
      stats: {
        ...state.stats,
        connectionCount: state.stats.connectionCount + 1,
      },
    }));
  },

  incrementErrorCount: () => {
    set((state) => ({
      stats: {
        ...state.stats,
        errorCount: state.stats.errorCount + 1,
      },
    }));
  },

  incrementWidgetEventCount: () => {
    set((state) => ({
      stats: {
        ...state.stats,
        widgetEventCount: state.stats.widgetEventCount + 1,
      },
    }));
  },

  // ==================== 重置 ====================

  reset: () => {
    set(initialState);
  },
}));

// ==================== 选择器 (Selectors) ====================

// 获取连接状态是否为已连接
export const selectIsConnected = () => useAvatarStore.getState().connectionStatus === 'connected';

// 获取是否正在说话
export const selectIsSpeaking = () => useAvatarStore.getState().voiceState === 'voice_start';

// 获取网络延迟等级
export const selectNetworkLatencyLevel = () => {
  const networkInfo = useAvatarStore.getState().networkInfo;
  if (!networkInfo) return 'unknown';

  if (networkInfo.rtt < 100) return 'excellent';
  if (networkInfo.rtt < 200) return 'good';
  if (networkInfo.rtt < 500) return 'fair';
  return 'poor';
};

// 获取最近Widget事件（按类型）
export const selectRecentWidgetEventsByType = (type: string, limit: number = 5) => {
  return useAvatarStore
    .getState()
    .widgetEvents
    .filter((e) => e.type === type)
    .slice(0, limit);
};

// 获取未解决的错误
export const selectUnresolvedErrors = () => {
  return useAvatarStore.getState().errors.filter((e) => !e.resolved);
};

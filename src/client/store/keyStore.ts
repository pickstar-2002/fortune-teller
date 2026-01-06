// 密钥管理状态

import { create } from 'zustand';

export interface ApiKeys {
  modelscopeApiKey: string;
  xingyunAppId: string;
  xingyunAppSecret: string;
}

const DEFAULT_KEYS: ApiKeys = {
  modelscopeApiKey: 'ms-85ed98e9-1a8e-41e5-8215-ee563559d069',
  xingyunAppId: 'b91e4bdb81ed4567bde3ba242b9bf042',
  xingyunAppSecret: '913d8ede47474927a441be29e6b560af',
};

interface KeyStore {
  // 状态
  keys: ApiKeys | null;
  isInitialized: boolean;
  _hasLoaded: boolean; // 内部标记，防止重复加载

  // 操作
  setKeys: (keys: ApiKeys) => void;
  useDefaultKeys: () => void;
  clearKeys: () => void;
  getModelScopeKey: () => string;
  getXingyunAppId: () => string;
  getXingyunAppSecret: () => string;
  loadFromStorage: () => void;
  saveToStorage: () => void;
}

export const useKeyStore = create<KeyStore>((set, get) => ({
  // 初始状态 - 默认使用默认密钥
  keys: DEFAULT_KEYS,
  isInitialized: true,
  _hasLoaded: false, // 初始化为 false

  // 设置自定义密钥
  setKeys: (keys) => {
    set({ keys, isInitialized: true });
    get().saveToStorage();
  },

  // 使用默认密钥
  useDefaultKeys: () => {
    set({ keys: DEFAULT_KEYS, isInitialized: true });
    get().saveToStorage();
  },

  // 清除密钥
  clearKeys: () => {
    set({ keys: null, isInitialized: false });
    get().saveToStorage();
  },

  // 从 localStorage 加载（防止重复加载）
  loadFromStorage: () => {
    // 防止重复加载导致的状态更新循环
    if (get()._hasLoaded) {
      return;
    }

    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('fortune-teller-keys');
        if (saved) {
          const parsed = JSON.parse(saved);
          set({ keys: parsed, isInitialized: true, _hasLoaded: true });
        } else {
          set({ _hasLoaded: true });
        }
      } catch (e) {
        console.error('Failed to load keys from storage:', e);
        set({ _hasLoaded: true });
      }
    } else {
      set({ _hasLoaded: true });
    }
  },

  // 保存到 localStorage
  saveToStorage: () => {
    if (typeof window !== 'undefined') {
      const { keys } = get();
      if (keys) {
        localStorage.setItem('fortune-teller-keys', JSON.stringify(keys));
      } else {
        localStorage.removeItem('fortune-teller-keys');
      }
    }
  },

  // 获取ModelScope密钥
  getModelScopeKey: () => {
    const { keys } = get();
    return keys?.modelscopeApiKey || DEFAULT_KEYS.modelscopeApiKey;
  },

  // 获取星云AppId
  getXingyunAppId: () => {
    const { keys } = get();
    return keys?.xingyunAppId || DEFAULT_KEYS.xingyunAppId;
  },

  // 获取星云AppSecret
  getXingyunAppSecret: () => {
    const { keys } = get();
    return keys?.xingyunAppSecret || DEFAULT_KEYS.xingyunAppSecret;
  },
}));

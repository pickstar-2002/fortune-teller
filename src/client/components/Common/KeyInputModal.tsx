// 密钥输入弹窗组件

import { useState } from 'react';
import { useKeyStore } from '../../store/keyStore';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface KeyInputModalProps {
  onClose: () => void;
}

export default function KeyInputModal({ onClose }: KeyInputModalProps) {
  const { setKeys } = useKeyStore();
  const [formData, setFormData] = useState({
    modelscopeApiKey: '',
    xingyunAppId: '',
    xingyunAppSecret: '',
  });

  // 内置测试密钥
  const DEFAULT_KEYS = {
    modelscopeApiKey: 'ms-85ed98e9-1a8e-41e5-8215-ee563559d069',
    xingyunAppId: 'b91e4bdb81ed4567bde3ba242b9bf042',
    xingyunAppSecret: '913d8ede47474927a441be29e6b560af',
  };

  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<{
    modelscope: boolean | null;
    xingyun: boolean | null;
    message: string;
  }>({ modelscope: null, xingyun: null, message: '' });

  // 使用测试密钥
  const handleUseTestKeys = () => {
    setFormData(DEFAULT_KEYS);
  };

  // 检测密钥
  const handleValidateKeys = async () => {
    if (!formData.modelscopeApiKey || !formData.xingyunAppId || !formData.xingyunAppSecret) {
      alert('请先填写所有密钥字段');
      return;
    }

    setIsValidating(true);
    setValidationResult({ modelscope: null, xingyun: null, message: '正在检测密钥...' });

    try {
      // 检测魔搭社区密钥
      let modelscopeValid = false;
      try {
        const response = await fetch('https://api-inference.modelscope.cn/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${formData.modelscopeApiKey}`,
          },
          body: JSON.stringify({
            model: 'Qwen/Qwen3-VL-235B-A22B-Instruct',
            messages: [{ role: 'user', content: 'hi' }],
            max_tokens: 1,
          }),
        });
        modelscopeValid = response.ok;
      } catch (e) {
        modelscopeValid = false;
      }

      // 简单检测星云密钥格式
      const xingyunValid =
        formData.xingyunAppId.length === 32 &&
        /^[a-f0-9]{32}$/i.test(formData.xingyunAppId) &&
        formData.xingyunAppSecret.length === 32 &&
        /^[a-f0-9]{32}$/i.test(formData.xingyunAppSecret);

      if (modelscopeValid && xingyunValid) {
        setValidationResult({
          modelscope: true,
          xingyun: true,
          message: '✅ 密钥可用！'
        });
      } else if (modelscopeValid) {
        setValidationResult({
          modelscope: true,
          xingyun: false,
          message: '⚠️ 魔搭密钥可用，但星云密钥格式不正确'
        });
      } else if (xingyunValid) {
        setValidationResult({
          modelscope: false,
          xingyun: true,
          message: '⚠️ 星云密钥格式正确，但魔搭密钥无效'
        });
      } else {
        setValidationResult({
          modelscope: false,
          xingyun: false,
          message: '❌ 密钥无效'
        });
      }
    } catch (error: any) {
      setValidationResult({
        modelscope: false,
        xingyun: false,
        message: `❌ 检测失败: ${error.message}`
      });
    } finally {
      setIsValidating(false);
    }
  };

  const handleConfirm = () => {
    if (!formData.modelscopeApiKey || !formData.xingyunAppId || !formData.xingyunAppSecret) {
      alert('请填写所有密钥字段');
      return;
    }
    setKeys(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="mystic-card max-w-lg w-full fade-in">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold mystic-text mb-2">密钥设置</h2>
          <p className="mystic-text-secondary">配置API密钥或使用测试密钥</p>
        </div>

        <div className="space-y-4">
          {/* ModelScope 密钥 */}
          <div>
            <label className="block mystic-text-secondary mb-2 text-sm flex items-center gap-2">
              <span>ModelScope API Key</span>
              {validationResult.modelscope === true && <CheckCircle className="w-4 h-4 text-green-400" />}
              {validationResult.modelscope === false && <XCircle className="w-4 h-4 text-red-400" />}
            </label>
            <input
              type="text"
              value={formData.modelscopeApiKey}
              onChange={(e) => setFormData({ ...formData, modelscopeApiKey: e.target.value })}
              placeholder="ms-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className="w-full mystic-input"
            />
          </div>

          {/* 星云 App ID */}
          <div>
            <label className="block mystic-text-secondary mb-2 text-sm flex items-center gap-2">
              <span>星云 App ID</span>
              {validationResult.xingyun === true && <CheckCircle className="w-4 h-4 text-green-400" />}
              {validationResult.xingyun === false && <XCircle className="w-4 h-4 text-red-400" />}
            </label>
            <input
              type="text"
              value={formData.xingyunAppId}
              onChange={(e) => setFormData({ ...formData, xingyunAppId: e.target.value })}
              placeholder="32位十六进制字符串"
              className="w-full mystic-input"
            />
          </div>

          {/* 星云 App Secret */}
          <div>
            <label className="block mystic-text-secondary mb-2 text-sm">星云 App Secret</label>
            <input
              type="password"
              value={formData.xingyunAppSecret}
              onChange={(e) => setFormData({ ...formData, xingyunAppSecret: e.target.value })}
              placeholder="32位十六进制字符串"
              className="w-full mystic-input"
            />
          </div>

          {/* 检测结果提示 */}
          {validationResult.message && (
            <div className={`p-3 rounded-lg text-sm ${
              validationResult.modelscope === true && validationResult.xingyun === true
                ? 'bg-green-500/10 border border-green-500/30 text-green-300'
                : validationResult.modelscope === false || validationResult.xingyun === false
                ? 'bg-red-500/10 border border-red-500/30 text-red-300'
                : 'bg-blue-500/10 border border-blue-500/30 text-blue-300'
            }`}>
              {validationResult.message}
            </div>
          )}

          {/* 操作按钮 */}
          <div className="space-y-3 pt-2">
            <button
              onClick={handleUseTestKeys}
              className="w-full border border-mystic-gold/30 text-mystic-gold py-3 rounded-lg hover:bg-mystic-gold/10 transition"
            >
              使用测试密钥
            </button>

            <button
              onClick={handleValidateKeys}
              disabled={isValidating || !formData.modelscopeApiKey || !formData.xingyunAppId || !formData.xingyunAppSecret}
              className="w-full border border-green-500/30 text-green-400 py-3 rounded-lg hover:bg-green-500/10 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isValidating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>检测中...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>检测密钥</span>
                </>
              )}
            </button>

            <button
              onClick={handleConfirm}
              disabled={!formData.modelscopeApiKey || !formData.xingyunAppId || !formData.xingyunAppSecret}
              className="w-full mystic-button py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              确认
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
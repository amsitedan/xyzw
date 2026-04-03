/**
 * additional.js 桥接模块
 * 将项目的 WebSocket 适配为 additional.js 期望的 window.ws 格式
 */

import { useTokenStore } from "@/stores/tokenStore";
import { gameLogger } from "./logger";

// 桥接状态
let isBridgeActive = false;
let currentTokenId = null;

/**
 * 创建 sendAsync 方法（适配 additional.js 的调用方式）
 * additional.js 调用: window.ws.sendAsync({ ack: 0, cmd, params, seq, time })
 */
const createSendAsync = (tokenStore) => {
  return async (payload) => {
    const { cmd, params } = payload;

    if (!cmd) {
      throw new Error("sendAsync: 缺少 cmd 参数");
    }

    // 获取当前连接的 tokenId
    const tokenId = currentTokenId || tokenStore.selectedTokenId;
    if (!tokenId) {
      throw new Error("sendAsync: 没有选中的 Token");
    }

    // 获取 WebSocket 连接
    const connection = tokenStore.wsConnections[tokenId];
    if (!connection || connection.status !== "connected") {
      throw new Error("sendAsync: WebSocket 未连接");
    }

    try {
      // 使用项目的 sendWithPromise 方法
      const result = await connection.client.sendWithPromise(cmd, params || {}, 10000);

      // 适配返回格式 - additional.js 期望 _rawData 结构
      if (result && typeof result === "object") {
        // 如果结果已经是正确的格式，直接返回
        if (result._rawData) {
          return result;
        }
        // 否则包装为 _rawData 格式
        return {
          _rawData: result,
          code: 0,
          ...result
        };
      }

      return result;
    } catch (error) {
      gameLogger.error(`additionalBridge sendAsync 失败 [${cmd}]:`, error);
      throw error;
    }
  };
};

/**
 * 激活桥接 - 将 WebSocket 暴露到 window.ws
 */
export const activateBridge = (tokenId = null) => {
  const tokenStore = useTokenStore();

  if (tokenId) {
    currentTokenId = tokenId;
  }

  // 创建适配的 ws 对象
  window.ws = {
    sendAsync: createSendAsync(tokenStore),
    // 兼容性属性
    connected: true,
    readyState: WebSocket.OPEN,
  };

  isBridgeActive = true;
  gameLogger.info("additionalBridge 已激活");

  return true;
};

/**
 * 停用桥接 - 移除 window.ws
 */
export const deactivateBridge = () => {
  if (window.ws) {
    window.ws = null;
  }
  isBridgeActive = false;
  currentTokenId = null;
  gameLogger.info("additionalBridge 已停用");
};

/**
 * 更新桥接的 tokenId
 */
export const updateBridgeToken = (tokenId) => {
  currentTokenId = tokenId;
  if (isBridgeActive && window.ws) {
    window.ws.sendAsync = createSendAsync(useTokenStore());
  }
};

/**
 * 检查桥接是否激活
 */
export const isBridgeActivated = () => isBridgeActive;

/**
 * 加载 additional.js 脚本
 */
export const loadAdditionalScript = () => {
  return new Promise((resolve, reject) => {
    // 检查是否已加载
    if (window.__additionalScriptLoaded) {
      gameLogger.info("additional.js 已加载");
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = "/js/additional.js";

    script.onload = () => {
      window.__additionalScriptLoaded = true;
      gameLogger.info("additional.js 加载成功");
      resolve(true);
    };

    script.onerror = (error) => {
      gameLogger.error("additional.js 加载失败:", error);
      reject(new Error("additional.js 加载失败"));
    };

    document.head.appendChild(script);
  });
};

/**
 * 卸载 additional.js（清理 UI）
 */
export const unloadAdditionalScript = () => {
  // 移除面板
  const panel = document.querySelector(".xianxia-panel");
  if (panel) {
    panel.remove();
  }

  // 移除样式
  const style = document.querySelector('style[data-additional="true"]');
  if (style) {
    style.remove();
  }

  // 移除弹窗
  const dialogs = ["helper-dialog", "members-dialog", "global-ui-overlay"];
  dialogs.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });

  window.__additionalScriptLoaded = false;
  gameLogger.info("additional.js 已卸载");
};

/**
 * 初始化桥接和 additional.js
 */
export const initAdditionalBridge = async (tokenId = null) => {
  try {
    // 先激活桥接
    activateBridge(tokenId);

    // 然后加载脚本
    await loadAdditionalScript();

    return true;
  } catch (error) {
    gameLogger.error("初始化 additionalBridge 失败:", error);
    deactivateBridge();
    return false;
  }
};

/**
 * 完全关闭 additional.js
 */
export const shutdownAdditional = () => {
  unloadAdditionalScript();
  deactivateBridge();
};

// 导出默认对象
export default {
  activateBridge,
  deactivateBridge,
  updateBridgeToken,
  isBridgeActivated,
  loadAdditionalScript,
  unloadAdditionalScript,
  initAdditionalBridge,
  shutdownAdditional,
};

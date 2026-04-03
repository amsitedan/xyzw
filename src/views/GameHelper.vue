<template>
  <div class="game-helper-page">
    <div class="page-header">
      <h1>游戏助手面板</h1>
      <p>管理游戏内浮层助手功能（盐场战报、赛车、胜率测试等）</p>
    </div>

    <n-card title="面板控制">
      <n-space vertical>
        <n-alert v-if="!hasActiveConnection" type="warning">
          请先在"Token管理"中选择并连接一个游戏账号，然后刷新页面启用助手面板
        </n-alert>

        <div class="control-row">
          <span class="label">启用助手面板</span>
          <n-switch
            v-model:value="isEnabled"
            @update:value="toggleAdditionalPanel"
            :disabled="!hasActiveConnection"
          />
        </div>

        <div class="control-row" v-if="isEnabled">
          <span class="label">面板状态</span>
          <n-tag :type="panelStatus === 'active' ? 'success' : 'default'">
            {{ panelStatus === 'active' ? '已激活' : '未激活' }}
          </n-tag>
          <n-button
            v-if="panelStatus === 'active'"
            size="small"
            style="margin-left: 12px"
            @click="reloadPanel"
          >
            重新加载
          </n-button>
        </div>
      </n-space>

      <template #action>
        <n-button type="primary" @click="saveSettings">
          保存设置
        </n-button>
      </template>
    </n-card>

    <n-card title="功能说明" style="margin-top: 16px">
      <n-descriptions label-placement="left" :column="1" bordered>
        <n-descriptions-item label="盐场战报">
          查询和导出俱乐部盐场战报数据，支持汇总统计
        </n-descriptions-item>
        <n-descriptions-item label="赛车模块">
          发车、收车、一键刷新、护卫选择等功能
        </n-descriptions-item>
        <n-descriptions-item label="胜率测试">
          批量测试竞技场对手胜率
        </n-descriptions-item>
        <n-descriptions-item label="日常任务">
          快速执行勾选的日常任务
        </n-descriptions-item>
        <n-descriptions-item label="答题题库">
          三国题库自动答题
        </n-descriptions-item>
      </n-descriptions>
    </n-card>

    <n-card title="使用说明" style="margin-top: 16px">
      <n-steps vertical :current="currentStep">
        <n-step title="连接游戏账号">
          在"Token管理"中导入并连接游戏账号
        </n-step>
        <n-step title="启用助手面板">
          在上方打开"启用助手面板"开关
        </n-step>
        <n-step title="使用功能">
          页面右下角会出现浮层面板，点击展开使用各项功能
        </n-step>
      </n-steps>
    </n-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useMessage } from "naive-ui";
import { useTokenStore } from "@/stores/tokenStore";
import {
  initAdditionalBridge,
  shutdownAdditional,
  isBridgeActivated,
} from "@/utils/additionalBridge";

const message = useMessage();
const tokenStore = useTokenStore();

// 状态
const isEnabled = ref(false);
const panelStatus = ref("inactive");
const currentStep = computed(() => {
  if (!hasActiveConnection.value) return 1;
  if (!isEnabled.value) return 2;
  return 3;
});

// 检查是否有活跃连接
const hasActiveConnection = computed(() => {
  const tokenId = tokenStore.selectedTokenId;
  if (!tokenId) return false;
  const conn = tokenStore.wsConnections[tokenId];
  return conn?.status === "connected";
});

// 切换面板
const toggleAdditionalPanel = async (enabled) => {
  if (enabled) {
    if (!hasActiveConnection.value) {
      message.warning("请先连接游戏账号后再启用助手面板");
      isEnabled.value = false;
      return;
    }

    const success = await initAdditionalBridge(tokenStore.selectedTokenId);

    if (success) {
      message.success("游戏助手面板已启用");
      panelStatus.value = "active";
    } else {
      message.error("启用游戏助手面板失败");
      isEnabled.value = false;
    }
  } else {
    shutdownAdditional();
    message.info("游戏助手面板已关闭");
    panelStatus.value = "inactive";
  }

  // 保存设置
  localStorage.setItem("gameHelperEnabled", JSON.stringify(enabled));
};

// 重新加载面板
const reloadPanel = async () => {
  shutdownAdditional();

  const success = await initAdditionalBridge(tokenStore.selectedTokenId);

  if (success) {
    message.success("游戏助手面板已重新加载");
    panelStatus.value = "active";
  } else {
    message.error("重新加载失败");
    isEnabled.value = false;
  }
};

// 保存设置
const saveSettings = () => {
  localStorage.setItem("gameHelperEnabled", JSON.stringify(isEnabled.value));
  message.success("设置已保存");
};

// 检查面板状态
const checkPanelStatus = () => {
  panelStatus.value = isBridgeActivated() ? "active" : "inactive";
};

// 生命周期
onMounted(() => {
  // 恢复设置
  const saved = localStorage.getItem("gameHelperEnabled");
  if (saved) {
    isEnabled.value = JSON.parse(saved);
  }

  // 定时检查状态
  checkPanelStatus();
  const timer = setInterval(checkPanelStatus, 2000);

  onUnmounted(() => {
    clearInterval(timer);
  });
});
</script>

<style scoped lang="scss">
.game-helper-page {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 24px;

  h1 {
    font-size: 24px;
    font-weight: 600;
    margin-bottom: 8px;
  }

  p {
    color: var(--text-secondary);
  }
}

.control-row {
  display: flex;
  align-items: center;
  gap: 12px;

  .label {
    font-weight: 500;
    min-width: 120px;
  }
}
</style>

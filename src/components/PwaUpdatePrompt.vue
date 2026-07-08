<script setup>
import { computed, ref, watch } from "vue";
import { useRegisterSW } from "virtual:pwa-register/vue";
import { RefreshCw, Wifi } from "@lucide/vue";

// vite-plugin-pwa 提供的 Vue composable。
// registerType: "prompt" 时，needRefresh / offlineReady 由插件控制触发时机。
const { needRefresh, offlineReady, updateServiceWorker } = useRegisterSW({
  onRegisteredSW(swUrl) {
    // 监听 SW 控制的更新事件：可以在这里打点或上报版本号。
    // eslint-disable-next-line no-console
    console.info("[pwa] service worker registered:", swUrl);
  },
  onOfflineReady() {
    // eslint-disable-next-line no-console
    console.info("[pwa] offline ready");
  },
});

const visibleRefresh = ref(false);
const visibleOffline = ref(false);
let refreshTimer = 0;
let offlineTimer = 0;

watch(needRefresh, (val) => {
  if (val) {
    visibleRefresh.value = true;
  }
});

watch(offlineReady, (val) => {
  if (val) {
    visibleOffline.value = true;
    window.clearTimeout(offlineTimer);
    // 一次性提示，4s 自动消失。
    offlineTimer = window.setTimeout(() => {
      visibleOffline.value = false;
    }, 4000);
  }
});

const refreshLabel = computed(() => (visibleRefresh.value ? "有新版本可用" : ""));
const offlineLabel = computed(() =>
  visibleOffline.value ? "已可离线使用" : ""
);

function applyUpdate() {
  // true 表示更新后自动 reload 页面，跳到新版本。
  updateServiceWorker(true);
}

function dismissRefresh() {
  visibleRefresh.value = false;
  // 关闭后让 SW 标记为不再提示；下次启动如果有新版会再触发。
  needRefresh.value = false;
}
</script>

<template>
  <!-- 新版本提示 -->
  <transition name="pwa-slide">
    <div v-if="visibleRefresh" class="pwa-toast pwa-toast--refresh" role="status">
      <RefreshCw :size="18" />
      <span class="pwa-toast__text">{{ refreshLabel }}</span>
      <button type="button" class="pwa-toast__btn" @click="applyUpdate">刷新</button>
      <button
        type="button"
        class="pwa-toast__close"
        aria-label="稍后再说"
        @click="dismissRefresh"
      >
        ×
      </button>
    </div>
  </transition>

  <!-- 离线就绪提示（一次性，自动消失） -->
  <transition name="pwa-fade">
    <div v-if="visibleOffline" class="pwa-toast pwa-toast--offline" role="status">
      <Wifi :size="18" />
      <span class="pwa-toast__text">{{ offlineLabel }}</span>
    </div>
  </transition>
</template>

<style scoped>
.pwa-toast {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  bottom: calc(env(safe-area-inset-bottom, 0px) + 88px); /* 避开底部 TabBar */
  z-index: 9999;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 999px;
  background: rgba(37, 127, 211, 0.96);
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 12px 28px rgba(37, 127, 211, 0.32);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  max-width: calc(100vw - 32px);
}

.pwa-toast--offline {
  background: rgba(36, 178, 137, 0.96);
  box-shadow: 0 12px 28px rgba(36, 178, 137, 0.32);
}

.pwa-toast__text {
  white-space: nowrap;
}

.pwa-toast__btn {
  border: none;
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.pwa-toast__btn:hover,
.pwa-toast__btn:focus-visible {
  background: rgba(255, 255, 255, 0.28);
  outline: none;
}

.pwa-toast__close {
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.85);
  font-size: 18px;
  line-height: 1;
  padding: 0 2px;
  cursor: pointer;
}

.pwa-slide-enter-from,
.pwa-slide-leave-to {
  opacity: 0;
  transform: translate(-50%, 24px);
}
.pwa-slide-enter-active,
.pwa-slide-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.pwa-fade-enter-from,
.pwa-fade-leave-to {
  opacity: 0;
}
.pwa-fade-enter-active,
.pwa-fade-leave-active {
  transition: opacity 0.22s ease;
}

@media (prefers-reduced-motion: reduce) {
  .pwa-slide-enter-active,
  .pwa-slide-leave-active,
  .pwa-fade-enter-active,
  .pwa-fade-leave-active {
    transition: none;
  }
}
</style>
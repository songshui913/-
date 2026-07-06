<script setup>
import { onBeforeUnmount, ref } from "vue";
import { RouterLink } from "vue-router";
import { AlertTriangle, BarChart3, Home, ListChecks, PlusCircle, Settings, WalletCards } from "@lucide/vue";

const navItems = [
  { to: "/", label: "首页", icon: Home },
  { to: "/records", label: "明细", icon: ListChecks },
  { to: "/entry", label: "记一笔", icon: PlusCircle, primary: true },
  { to: "/stats", label: "统计", icon: BarChart3 }
];

const storageNotice = ref("");
let noticeTimer = 0;

function showStorageNotice(event) {
  storageNotice.value = event.detail?.message || "本地数据出现异常。";
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => {
    storageNotice.value = "";
  }, 5000);
}

if (typeof window !== "undefined") {
  window.addEventListener("little-blue-storage-error", showStorageNotice);
}

onBeforeUnmount(() => {
  if (typeof window !== "undefined") {
    window.removeEventListener("little-blue-storage-error", showStorageNotice);
    window.clearTimeout(noticeTimer);
  }
});
</script>

<template>
  <div class="phone-shell">
    <header class="app-header">
      <div class="brand">
        <div class="brand-mark">
          <WalletCards :size="22" aria-hidden="true" />
        </div>
        <div>
          <h1>小蓝账本</h1>
        </div>
      </div>

      <div class="header-actions">
        <RouterLink to="/settings" class="icon-button" aria-label="设置">
          <Settings :size="19" aria-hidden="true" />
        </RouterLink>
      </div>
    </header>

    <div v-if="storageNotice" class="storage-alert" role="alert">
      <AlertTriangle :size="16" aria-hidden="true" />
      <span>{{ storageNotice }}</span>
    </div>

    <main class="app-main">
      <slot />
    </main>

    <nav class="bottom-nav" aria-label="底部导航">
      <RouterLink v-for="item in navItems" :key="item.to" :to="item.to" class="bottom-nav-item" :class="{ primary: item.primary }">
        <component :is="item.icon" :size="item.primary ? 23 : 20" aria-hidden="true" />
        <span>{{ item.label }}</span>
      </RouterLink>
    </nav>
  </div>
</template>

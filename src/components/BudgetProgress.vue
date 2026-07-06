<script setup>
import { computed } from "vue";
import { clampPercent, formatMoney } from "../utils/money";

const props = defineProps({
  spent: {
    type: Number,
    required: true
  },
  budget: {
    type: Number,
    required: true
  }
});

const usedPercent = computed(() => {
  if (props.budget <= 0) return 0;
  return Math.max(0, Math.round((props.spent / props.budget) * 100));
});
const percent = computed(() => clampPercent(usedPercent.value));
const overSpent = computed(() => Math.max(0, props.spent - props.budget));
const left = computed(() => Math.max(0, props.budget - props.spent));
const balanceLabel = computed(() => (overSpent.value > 0 ? "超支" : "剩余"));
const balanceValue = computed(() => (overSpent.value > 0 ? overSpent.value : left.value));
const status = computed(() => {
  if (overSpent.value > 0) return `已超支 ${formatMoney(overSpent.value)}`;
  if (usedPercent.value < 55) return "这个月还很稳，继续保持";
  if (usedPercent.value < 85) return "花费有点接近预算了";
  return "预算快见底啦，先慢一点";
});
</script>

<template>
  <section class="budget-card">
    <div class="budget-top">
      <div>
        <p>本月预算</p>
        <strong>{{ formatMoney(budget) }}</strong>
      </div>
      <div>
        <p>{{ balanceLabel }}</p>
        <strong :class="{ danger: overSpent > 0 }">{{ formatMoney(balanceValue) }}</strong>
      </div>
    </div>

    <div class="progress-track" aria-label="预算进度">
      <div class="progress-fill" :style="{ width: `${percent}%` }"></div>
    </div>

    <p class="budget-note">{{ status }} · 已用 {{ usedPercent }}%</p>
  </section>
</template>

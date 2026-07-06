<script setup>
import { computed } from "vue";
import { clampPercent, formatMoney, formatMoneyFromCents, fromCents, toCents } from "../utils/money";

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

const spentCents = computed(() => toCents(props.spent));
const budgetCents = computed(() => toCents(props.budget));
const usedPercent = computed(() => {
  if (budgetCents.value <= 0) return 0;
  return Math.max(0, Math.round((spentCents.value / budgetCents.value) * 100));
});
const percent = computed(() => clampPercent(usedPercent.value));
const overSpentCents = computed(() => Math.max(0, spentCents.value - budgetCents.value));
const leftCents = computed(() => Math.max(0, budgetCents.value - spentCents.value));
const overSpent = computed(() => fromCents(overSpentCents.value));
const balanceLabel = computed(() => (overSpent.value > 0 ? "超支" : "剩余"));
const balanceValueCents = computed(() => (overSpentCents.value > 0 ? overSpentCents.value : leftCents.value));
const status = computed(() => {
  if (overSpentCents.value > 0) return `已超支 ${formatMoneyFromCents(overSpentCents.value)}`;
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
        <strong :class="{ danger: overSpent > 0 }">{{ formatMoneyFromCents(balanceValueCents) }}</strong>
      </div>
    </div>

    <div class="progress-track" aria-label="预算进度">
      <div class="progress-fill" :style="{ width: `${percent}%` }"></div>
    </div>

    <p class="budget-note">{{ status }} · 已用 {{ usedPercent }}%</p>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";
import { ChevronLeft, ChevronRight } from "@lucide/vue";
import SimpleBarChart from "../components/SimpleBarChart.vue";
import { moodOptions } from "../data/seedData";
import { useAppStores } from "../stores/appSetup";
import { formatMonthLabel, formatShortDate, getMonthKey, todayString } from "../utils/date";
import { formatMoney, fromCents, toCents } from "../utils/money";

const { categoryStore, expenseStore, budgetStore } = useAppStores();
const periodMode = ref("month");
const selectedDate = ref(todayString());

const periodModes = [
  { value: "week", label: "周", title: "周统计", totalLabel: "本周支出", budgetLabel: "周预算进度", trendTitle: "本周趋势" },
  { value: "month", label: "月", title: "月度统计", totalLabel: "本月支出", budgetLabel: "月预算进度", trendTitle: "当月日趋势" },
  { value: "year", label: "年", title: "年度统计", totalLabel: "本年支出", budgetLabel: "年预算进度", trendTitle: "年度趋势" }
];

const activePeriod = computed(() => periodModes.find((mode) => mode.value === periodMode.value) || periodModes[1]);

function parseLocalDate(dateValue) {
  const [year, month = 1, day = 1] = String(dateValue).split("-").map(Number);
  if (!year || !month || !day) return new Date();
  return new Date(year, month - 1, day);
}

function formatDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function cloneDate(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function getWeekStart(date) {
  const result = cloneDate(date);
  const day = result.getDay() || 7;
  result.setDate(result.getDate() - day + 1);
  return result;
}

function getPeriodRange(mode, dateValue) {
  const current = parseLocalDate(dateValue);

  if (mode === "week") {
    const start = getWeekStart(current);
    const end = cloneDate(start);
    end.setDate(start.getDate() + 6);
    return { start, end };
  }

  if (mode === "year") {
    return {
      start: new Date(current.getFullYear(), 0, 1),
      end: new Date(current.getFullYear(), 11, 31)
    };
  }

  return {
    start: new Date(current.getFullYear(), current.getMonth(), 1),
    end: new Date(current.getFullYear(), current.getMonth() + 1, 0)
  };
}

function formatRangeLabel(start, end) {
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();

  if (sameMonth) {
    return `${start.getFullYear()}年${start.getMonth() + 1}月${start.getDate()}日 - ${end.getDate()}日`;
  }

  if (sameYear) {
    return `${start.getFullYear()}年${start.getMonth() + 1}月${start.getDate()}日 - ${end.getMonth() + 1}月${end.getDate()}日`;
  }

  return `${start.getFullYear()}年${start.getMonth() + 1}月${start.getDate()}日 - ${end.getFullYear()}年${end.getMonth() + 1}月${end.getDate()}日`;
}

function isInRange(dateValue, range) {
  const time = parseLocalDate(dateValue).getTime();
  return time >= range.start.getTime() && time <= range.end.getTime();
}

function barPercent(value, max) {
  if (value <= 0) return 0;
  return Math.max(6, Math.round((value / max) * 100));
}

function sumExpenseCents(expenses) {
  return expenses.reduce((sum, expense) => sum + Number(expense.amountCents || 0), 0);
}

const periodRange = computed(() => getPeriodRange(periodMode.value, selectedDate.value));
const periodTitle = computed(() => activePeriod.value.title);
const periodLabel = computed(() => {
  if (periodMode.value === "week") return formatRangeLabel(periodRange.value.start, periodRange.value.end);
  if (periodMode.value === "year") return `${periodRange.value.start.getFullYear()}年`;
  return formatMonthLabel(getMonthKey(periodRange.value.start));
});

const selectedExpenses = computed(() => expenseStore.expenses.filter((expense) => isInRange(expense.date, periodRange.value)));
const selectedTotalCents = computed(() => sumExpenseCents(selectedExpenses.value));
const selectedTotal = computed(() => fromCents(selectedTotalCents.value));
const periodBudget = computed(() => {
  if (periodMode.value === "week") return Number(budgetStore.weeklyBudget) || 0;
  if (periodMode.value === "year") return Number(budgetStore.yearlyBudget) || 0;
  return Number(budgetStore.monthlyBudget) || 0;
});
const periodBudgetCents = computed(() => toCents(periodBudget.value));
const budgetPercent = computed(() => {
  if (periodBudgetCents.value <= 0) return 0;
  return Math.round((selectedTotalCents.value / periodBudgetCents.value) * 100);
});
const necessaryRatio = computed(() => {
  if (!selectedExpenses.value.length) return 0;
  const necessaryCount = selectedExpenses.value.filter((expense) => expense.mood === "necessary").length;
  return Math.round((necessaryCount / selectedExpenses.value.length) * 100);
});

function setPeriodMode(mode) {
  periodMode.value = mode;
}

function shiftPeriod(offset) {
  const current = parseLocalDate(selectedDate.value);
  if (periodMode.value === "week") current.setDate(current.getDate() + offset * 7);
  if (periodMode.value === "month") current.setMonth(current.getMonth() + offset);
  if (periodMode.value === "year") current.setFullYear(current.getFullYear() + offset);
  selectedDate.value = formatDateKey(current);
}

const categoryItems = computed(() => {
  const totals = selectedExpenses.value.reduce((result, expense) => {
    result[expense.categoryId] = (result[expense.categoryId] || 0) + Number(expense.amountCents || 0);
    return result;
  }, {});

  const max = Math.max(1, ...Object.values(totals));
  return Object.entries(totals)
    .map(([categoryId, valueCents]) => {
      const category = categoryStore.categoryMap[categoryId] || { name: "未分类", color: "#72c7ff" };
      return {
        label: `${category.name}${category.active === false ? "（已停用）" : ""}`,
        value: fromCents(valueCents),
        valueCents,
        color: category.color,
        percent: barPercent(valueCents, max)
      };
    })
    .sort((a, b) => b.valueCents - a.valueCents);
});

const trendItems = computed(() => {
  if (!selectedExpenses.value.length) return [];

  if (periodMode.value === "year") {
    const totals = selectedExpenses.value.reduce((result, expense) => {
      const monthKey = getMonthKey(expense.date);
      result[monthKey] = (result[monthKey] || 0) + Number(expense.amountCents || 0);
      return result;
    }, {});
    const year = periodRange.value.start.getFullYear();
    const months = Array.from({ length: 12 }, (_, index) => {
      const monthKey = `${year}-${String(index + 1).padStart(2, "0")}`;
      return { label: `${index + 1}月`, valueCents: totals[monthKey] || 0, color: "#72c7ff" };
    });
    const max = Math.max(1, ...months.map((item) => item.valueCents));
    return months.map((item) => ({
      ...item,
      value: fromCents(item.valueCents),
      percent: barPercent(item.valueCents, max)
    }));
  }

  const totals = selectedExpenses.value.reduce((result, expense) => {
    result[expense.date] = (result[expense.date] || 0) + Number(expense.amountCents || 0);
    return result;
  }, {});
  const trend = Object.entries(totals)
    .sort(([dateA], [dateB]) => new Date(dateA) - new Date(dateB))
    .map(([date, amountCents]) => ({ date, amountCents }));
  const max = Math.max(1, ...trend.map((item) => item.amountCents));
  return trend.map((item) => ({
    label: formatShortDate(item.date),
    value: fromCents(item.amountCents),
    color: "#72c7ff",
    percent: barPercent(item.amountCents, max)
  }));
});

const moodItems = computed(() => {
  const summary = moodOptions.map((mood) => ({
    ...mood,
    count: selectedExpenses.value.filter((expense) => expense.mood === mood.value).length
  }));
  const max = Math.max(1, ...summary.map((item) => item.count));
  return summary.map((item) => ({
    label: moodOptions.find((mood) => mood.value === item.value)?.label || item.value,
    value: item.count,
    color: item.color,
    percent: barPercent(item.count, max)
  }));
});

const emptyText = computed(() => `${periodLabel.value}还没有记录。`);
</script>

<template>
  <section class="panel">
    <div class="section-head">
      <div>
        <h2>{{ periodTitle }}</h2>
      </div>
    </div>

    <div class="period-tabs" role="tablist" aria-label="统计周期">
      <button
        v-for="mode in periodModes"
        :key="mode.value"
        class="period-tab"
        :class="{ active: periodMode === mode.value }"
        type="button"
        @click="setPeriodMode(mode.value)"
      >
        {{ mode.label }}
      </button>
    </div>

    <div class="period-switcher">
      <button class="mini-button" type="button" :aria-label="`上一${activePeriod.label}`" @click="shiftPeriod(-1)">
        <ChevronLeft :size="16" aria-hidden="true" />
      </button>
      <strong class="period-label">{{ periodLabel }}</strong>
      <button class="mini-button" type="button" :aria-label="`下一${activePeriod.label}`" @click="shiftPeriod(1)">
        <ChevronRight :size="16" aria-hidden="true" />
      </button>
    </div>

    <div class="stats-summary">
      <div>
        <span>{{ activePeriod.totalLabel }}</span>
        <strong>{{ formatMoney(selectedTotal) }}</strong>
      </div>
      <div>
        <span>{{ activePeriod.budgetLabel }}</span>
        <strong>{{ budgetPercent }}%</strong>
      </div>
      <div>
        <span>必要消费</span>
        <strong>{{ necessaryRatio }}%</strong>
      </div>
    </div>
  </section>

  <section class="panel">
    <div class="section-head">
      <div>
        <h3>分类支出</h3>
      </div>
    </div>
    <SimpleBarChart :items="categoryItems" :value-label="formatMoney" />
    <p v-if="!categoryItems.length" class="empty-state">{{ emptyText }}</p>
  </section>

  <section class="panel">
    <div class="section-head">
      <div>
        <h3>{{ activePeriod.trendTitle }}</h3>
      </div>
    </div>
    <SimpleBarChart :items="trendItems" :value-label="formatMoney" />
    <p v-if="!trendItems.length" class="empty-state">当前周期暂无趋势数据。</p>
  </section>

  <section class="panel">
    <div class="section-head">
      <div>
        <h3>消费类型</h3>
      </div>
    </div>
    <SimpleBarChart :items="moodItems" :value-label="(value) => `${value} 笔`" />
  </section>
</template>

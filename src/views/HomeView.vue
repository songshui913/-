<script setup>
import { computed } from "vue";
import { RouterLink } from "vue-router";
import { ArrowRight, Plus } from "@lucide/vue";
import BudgetProgress from "../components/BudgetProgress.vue";
import ExpenseCard from "../components/ExpenseCard.vue";
import StatCard from "../components/StatCard.vue";
import { useAppStores } from "../stores/appSetup";
import { formatMonthLabel, getMonthKey } from "../utils/date";
import { formatMoney, fromCents } from "../utils/money";

const { budgetStore, categoryStore, expenseStore } = useAppStores();

const currentMonthLabel = computed(() => formatMonthLabel(getMonthKey()));
const topCategory = computed(() => {
  const totals = expenseStore.monthExpenses.reduce((result, expense) => {
    result[expense.categoryId] = (result[expense.categoryId] || 0) + Number(expense.amountCents || 0);
    return result;
  }, {});
  const top = Object.entries(totals).sort((a, b) => b[1] - a[1])[0];
  if (!top) return { name: "暂无", amount: 0 };
  const category = categoryStore.categoryMap[top[0]];
  return {
    name: category ? `${category.name}${category.active === false ? "（已停用）" : ""}` : "未分类",
    amount: fromCents(top[1])
  };
});
</script>

<template>
  <section class="home-hero">
    <div>
      <p class="eyebrow">{{ currentMonthLabel }}</p>
      <h2>记一笔，账目就清楚一点</h2>
      <span>支出、预算和分类都留在本地账本里。</span>
    </div>
    <RouterLink to="/entry" class="round-action" aria-label="记一笔">
      <Plus :size="24" aria-hidden="true" />
    </RouterLink>
  </section>

  <BudgetProgress :spent="expenseStore.monthTotal" :budget="budgetStore.monthlyBudget" />

  <section class="stat-grid">
    <StatCard label="本月已花" :value="formatMoney(expenseStore.monthTotal)" hint="所有分类合计" tone="blue" />
    <StatCard label="今日支出" :value="formatMoney(expenseStore.todayTotal)" hint="今天记录的消费" tone="mint" />
    <StatCard label="最大分类" :value="topCategory.name" :hint="formatMoney(topCategory.amount)" tone="pink" />
    <StatCard label="必要占比" :value="`${expenseStore.necessaryRatio}%`" hint="必要消费记录占比" tone="yellow" />
  </section>

  <section class="panel recent-panel">
    <div class="section-head">
      <div>
        <h3>最近记录</h3>
      </div>
      <RouterLink to="/records" class="text-link">
        <span>全部</span>
        <ArrowRight :size="15" aria-hidden="true" />
      </RouterLink>
    </div>

    <div class="expense-list">
      <ExpenseCard
        v-for="expense in expenseStore.sortedExpenses.slice(0, 3)"
        :key="expense.id"
        :expense="expense"
        :category="categoryStore.categoryMap[expense.categoryId] || { name: '未分类', color: '#9bd5ff' }"
        @delete="expenseStore.removeExpense"
      />
    </div>
  </section>
</template>

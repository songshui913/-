<script setup>
import { computed, reactive } from "vue";
import { Search } from "@lucide/vue";
import ExpenseCard from "../components/ExpenseCard.vue";
import { useAppStores } from "../stores/appSetup";

const { categoryStore, expenseStore } = useAppStores();

const filters = reactive({
  query: "",
  categoryId: "all",
  type: "all",
  sortBy: "date-desc"
});

const filteredExpenses = computed(() => {
  const query = filters.query.trim().toLowerCase();
  const filtered = expenseStore.expenses.filter((expense) => {
    const category = categoryStore.categoryMap[expense.categoryId]?.name || "";
    const searchable = `${expense.note} ${category}`.toLowerCase();
    return (
      searchable.includes(query) &&
      (filters.categoryId === "all" || expense.categoryId === filters.categoryId) &&
      (filters.type === "all" || expense.mood === filters.type)
    );
  });

  return filtered.sort((a, b) => {
    if (filters.sortBy === "amount-desc") return Number(b.amountCents || 0) - Number(a.amountCents || 0);
    if (filters.sortBy === "date-asc") return new Date(`${a.date}T23:59:59`) - new Date(`${b.date}T23:59:59`);
    return new Date(`${b.date}T23:59:59`) - new Date(`${a.date}T23:59:59`);
  });
});
</script>

<template>
  <section class="panel records-panel">
    <div class="section-head">
      <div>
        <h2>消费明细</h2>
      </div>
    </div>

    <div class="filter-card">
      <label class="search-field">
        <Search :size="17" aria-hidden="true" />
        <input v-model="filters.query" type="search" placeholder="搜索备注或分类" />
      </label>

      <div class="filter-grid">
        <select v-model="filters.categoryId">
          <option value="all">全部分类</option>
          <option v-for="category in categoryStore.categories" :key="category.id" :value="category.id">
            {{ category.name }}{{ category.active === false ? "（已停用）" : "" }}
          </option>
        </select>

        <select v-model="filters.type">
          <option value="all">全部类型</option>
          <option value="necessary">必要</option>
          <option value="optional">非必要</option>
        </select>

        <select v-model="filters.sortBy">
          <option value="date-desc">日期从新到旧</option>
          <option value="date-asc">日期从旧到新</option>
          <option value="amount-desc">金额从高到低</option>
        </select>
      </div>
    </div>

    <div class="expense-list">
      <ExpenseCard
        v-for="expense in filteredExpenses"
        :key="expense.id"
        :expense="expense"
        :category="categoryStore.categoryMap[expense.categoryId] || { name: '未分类', color: '#9bd5ff' }"
        @delete="expenseStore.removeExpense"
      />
      <p v-if="!filteredExpenses.length" class="empty-state">没有找到对应记录，换个筛选试试。</p>
    </div>
  </section>
</template>

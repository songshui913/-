<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from "vue";
import { Search } from "@lucide/vue";
import ExpenseCard from "../components/ExpenseCard.vue";
import { useAppStores } from "../stores/appSetup";

const { categoryStore, expenseStore } = useAppStores();
const searchInput = ref("");
const debouncedQuery = ref("");
let searchTimer = null;

const filters = reactive({
  categoryId: "all",
  type: "all",
  sortBy: "date-desc"
});

watch(searchInput, (value) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    debouncedQuery.value = value;
  }, 250);
});

onBeforeUnmount(() => {
  clearTimeout(searchTimer);
});

const searchableExpenses = computed(() =>
  expenseStore.expenses.map((expense) => {
    const category = categoryStore.categoryMap[expense.categoryId]?.name || "";
    return {
      expense,
      searchable: `${expense.note} ${category}`.toLowerCase(),
      dateTime: new Date(`${expense.date}T23:59:59`).getTime()
    };
  })
);

const filteredExpenses = computed(() => {
  const query = debouncedQuery.value.trim().toLowerCase();
  const filtered = searchableExpenses.value.filter(({ expense, searchable }) => {
    return (
      searchable.includes(query) &&
      (filters.categoryId === "all" || expense.categoryId === filters.categoryId) &&
      (filters.type === "all" || expense.mood === filters.type)
    );
  });

  return filtered.sort((a, b) => {
    if (filters.sortBy === "amount-desc") return Number(b.expense.amountCents || 0) - Number(a.expense.amountCents || 0);
    if (filters.sortBy === "date-asc") return a.dateTime - b.dateTime;
    return b.dateTime - a.dateTime;
  }).map(({ expense }) => expense);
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
        <input v-model="searchInput" type="search" placeholder="搜索备注或分类" />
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

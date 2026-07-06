import { defineStore } from "pinia";
import { watch } from "vue";
import { moodOptions, seedExpenses } from "../data/seedData";
import { getLastSevenDays, getMonthKey, isSameMonth, todayString } from "../utils/date";
import { createId, readStorage, writeStorage } from "../utils/storage";

const STORAGE_KEY = "little-blue-budget-expenses";
const LEGACY_CATEGORY_MAP = {
  "cat-canteen": "cat-food",
  "cat-drink": "cat-food",
  "cat-daily": "cat-shopping",
  "cat-beauty": "cat-shopping",
  "cat-clothes": "cat-shopping",
  "cat-digital": "cat-shopping",
  "cat-fun": "cat-entertainment",
  "cat-social": "cat-entertainment",
  "cat-hobby": "cat-entertainment"
};
const LEGACY_MOOD_MAP = {
  worth: "necessary",
  normal: "necessary",
  impulse: "optional",
  regret: "optional"
};
const TYPE_VALUES = new Set(moodOptions.map((option) => option.value));

function normalizeExpense(expense) {
  const amount = Number(expense?.amount);
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const rawMood = expense.mood || "necessary";
  const mood = LEGACY_MOOD_MAP[rawMood] || (TYPE_VALUES.has(rawMood) ? rawMood : "necessary");
  const categoryId = LEGACY_CATEGORY_MAP[expense.categoryId] || expense.categoryId || "cat-other";

  return {
    id: expense.id || createId("exp"),
    amount,
    categoryId,
    note: String(expense.note || "").trim() || "未备注",
    date: expense.date || todayString(),
    mood,
    createdAt: expense.createdAt || new Date().toISOString(),
    updatedAt: expense.updatedAt
  };
}

function migrateExpenses(value) {
  const source = Array.isArray(value) ? value : seedExpenses;
  return source.map(normalizeExpense).filter(Boolean);
}

export const useExpenseStore = defineStore("expenses", {
  state: () => ({
    expenses: readStorage(STORAGE_KEY, seedExpenses, migrateExpenses)
  }),

  getters: {
    monthExpenses: (state) => state.expenses.filter((expense) => isSameMonth(expense.date)),
    todayExpenses: (state) => state.expenses.filter((expense) => expense.date === todayString()),
    expensesForMonth: (state) => (monthKey) => state.expenses.filter((expense) => isSameMonth(expense.date, monthKey)),

    monthTotal() {
      return this.monthExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
    },

    totalForMonth() {
      return (monthKey = getMonthKey()) => this.expensesForMonth(monthKey).reduce((sum, expense) => sum + Number(expense.amount), 0);
    },

    todayTotal() {
      return this.todayExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
    },

    sortedExpenses: (state) =>
      state.expenses
        .slice()
        .sort((a, b) => new Date(`${b.date}T23:59:59`) - new Date(`${a.date}T23:59:59`) || new Date(b.createdAt) - new Date(a.createdAt)),

    moodSummary() {
      return moodOptions.map((mood) => ({
        ...mood,
        count: this.monthExpenses.filter((expense) => expense.mood === mood.value).length
      }));
    },

    typeSummaryForMonth() {
      return (monthKey = getMonthKey()) => {
        const expenses = this.expensesForMonth(monthKey);
        return moodOptions.map((mood) => ({
          ...mood,
          count: expenses.filter((expense) => expense.mood === mood.value).length
        }));
      };
    },

    necessaryRatio() {
      if (!this.monthExpenses.length) return 0;
      return Math.round((this.monthExpenses.filter((expense) => expense.mood === "necessary").length / this.monthExpenses.length) * 100);
    },

    necessaryRatioForMonth() {
      return (monthKey = getMonthKey()) => {
        const expenses = this.expensesForMonth(monthKey);
        if (!expenses.length) return 0;
        return Math.round((expenses.filter((expense) => expense.mood === "necessary").length / expenses.length) * 100);
      };
    },

    sevenDayTrend() {
      const days = getLastSevenDays();
      return days.map((date) => ({
        date,
        amount: this.expenses
          .filter((expense) => expense.date === date)
          .reduce((sum, expense) => sum + Number(expense.amount), 0)
      }));
    },

    dailyTrendForMonth() {
      return (monthKey = getMonthKey()) => {
        const totals = this.expensesForMonth(monthKey).reduce((result, expense) => {
          result[expense.date] = (result[expense.date] || 0) + Number(expense.amount);
          return result;
        }, {});

        return Object.entries(totals)
          .sort(([dateA], [dateB]) => new Date(dateA) - new Date(dateB))
          .map(([date, amount]) => ({ date, amount }));
      };
    }
  },

  actions: {
    addExpense(payload) {
      const expense = normalizeExpense({
        ...payload,
        id: createId("exp"),
        createdAt: new Date().toISOString()
      });

      if (expense) this.expenses.unshift(expense);
    },

    updateExpense(id, payload) {
      const expense = this.expenses.find((item) => item.id === id);
      if (!expense) return;

      const nextExpense = normalizeExpense({
        ...expense,
        ...payload,
        id: expense.id,
        createdAt: expense.createdAt
      });
      if (!nextExpense) return;

      expense.amount = nextExpense.amount;
      expense.categoryId = nextExpense.categoryId;
      expense.note = nextExpense.note;
      expense.date = nextExpense.date;
      expense.mood = nextExpense.mood;
      expense.updatedAt = new Date().toISOString();
    },

    removeExpense(id) {
      this.expenses = this.expenses.filter((expense) => expense.id !== id);
    },

    replaceExpenses(expenses) {
      this.expenses = migrateExpenses(expenses);
    },

    resetExpenses() {
      this.expenses = migrateExpenses(seedExpenses);
    }
  }
});

export function persistExpenses(store) {
  watch(
    () => store.expenses,
    (expenses) => writeStorage(STORAGE_KEY, expenses),
    { deep: true }
  );
}

import { defineStore } from "pinia";
import { watch } from "vue";
import { readStorage, writeStorage } from "../utils/storage";

const STORAGE_KEY = "little-blue-budget-budget";
const DEFAULT_BUDGETS = {
  weeklyBudget: 500,
  monthlyBudget: 2000,
  yearlyBudget: 30000
};
const OLD_DEFAULT_BUDGETS = {
  weeklyBudget: 350,
  monthlyBudget: 1500,
  yearlyBudget: 18000
};

function normalizeAmount(value, fallback) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : fallback;
}

function deriveBudgetsFromMonthly(value) {
  const monthlyBudget = normalizeAmount(value, DEFAULT_BUDGETS.monthlyBudget);
  if (monthlyBudget === OLD_DEFAULT_BUDGETS.monthlyBudget) return { ...DEFAULT_BUDGETS };

  return {
    weeklyBudget: Math.round((monthlyBudget / 30) * 7),
    monthlyBudget,
    yearlyBudget: monthlyBudget * 12
  };
}

function normalizeBudgets(value) {
  if (typeof value === "number" || typeof value === "string") {
    return deriveBudgetsFromMonthly(value);
  }

  if (!value || typeof value !== "object") return { ...DEFAULT_BUDGETS };

  const isOldDefault =
    Number(value.weeklyBudget) === OLD_DEFAULT_BUDGETS.weeklyBudget &&
    Number(value.monthlyBudget) === OLD_DEFAULT_BUDGETS.monthlyBudget &&
    Number(value.yearlyBudget) === OLD_DEFAULT_BUDGETS.yearlyBudget;
  if (isOldDefault) return { ...DEFAULT_BUDGETS };

  const fallback = value.monthlyBudget ? deriveBudgetsFromMonthly(value.monthlyBudget) : DEFAULT_BUDGETS;
  return {
    weeklyBudget: normalizeAmount(value.weeklyBudget, fallback.weeklyBudget),
    monthlyBudget: normalizeAmount(value.monthlyBudget, fallback.monthlyBudget),
    yearlyBudget: normalizeAmount(value.yearlyBudget, fallback.yearlyBudget)
  };
}

export const useBudgetStore = defineStore("budget", {
  state: () => normalizeBudgets(readStorage(STORAGE_KEY, DEFAULT_BUDGETS, normalizeBudgets)),

  actions: {
    updateBudget(value) {
      const nextBudget = normalizeBudgets(value);
      this.weeklyBudget = nextBudget.weeklyBudget;
      this.monthlyBudget = nextBudget.monthlyBudget;
      this.yearlyBudget = nextBudget.yearlyBudget;
    },

    updateBudgets(value) {
      this.updateBudget(value);
    },

    resetBudget() {
      this.weeklyBudget = DEFAULT_BUDGETS.weeklyBudget;
      this.monthlyBudget = DEFAULT_BUDGETS.monthlyBudget;
      this.yearlyBudget = DEFAULT_BUDGETS.yearlyBudget;
    }
  }
});

export function persistBudget(store) {
  watch(
    () => ({
      weeklyBudget: store.weeklyBudget,
      monthlyBudget: store.monthlyBudget,
      yearlyBudget: store.yearlyBudget
    }),
    (budget) => writeStorage(STORAGE_KEY, budget),
    { deep: true }
  );
}

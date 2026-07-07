import { persistBudget, useBudgetStore } from "./budget";
import { persistCategories, useCategoryStore } from "./categories";
import { persistExpenses, useExpenseStore } from "./expenses";
import { STORAGE_VERSION } from "../utils/storage";

let initialized = false;

export function useAppStores() {
  const budgetStore = useBudgetStore();
  const categoryStore = useCategoryStore();
  const expenseStore = useExpenseStore();

  if (!initialized) {
    persistBudget(budgetStore);
    persistCategories(categoryStore);
    persistExpenses(expenseStore);
    initialized = true;
  }

  function resetAll() {
    budgetStore.resetBudget();
    categoryStore.resetCategories();
    expenseStore.resetExpenses();
  }

  function clearExpenseData() {
    expenseStore.clearExpenses();
  }

  function exportData() {
    return {
      app: "little-blue-budget",
      version: STORAGE_VERSION,
      exportedAt: new Date().toISOString(),
      data: {
        budgets: {
          weeklyBudget: budgetStore.weeklyBudget,
          monthlyBudget: budgetStore.monthlyBudget,
          yearlyBudget: budgetStore.yearlyBudget
        },
        monthlyBudget: budgetStore.monthlyBudget,
        categories: categoryStore.categories,
        expenses: expenseStore.expenses
      }
    };
  }

  function importData(payload) {
    const data = payload?.data || payload;
    const version = Number(payload?.version || 0);
    if (!data || typeof data !== "object") {
      throw new Error("导入失败：备份格式不正确。");
    }

    if (!Array.isArray(data.categories) || !Array.isArray(data.expenses)) {
      throw new Error("导入失败：缺少分类或消费明细。");
    }

    budgetStore.updateBudget(data.budgets || data.monthlyBudget);
    categoryStore.replaceCategories(data.categories, version);
    expenseStore.replaceExpenses(data.expenses);
  }

  return {
    budgetStore,
    categoryStore,
    expenseStore,
    resetAll,
    clearExpenseData,
    exportData,
    importData
  };
}

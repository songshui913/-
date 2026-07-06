import { defineStore } from "pinia";
import { watch } from "vue";
import { defaultCategories } from "../data/seedData";
import { createId, readStorage, writeStorage } from "../utils/storage";

const STORAGE_KEY = "little-blue-budget-categories";
const DEFAULT_CATEGORY_IDS = new Set(defaultCategories.map((category) => category.id));
const LEGACY_DEFAULT_CATEGORY_IDS = new Set([
  "cat-canteen",
  "cat-drink",
  "cat-traffic",
  "cat-study",
  "cat-daily",
  "cat-fun",
  "cat-social",
  "cat-beauty",
  "cat-hobby",
  "cat-clothes",
  "cat-health",
  "cat-digital"
]);

function cloneDefaultCategories() {
  return defaultCategories.map((category) => ({ ...category }));
}

function normalizeCategory(category) {
  const name = String(category?.name || "").trim();
  if (!name) return null;

  return {
    id: category.id || createId("cat"),
    name,
    color: category.color || "#72c7ff",
    icon: category.icon || "Tag",
    isDefault: Boolean(category.isDefault && DEFAULT_CATEGORY_IDS.has(category.id)),
    active: category.active !== false
  };
}

function migrateCategories(value, version = 0) {
  if (!Array.isArray(value)) return cloneDefaultCategories();

  if (version >= 2) {
    const categories = value.map(normalizeCategory).filter(Boolean);
    return categories.length ? categories : cloneDefaultCategories();
  }

  const customCategories = value
    .filter((category) => !DEFAULT_CATEGORY_IDS.has(category.id) && !LEGACY_DEFAULT_CATEGORY_IDS.has(category.id))
    .map((category) => normalizeCategory({ ...category, isDefault: false }))
    .filter(Boolean);

  return [...cloneDefaultCategories(), ...customCategories];
}

export const useCategoryStore = defineStore("categories", {
  state: () => ({
    categories: readStorage(STORAGE_KEY, defaultCategories, migrateCategories)
  }),

  getters: {
    activeCategories: (state) => state.categories.filter((category) => category.active !== false),
    categoryMap: (state) => Object.fromEntries(state.categories.map((category) => [category.id, category])),
    colorOptions: () => ["#52a8ff", "#62c7b8", "#8ea7ff", "#ff9ebc", "#ffd36e", "#74d99f", "#9bb8c8", "#b7a7ff"]
  },

  actions: {
    addCategory(payload) {
      const name = payload.name.trim();
      if (!name) return;

      this.categories.push({
        id: createId("cat"),
        name,
        color: payload.color || "#72c7ff",
        icon: "Tag",
        isDefault: false,
        active: true
      });
    },

    updateCategory(id, payload) {
      const category = this.categories.find((item) => item.id === id);
      if (!category) return;

      category.name = payload.name.trim() || category.name;
      category.color = payload.color || category.color;
    },

    replaceCategories(categories, version = 2) {
      this.categories = migrateCategories(categories, version);
    },

    resetCategories() {
      this.categories = cloneDefaultCategories();
    }
  }
});

export function persistCategories(store) {
  watch(
    () => store.categories,
    (categories) => writeStorage(STORAGE_KEY, categories),
    { deep: true }
  );
}

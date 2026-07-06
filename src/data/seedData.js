export const moodOptions = [
  { value: "necessary", label: "必要", color: "#52a8ff" },
  { value: "optional", label: "非必要", color: "#ffb86b" }
];

export const defaultCategories = [
  { id: "cat-food", name: "餐饮", color: "#52a8ff", icon: "Utensils", isDefault: true, active: true },
  { id: "cat-traffic", name: "交通", color: "#62c7b8", icon: "Bus", isDefault: true, active: true },
  { id: "cat-study", name: "学习", color: "#8ea7ff", icon: "BookOpen", isDefault: true, active: true },
  { id: "cat-shopping", name: "购物", color: "#ff9ebc", icon: "ShoppingBag", isDefault: true, active: true },
  { id: "cat-entertainment", name: "娱乐", color: "#ffd36e", icon: "Gamepad2", isDefault: true, active: true },
  { id: "cat-health", name: "医疗", color: "#74d99f", icon: "HeartPulse", isDefault: true, active: true },
  { id: "cat-other", name: "其他", color: "#9bb8c8", icon: "Tag", isDefault: true, active: true }
];

function toLocalDateString(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toLocalDateString(date);
}

function createdAtDaysAgo(days, hour, minute) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export const seedExpenses = [
  {
    id: "exp-001",
    amountCents: 1200,
    categoryId: "cat-food",
    note: "午饭",
    date: daysAgo(0),
    mood: "necessary",
    createdAt: createdAtDaysAgo(0, 12, 20)
  },
  {
    id: "exp-002",
    amountCents: 1800,
    categoryId: "cat-food",
    note: "咖啡",
    date: daysAgo(1),
    mood: "optional",
    createdAt: createdAtDaysAgo(1, 16, 10)
  },
  {
    id: "exp-003",
    amountCents: 3200,
    categoryId: "cat-study",
    note: "资料打印",
    date: daysAgo(2),
    mood: "necessary",
    createdAt: createdAtDaysAgo(2, 19, 40)
  },
  {
    id: "exp-004",
    amountCents: 4500,
    categoryId: "cat-entertainment",
    note: "电影票",
    date: daysAgo(3),
    mood: "optional",
    createdAt: createdAtDaysAgo(3, 20, 15)
  },
  {
    id: "exp-005",
    amountCents: 2900,
    categoryId: "cat-shopping",
    note: "日用品",
    date: daysAgo(4),
    mood: "necessary",
    createdAt: createdAtDaysAgo(4, 15, 30)
  },
  {
    id: "exp-006",
    amountCents: 6600,
    categoryId: "cat-health",
    note: "常备药",
    date: daysAgo(5),
    mood: "necessary",
    createdAt: createdAtDaysAgo(5, 21, 0)
  },
  {
    id: "exp-007",
    amountCents: 800,
    categoryId: "cat-traffic",
    note: "地铁",
    date: daysAgo(6),
    mood: "necessary",
    createdAt: createdAtDaysAgo(6, 9, 10)
  }
];

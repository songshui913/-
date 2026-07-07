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

function dateInRelativeMonth(monthOffset, day) {
  const date = new Date();
  date.setMonth(date.getMonth() + monthOffset, 1);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, lastDay));
  return toLocalDateString(date);
}

function createdAtOnDate(dateValue, hour, minute) {
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0).toISOString();
}

function expense(id, amountCents, categoryId, note, date, mood, hour, minute) {
  return {
    id,
    amountCents,
    categoryId,
    note,
    date,
    mood,
    createdAt: createdAtOnDate(date, hour, minute)
  };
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
  },
  expense("exp-008", 1550, "cat-food", "早餐包子和豆浆", dateInRelativeMonth(0, 1), "necessary", 8, 12),
  expense("exp-009", 4200, "cat-shopping", "洗发水和纸巾", dateInRelativeMonth(0, 1), "necessary", 19, 5),
  expense("exp-010", 980, "cat-traffic", "公交", dateInRelativeMonth(0, 2), "necessary", 9, 20),
  expense("exp-011", 2590, "cat-food", "麻辣烫", dateInRelativeMonth(0, 2), "optional", 18, 45),
  expense("exp-012", 8800, "cat-study", "前端课程会员", dateInRelativeMonth(0, 3), "necessary", 21, 10),
  expense("exp-013", 3600, "cat-entertainment", "和同学桌游", dateInRelativeMonth(0, 4), "optional", 20, 30),
  expense("exp-014", 1280, "cat-food", "食堂早餐", dateInRelativeMonth(0, 5), "necessary", 8, 5),
  expense("exp-015", 5500, "cat-health", "感冒药", dateInRelativeMonth(0, 5), "necessary", 16, 12),
  expense("exp-016", 19900, "cat-shopping", "运动鞋", dateInRelativeMonth(0, 6), "optional", 18, 22),
  expense("exp-017", 6800, "cat-other", "证件照", dateInRelativeMonth(0, 7), "necessary", 14, 50),
  expense("exp-018", 2350, "cat-food", "奶茶", dateInRelativeMonth(0, 7), "optional", 17, 35),
  expense("exp-019", 1200, "cat-traffic", "地铁", dateInRelativeMonth(-1, 3), "necessary", 8, 40),
  expense("exp-020", 1680, "cat-food", "食堂晚饭", dateInRelativeMonth(-1, 4), "necessary", 18, 8),
  expense("exp-021", 4500, "cat-study", "打印复习资料", dateInRelativeMonth(-1, 6), "necessary", 15, 18),
  expense("exp-022", 3280, "cat-food", "周末聚餐", dateInRelativeMonth(-1, 8), "optional", 19, 40),
  expense("exp-023", 6900, "cat-entertainment", "电影和爆米花", dateInRelativeMonth(-1, 10), "optional", 21, 5),
  expense("exp-024", 2200, "cat-traffic", "打车去车站", dateInRelativeMonth(-1, 12), "optional", 22, 20),
  expense("exp-025", 7600, "cat-shopping", "夏季 T 恤", dateInRelativeMonth(-1, 15), "optional", 16, 30),
  expense("exp-026", 5200, "cat-health", "体检挂号", dateInRelativeMonth(-1, 18), "necessary", 10, 15),
  expense("exp-027", 1850, "cat-food", "咖啡", dateInRelativeMonth(-1, 21), "optional", 14, 25),
  expense("exp-028", 9900, "cat-study", "技术书籍", dateInRelativeMonth(-1, 24), "necessary", 20, 10),
  expense("exp-029", 14800, "cat-other", "校园网费", dateInRelativeMonth(-1, 27), "necessary", 12, 0),
  expense("exp-030", 3850, "cat-food", "月底聚餐 AA", dateInRelativeMonth(-1, 29), "optional", 19, 30)
];

function toLocalDateString(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function todayString() {
  return toLocalDateString(new Date());
}

export function getMonthKey(date = new Date()) {
  const value = typeof date === "string" ? new Date(`${date}T00:00:00`) : date;
  if (Number.isNaN(value.getTime())) return getMonthKey(new Date());
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}`;
}

export function isSameMonth(date, monthKey = getMonthKey()) {
  return getMonthKey(date) === monthKey;
}

export function getLastSevenDays() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return date.toISOString().slice(0, 10);
  });
}

export function formatShortDate(date) {
  return new Date(date).toLocaleDateString("zh-CN", {
    month: "2-digit",
    day: "2-digit"
  });
}

export function formatMonthLabel(monthKey = getMonthKey()) {
  const safeMonthKey = monthKey || getMonthKey();
  const [year, month] = safeMonthKey.split("-");
  return `${year}年${Number(month)}月`;
}

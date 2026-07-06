export function formatMoney(value) {
  return `¥${Number(value || 0).toFixed(0)}`;
}

export function clampPercent(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

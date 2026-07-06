export function toCents(value) {
  const text = String(value ?? "").trim().replace(/,/g, "");
  const match = text.match(/^(-?)(\d+)(?:\.(\d+))?$/);

  if (match) {
    const [, sign, yuan, fraction = ""] = match;
    const baseCents = Number(yuan) * 100 + Number(fraction.padEnd(2, "0").slice(0, 2));
    const roundedCents = baseCents + (Number(fraction[2] || 0) >= 5 ? 1 : 0);
    return sign ? -roundedCents : roundedCents;
  }

  const amount = Number(value);
  return Number.isFinite(amount) ? Math.round(amount * 100) : 0;
}

export function fromCents(value) {
  const cents = Math.round(Number(value) || 0);
  return cents / 100;
}

export function hasAtMostTwoDecimals(value) {
  const text = String(value ?? "").trim();
  if (!text) return false;
  return /^\d+(?:\.\d{1,2})?$/.test(text);
}

export function formatMoneyFromCents(value) {
  const cents = Math.round(Number(value) || 0);
  const sign = cents < 0 ? "-" : "";
  const absoluteCents = Math.abs(cents);
  const amount = absoluteCents / 100;

  return `${sign}¥${amount.toFixed(2)}`;
}

export function formatMoney(value) {
  return formatMoneyFromCents(toCents(value));
}

export function clampPercent(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

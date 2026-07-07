export const STORAGE_VERSION = 4;

const VERSION_FIELD = "__littleBlueVersion";

function fallbackValue(fallback) {
  if (typeof fallback === "function") return fallback();
  if (Array.isArray(fallback)) return fallback.map((item) => ({ ...item }));
  if (fallback && typeof fallback === "object") return { ...fallback };
  return fallback;
}

function notifyStorageIssue(message, error) {
  console.warn(`[little-blue-budget] ${message}`, error);

  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("little-blue-storage-error", {
      detail: { message }
    })
  );
}

export function readStorage(key, fallback, migrate = (value) => value) {
  if (typeof localStorage === "undefined") return fallbackValue(fallback);

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallbackValue(fallback);

    const saved = JSON.parse(raw);
    const isVersioned = saved && typeof saved === "object" && !Array.isArray(saved) && VERSION_FIELD in saved;
    const version = isVersioned ? Number(saved[VERSION_FIELD]) : 0;
    const data = isVersioned ? saved.data : saved;
    return migrate(data, version) ?? fallbackValue(fallback);
  } catch (error) {
    notifyStorageIssue("本地数据读取失败，已临时使用默认数据。", error);
    return fallbackValue(fallback);
  }
}

export function writeStorage(key, value) {
  if (typeof localStorage === "undefined") return;

  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        [VERSION_FIELD]: STORAGE_VERSION,
        savedAt: new Date().toISOString(),
        data: value
      })
    );
  } catch (error) {
    notifyStorageIssue("本地数据保存失败，请先导出备份或清理浏览器存储。", error);
  }
}

export function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
}

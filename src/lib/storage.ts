const HISTORY_KEY = 'neolink:history';

export function readHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string').slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function writeHistory(url: string) {
  const next = [url, ...readHistory().filter((item) => item !== url)].slice(0, 8);
  window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return next;
}

export function clearHistory() {
  window.localStorage.removeItem(HISTORY_KEY);
}

// The best score survives a reload where the browser allows storage, and lasts the visit elsewhere.
const KEY = 'nova-moth-best';

export function loadBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

export function keepBest(score) {
  try {
    window.localStorage.setItem(KEY, String(score));
  } catch {
    // Private windows can refuse storage; the page still holds the best for this visit.
  }
}

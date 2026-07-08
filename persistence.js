/**
 * PERSISTANCE DES SIGNAUX
 * Les signaux appris survivent aux sessions (localStorage) avec
 * fallback mémoire si le stockage est indisponible.
 * Un seul point d'accès : l'UI ne touche jamais localStorage directement.
 */

const KEY = "miam.signals.v1";
let memoryFallback = null;

export function loadSignals(empty) {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) return { ...empty(), ...JSON.parse(raw) };
  } catch {
    if (memoryFallback) return memoryFallback;
  }
  return empty();
}

export function saveSignals(signals) {
  memoryFallback = signals;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(signals));
  } catch {
    /* mode mémoire seule — l'app reste 100 % fonctionnelle */
  }
}

export function resetSignals() {
  memoryFallback = null;
  try { window.localStorage.removeItem(KEY); } catch { /* noop */ }
}

// ── Stock (Niveau 3) : liste d'ids canoniques, persistée séparément.
const STOCK_KEY = "miam.stock.v1";
let stockFallback = null;

export function loadStock() {
  try {
    const raw = window.localStorage.getItem(STOCK_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    if (stockFallback) return stockFallback;
  }
  return [];
}

export function saveStock(stock) {
  stockFallback = stock;
  try {
    window.localStorage.setItem(STOCK_KEY, JSON.stringify(stock));
  } catch {
    /* mode mémoire seule */
  }
}

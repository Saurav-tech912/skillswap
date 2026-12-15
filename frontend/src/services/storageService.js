import { createInitialSeedData } from '../engine/seedData.js';

const STORAGE_KEY = 'skillswap_app_state_v2';

export const API_BASE_URL = (import.meta.env?.VITE_API_URL || '').replace(/\/+$/, '');

export function isApiModeEnabled() {
  return Boolean(API_BASE_URL);
}

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedData();
      saveLocalState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.members) || !Array.isArray(parsed.skills)) {
      const seed = createInitialSeedData();
      saveLocalState(seed);
      return seed;
    }
    return parsed;
  } catch {
    const seed = createInitialSeedData();
    saveLocalState(seed);
    return seed;
  }
}

export function saveLocalState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted environments
  }
}

export function resetLocalState() {
  const seed = createInitialSeedData();
  saveLocalState(seed);
  return seed;
}

export async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

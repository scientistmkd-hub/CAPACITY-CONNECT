import { SEED_DATASET } from '../data/seedData';
import type { PlatformDataset } from '../types';

const STORAGE_KEY = 'skilora_db_v1';
const SESSION_KEY = 'skilora_session_v1';

export function loadDataset(): PlatformDataset {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATASET));
      return structuredClone(SEED_DATASET);
    }
    const parsed = JSON.parse(raw) as PlatformDataset;
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.courses)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATASET));
      return structuredClone(SEED_DATASET);
    }
    return parsed;
  } catch {
    return structuredClone(SEED_DATASET);
  }
}

export function saveDataset(data: PlatformDataset): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to persist local dataset to localStorage:', err);
  }
}

export function resetDemoDataset(): PlatformDataset {
  const fresh = structuredClone(SEED_DATASET);
  saveDataset(fresh);
  return fresh;
}

export function getSavedSessionUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function setSavedSessionUserId(userId: string | null): void {
  try {
    if (userId) {
      localStorage.setItem(SESSION_KEY, userId);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

// localStorage save and load, quietly absent when storage is blocked.
import { serializeState, deserializeState } from './state.js';

const KEY = 'reefcast-save-v1';

export function saveGame(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(serializeState(state)));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return deserializeState(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // No storage, nothing to clear.
  }
}

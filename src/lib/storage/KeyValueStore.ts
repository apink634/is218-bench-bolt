export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function parseStoredJson(value: string | null): unknown {
  if (value === null) return null;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

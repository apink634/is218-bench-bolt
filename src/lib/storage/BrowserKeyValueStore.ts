import type { KeyValueStore } from './KeyValueStore';

export class BrowserKeyValueStore implements KeyValueStore {
  constructor(private readonly storage: KeyValueStore = window.localStorage) {}

  getItem(key: string): string | null {
    return this.storage.getItem(key);
  }

  setItem(key: string, value: string): void {
    this.storage.setItem(key, value);
  }

  removeItem(key: string): void {
    this.storage.removeItem(key);
  }
}

/** Store factory and exports */

export { DemoStore, demoStore } from './demo-store';
export { FirebaseStore, firebaseStore } from './firebase-store';
export { SheetsStore, sheetsStore } from './sheets-store';
export type { BookingStore } from './interfaces';

import type { BookingStore, StoreConfig } from './interfaces';
import { demoStore } from './demo-store';
import { firebaseStore } from './firebase-store';
import { sheetsStore } from './sheets-store';

/** Create and configure the appropriate store based on config */
export async function createStore(config: StoreConfig): Promise<BookingStore> {
  switch (config.mode) {
    case 'firebase': {
      if (!config.firebase) throw new Error('Firebase config required');
      firebaseStore.configure(config.firebase);
      await firebaseStore.init();
      return firebaseStore;
    }
    case 'sheets': {
      if (!config.sheets) throw new Error('Sheets config required');
      sheetsStore.configure(config.sheets.scriptUrl);
      await sheetsStore.init();
      return sheetsStore;
    }
    case 'demo':
    default: {
      await demoStore.init();
      return demoStore;
    }
  }
}

/** Get store mode from environment or config */
export function detectStoreMode(): 'demo' | 'firebase' | 'sheets' {
  return 'demo';
}

/** Load store config from a JSON file or environment */
export async function loadStoreConfig(): Promise<StoreConfig> {
  try {
    const response = await fetch('/store-config.json');
    if (response.ok) {
      return await response.json();
    }
  } catch {
    // Ignore errors, fall back to defaults
  }
  
  return { mode: detectStoreMode() };
}
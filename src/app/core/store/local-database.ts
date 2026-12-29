import { Service } from '@angular/core';
import { Changes, COLLECTION_NAMES, CollectionName, Collections, KEY_PATHS } from './records';
import { starterFoods } from './starter-foods';

const DATABASE = 'feedme';
const VERSION = 1;

export type Snapshot = { [N in CollectionName]: Collections[N][] };

/**
 * The browser's own database on the device (IndexedDB), and the only place that talks to it.
 * Nothing here knows what a meal is: it reads everything once, and writes what it is given.
 */
@Service()
export class LocalDatabase {
  private connection: Promise<IDBDatabase> | null = null;

  async readAll(): Promise<Snapshot> {
    return this.withConnection((db) => {
      const transaction = db.transaction(COLLECTION_NAMES, 'readonly');
      const snapshot = {} as Record<CollectionName, unknown[]>;

      for (const name of COLLECTION_NAMES) {
        const request = transaction.objectStore(name).getAll();
        request.onsuccess = () => (snapshot[name] = request.result);
      }

      return finished(transaction).then(() => snapshot as Snapshot);
    });
  }

  /** One transaction for all of it, so a meal and the day it belongs to cannot come apart. */
  async write(changes: Changes): Promise<void> {
    const names = COLLECTION_NAMES.filter((name) => changes[name]?.length);
    if (names.length === 0) return;

    await this.withConnection((db) => {
      // Strict: reported as done only once it is on the disk. The phone may close the app the
      // moment it leaves the screen, and a meal it said was saved has to be there afterwards.
      const transaction = db.transaction(names, 'readwrite', { durability: 'strict' });

      for (const name of names) {
        const store = transaction.objectStore(name);
        for (const record of changes[name]!) store.put(record);
      }

      return finished(transaction);
    });
  }

  /**
   * Tried twice, the second time on a new connection. iOS drops the connection of an app that was
   * in the background, and the first thing to notice is whatever the user does on coming back.
   */
  private async withConnection<T>(work: (db: IDBDatabase) => Promise<T>): Promise<T> {
    try {
      return await work(await this.connect());
    } catch (error) {
      if (isFinal(error)) throw error;

      this.disconnect();
      return work(await this.connect());
    }
  }

  private connect(): Promise<IDBDatabase> {
    this.connection ??= open(() => this.disconnect()).catch((error) => {
      this.connection = null;
      throw error;
    });

    return this.connection;
  }

  private disconnect(): void {
    const old = this.connection;
    this.connection = null;
    old?.then((db) => db.close()).catch(() => undefined);
  }
}

/** A full disk is still full on the second try. */
function isFinal(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'QuotaExceededError';
}

function open(onLost: () => void): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      for (const name of COLLECTION_NAMES) db.createObjectStore(name, { keyPath: KEY_PATHS[name] });

      const foods = request.transaction!.objectStore('foods');
      for (const food of starterFoods()) foods.put(food);
    };

    request.onsuccess = () => {
      const db = request.result;

      // Asks the browser not to clear this data when the device runs low on space. It decides by
      // itself, without a question to the user; an app on the home screen normally gets it.
      navigator.storage?.persist?.().catch(() => undefined);

      db.onclose = onLost;
      // Another tab wants to upgrade the database: step aside rather than block it.
      db.onversionchange = onLost;
      resolve(db);
    };

    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('The database is held open by another tab.'));
  });
}

function finished(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

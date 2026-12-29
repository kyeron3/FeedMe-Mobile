import { inject, Service } from '@angular/core';
import { defer, Observable, tap } from 'rxjs';
import { Notifications } from '../notifications/notifications';
import { LocalDatabase } from './local-database';
import { LocalError } from './local-error';
import { Changes, COLLECTION_NAMES, CollectionName, Collections, KEY_PATHS } from './records';

type Tables = { [N in CollectionName]: Map<number | string, Collections[N]> };

/**
 * Everything on the device, held in memory and written through to the database. A few years of
 * meals is a few thousand small records, so reading them all once is quicker than asking the
 * database again for every screen.
 *
 * The API services are its only callers; the pages do not know it exists.
 */
@Service()
export class LocalStore {
  private readonly database = inject(LocalDatabase);
  private readonly notifications = inject(Notifications);

  private readonly tables: Tables = {
    foods: new Map(),
    categories: new Map(),
    recipes: new Map(),
    entries: new Map(),
    days: new Map(),
    profile: new Map(),
  };

  private loading: Promise<void> | null = null;

  private clock = 0;

  /** The last piece of work in line. Each one starts when the one before it is done. */
  private queue: Promise<unknown> = Promise.resolve();

  /**
   * Runs one request against the store, on subscription, like the HTTP call it stands in for.
   * One at a time: two taps in quick succession must each see what the other wrote.
   *
   * A refusal is put on screen as well as handed to the caller, so no failure can pass unseen.
   */
  run<T>(work: () => T | Promise<T>): Observable<T> {
    return defer(() => {
      const result = this.queue.then(() => this.load()).then(work);
      this.queue = result.catch(() => undefined);
      return result.catch((error: unknown) => {
        throw asLocalError(error);
      });
    }).pipe(
      tap({
        error: (error: LocalError) => {
          if (!error.silent) this.notifications.error(error.message);
        },
      }),
    );
  }

  /**
   * The time to stamp a record with. Never the same twice, even within a millisecond: the rows of
   * a meal are kept in order by it.
   */
  now(): number {
    this.clock = Math.max(Date.now(), this.clock + 1);
    return this.clock;
  }

  /** The record, deleted ones included. */
  find<N extends CollectionName>(name: N, key: number | string): Collections[N] | undefined {
    return this.tables[name].get(key);
  }

  /** The record, unless it is missing or deleted. */
  live<N extends CollectionName>(name: N, key: number | string | null): Collections[N] | undefined {
    if (key === null) return undefined;
    const record = this.find(name, key);
    return record?.deleted ? undefined : record;
  }

  /** Every record that has not been deleted, in no particular order. */
  all<N extends CollectionName>(name: N): Collections[N][] {
    return [...this.tables[name].values()].filter((record) => !record.deleted);
  }

  /** Database first, memory second: what is on screen is then never ahead of what is saved. */
  async commit(changes: Changes): Promise<void> {
    await this.database.write(changes);
    this.apply(changes);
  }

  private load(): Promise<void> {
    this.loading ??= this.database.readAll().then(
      (snapshot) => this.apply(snapshot),
      (error) => {
        // Not remembered, so the next request tries again.
        this.loading = null;
        throw error;
      },
    );

    return this.loading;
  }

  private apply(changes: Changes): void {
    for (const name of COLLECTION_NAMES) this.applyTo(name, changes);
  }

  private applyTo<N extends CollectionName>(name: N, changes: Changes): void {
    const records = (changes[name] ?? []) as Collections[N][];
    const table = this.tables[name] as Map<number | string, Collections[N]>;

    for (const record of records) {
      table.set((record as unknown as Record<string, number | string>)[KEY_PATHS[name]], record);
    }
  }
}

function asLocalError(error: unknown): LocalError {
  if (error instanceof LocalError) return error;

  console.error(error);

  return error instanceof DOMException && error.name === 'QuotaExceededError'
    ? new LocalError(500, 'Megtelt a készülék tárhelye, ezért nem tudtam menteni.')
    : new LocalError(500, 'Az eszközön tárolt adatokat most nem sikerült elérni.');
}

/**
 * An id no other device will come up with either, so what was logged on the phone can be moved to
 * the tablet as it is. Random rather than counted: two devices counting from one would both
 * have a number 27, meaning different things.
 */
export function newId(): number {
  const [high, low] = crypto.getRandomValues(new Uint32Array(2));
  // 53 bits is as far as a JavaScript number stays exact. The top one is always set, which keeps
  // these clear of the small numbers the starter foods use.
  return (((high >>> 12) | 0x100000) >>> 0) * 0x100000000 + low;
}

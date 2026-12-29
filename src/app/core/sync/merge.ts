/**
 * Bringing two copies of the diary together. Runs on both sides, in the app and in the Mac program
 * (mac/), so it imports types only: Node loads this file as it is.
 *
 * The later change wins, record by record, and a deletion is a change like any other. Doing it
 * twice changes nothing the second time, which is what makes a sync safe to repeat or to lose half
 * way through.
 */

import type { Changes, CollectionName, Collections } from '../store/records';

export type Key = number | string;

export type Tables = { [N in CollectionName]: Map<Key, Collections[N]> };

/** When each record last changed. Small enough to send every time, so only the news has to follow. */
export type Index = { [N in CollectionName]?: [Key, number][] };

/** Records asked for, by key. */
export type Keys = { [N in CollectionName]?: Key[] };

type KeyPaths = Record<CollectionName, string>;

interface AnyRecord {
  modified: number;
}

const names = (tables: Tables): CollectionName[] => Object.keys(tables) as CollectionName[];

const rows = (tables: Tables, name: CollectionName): Map<Key, AnyRecord> =>
  tables[name] as Map<Key, AnyRecord>;

export function indexOf(tables: Tables): Index {
  const index: Index = {};
  for (const name of names(tables))
    index[name] = [...rows(tables, name)].map(([key, record]) => [key, record.modified]);
  return index;
}

/** What the other side has not got, or has only in an older state. */
export function newsFor(tables: Tables, theirs: Index): Changes {
  const news: Record<string, unknown[]> = {};

  for (const name of names(tables)) {
    const known = new Map(theirs[name] ?? []);
    const found = [...rows(tables, name)]
      .filter(([key, record]) => record.modified > (known.get(key) ?? -1))
      .map(([, record]) => record);
    if (found.length) news[name] = found;
  }

  return news as Changes;
}

/** The records to ask the other side for: the same question as newsFor, the other way round. */
export function wantedFrom(tables: Tables, theirs: Index): Keys {
  const wanted: Keys = {};

  for (const name of names(tables)) {
    const ours = rows(tables, name);
    const found = (theirs[name] ?? [])
      .filter(([key, modified]) => modified > (ours.get(key)?.modified ?? -1))
      .map(([key]) => key);
    if (found.length) wanted[name] = found;
  }

  return wanted;
}

export function pick(tables: Tables, keys: Keys): Changes {
  const picked: Record<string, unknown[]> = {};

  for (const name of names(tables)) {
    const found = (keys[name] ?? []).map((key) => rows(tables, name).get(key)).filter(Boolean);
    if (found.length) picked[name] = found;
  }

  return picked as Changes;
}

/** The part of what arrived that is really newer than ours. Both sides may have changed since. */
export function newerOf(tables: Tables, arrived: Changes, keyPaths: KeyPaths): Changes {
  const newer: Record<string, unknown[]> = {};

  for (const name of names(tables)) {
    const found = ((arrived[name] ?? []) as AnyRecord[]).filter((record) => {
      const key = (record as unknown as Record<string, Key>)[keyPaths[name]];
      return record.modified > (rows(tables, name).get(key)?.modified ?? -1);
    });
    if (found.length) newer[name] = found;
  }

  return newer as Changes;
}

export function count(changes: Changes): number {
  return Object.values(changes).reduce((sum, records) => sum + (records?.length ?? 0), 0);
}

/** The latest change among them. Anything edited after this has to get a later stamp. */
export function latest(changes: Changes): number {
  let last = 0;
  for (const records of Object.values(changes))
    for (const record of records as AnyRecord[]) last = Math.max(last, record.modified);
  return last;
}

/**
 * Refuses what is not shaped like records. The sender is a paired device, but it may be running a
 * newer version of the app, and what is let in here is written over the diary.
 */
export function checked(value: unknown, keyPaths: KeyPaths): Changes {
  if (typeof value !== 'object' || value === null) throw new Error('Not a set of records.');

  for (const [name, records] of Object.entries(value)) {
    const keyPath = keyPaths[name as CollectionName];
    if (!keyPath || !Array.isArray(records)) throw new Error(`Unknown collection: ${name}.`);

    for (const record of records as Record<string, unknown>[]) {
      const key = record?.[keyPath];
      const hasKey = keyPath === 'id' ? Number.isSafeInteger(key) : typeof key === 'string' && key;
      // A time further off than a whole number can count would never lose to a later edit.
      if (!hasKey || !Number.isSafeInteger(record['modified']))
        throw new Error(`Bad record in ${name}.`);
    }
  }

  return value as Changes;
}

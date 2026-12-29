import { copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import type { Changes, CollectionName, Collections } from '../src/app/core/store/records.ts';
import { COLLECTION_NAMES, KEY_PATHS } from '../src/app/core/store/records.ts';
import { starterFoods } from '../src/app/core/store/starter-foods.ts';
import type { Key, Tables } from '../src/app/core/sync/merge.ts';
import { count, newerOf } from '../src/app/core/sync/merge.ts';
import { readJson, writeJson } from './files.ts';

const KEPT_BACKUPS = 14;

/** The Mac's copy of the diary: one JSON file, with a copy put aside on every day it changes. */
export class Diary {
  readonly tables: Tables;
  private readonly folder: string;
  private saving: Promise<void> = Promise.resolve();

  private constructor(folder: string, saved: Changes) {
    this.folder = folder;
    this.tables = Object.fromEntries(
      COLLECTION_NAMES.map((name) => [name, new Map()]),
    ) as unknown as Tables;
    this.put(saved);
  }

  static async open(folder: string): Promise<Diary> {
    const saved = await readJson<Changes>(join(folder, 'naplo.json'));
    return new Diary(folder, saved ?? { foods: starterFoods() });
  }

  all(): Record<CollectionName, unknown[]> {
    return Object.fromEntries(
      COLLECTION_NAMES.map((name) => [name, [...this.tables[name].values()]]),
    ) as Record<CollectionName, unknown[]>;
  }

  /** Takes over what is newer than what is here, and returns that part once it is on the disk. */
  async take(arrived: Changes): Promise<Changes> {
    const news = newerOf(this.tables, arrived, KEY_PATHS);
    if (count(news) === 0) return news;

    this.put(news);
    // In line: two devices may be sending at once, and they write the same file.
    this.saving = this.saving.catch(() => undefined).then(() => this.save());
    await this.saving;
    return news;
  }

  private put(changes: Changes): void {
    for (const name of COLLECTION_NAMES) {
      const table = this.tables[name] as Map<Key, Collections[CollectionName]>;
      for (const record of changes[name] ?? [])
        table.set((record as unknown as Record<string, Key>)[KEY_PATHS[name]], record);
    }
  }

  private async save(): Promise<void> {
    await this.backUp();
    await writeJson(join(this.folder, 'naplo.json'), this.all());
  }

  /** The file as it was before the first change of the day. */
  private async backUp(): Promise<void> {
    const backups = join(this.folder, 'mentesek');
    const today = `naplo-${new Date().toLocaleDateString('sv')}.json`;
    await mkdir(backups, { recursive: true, mode: 0o700 });

    const kept = (await readdir(backups))
      .filter((name) => /^naplo-[\d-]+\.json$/.test(name))
      .sort();
    if (kept.includes(today)) return;

    try {
      await copyFile(join(this.folder, 'naplo.json'), join(backups, today));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      return;
    }

    for (const old of [...kept, today].slice(0, -KEPT_BACKUPS)) await rm(join(backups, old));
  }
}
